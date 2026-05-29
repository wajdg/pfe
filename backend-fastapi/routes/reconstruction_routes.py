from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db, SessionLocal
from services.security_service import get_current_user
from services.tripo_service import get_tripo_service, TripoServiceError
from services import file_service
from models import Car
import threading
from pathlib import Path
from typing import List, Literal
import os

router = APIRouter()

RAW_PHOTOS_BASE = Path(__file__).parent.parent / "uploads" / "raw_photos" / "bayon_selected"
VALID_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def _gather_images_for_variant(variant: str, strict: bool = False, max_images: int = 8) -> List[str]:
    # Prefer explicit subfolders
    variant_folder = RAW_PHOTOS_BASE / variant
    images = []
    if variant_folder.exists() and variant_folder.is_dir():
        for p in variant_folder.iterdir():
            if p.suffix.lower() in [".jpg", ".jpeg", ".png", ".webp", ".bmp"]:
                images.append(str(p))
        return sorted(images)[:max_images]

    if strict:
        return []

    # Fallback: use all images in bayon_selected
    if RAW_PHOTOS_BASE.exists() and RAW_PHOTOS_BASE.is_dir():
        for p in RAW_PHOTOS_BASE.iterdir():
            if p.is_file() and p.suffix.lower() in [".jpg", ".jpeg", ".png", ".webp", ".bmp"]:
                images.append(str(p))
    return sorted(images)[:max_images]


def _list_images_for_generation_type(generation_type: str) -> List[str]:
    if generation_type not in ("exterior", "interior"):
        return []

    folder = RAW_PHOTOS_BASE / generation_type
    if not folder.exists() or not folder.is_dir():
        return []

    return [
        str(p)
        for p in sorted(folder.iterdir())
        if p.is_file() and p.suffix.lower() in VALID_IMAGE_EXTENSIONS
    ]


def _split_image_dataset(image_paths: List[str]) -> dict:
    total = len(image_paths)
    train_count = int(total * 0.8)
    if total > 0 and train_count < 1:
        train_count = 1

    train_images = image_paths[:train_count]
    test_images = image_paths[train_count:]

    return {
        "total_images": total,
        "train_images": train_images,
        "test_images": test_images,
    }


def _safe_setattr_if_exists(obj, name, value):
    if hasattr(obj, name):
        setattr(obj, name, value)


def _background_run_and_update(car_id: int, variant: str):
    """Background worker: runs tripo generation and updates DB when done"""
    tripo = get_tripo_service()
    images = _gather_images_for_variant(variant if variant in ("exterior","interior") else "")
    # If no images specific, fallback to all
    if not images:
        images = _gather_images_for_variant("", strict=False)

    save_subfolder = f"models/bayon/{variant}"

    result = tripo.run_reconstruction_and_save(images, variant, save_subfolder)

    # Update DB
    db = SessionLocal()
    try:
        car = db.query(Car).filter(Car.id == car_id).first()
        if not car:
            return

        # Which fields to update
        task_field = f"{variant}_task_id"
        status_field = f"{variant}_generation_status"
        message_field = f"{variant}_generation_message"
        model_field = f"{variant}_model_path"

        _safe_setattr_if_exists(car, task_field, result.get("task_id"))
        _safe_setattr_if_exists(car, status_field, result.get("status"))
        _safe_setattr_if_exists(car, message_field, result.get("message"))
        if result.get("model_path"):
            # delete previous model if exists
            existing = getattr(car, model_field, None) if hasattr(car, model_field) else None
            if existing:
                file_service.delete_file(existing)
            _safe_setattr_if_exists(car, model_field, result.get("model_path"))

        db.add(car)
        db.commit()
    finally:
        db.close()


def _background_run_and_update_from_existing_photos(car_id: int, generation_type: str):
    tripo = get_tripo_service()
    images = _list_images_for_generation_type(generation_type)
    dataset = _split_image_dataset(images)

    if not dataset["train_images"]:
        return

    save_subfolder = f"models/cars/{car_id}"
    filename = f"{generation_type}_model.glb"

    result = tripo.run_reconstruction_and_save(dataset["train_images"], generation_type, save_subfolder, filename)

    db = SessionLocal()
    try:
        car = db.query(Car).filter(Car.id == car_id).first()
        if not car:
            return

        if result.get("model_path"):
            existing = getattr(car, f"{generation_type}_model_path", None) if hasattr(car, f"{generation_type}_model_path") else None
            if existing:
                file_service.delete_file(existing)
            _safe_setattr_if_exists(car, f"{generation_type}_model_path", result.get("model_path"))
            if generation_type == "exterior":
                car.fichier_3d = result.get("model_path") # type: ignore

        _safe_setattr_if_exists(car, f"{generation_type}_task_id", result.get("task_id"))
        _safe_setattr_if_exists(car, f"{generation_type}_generation_status", result.get("status"))
        _safe_setattr_if_exists(car, f"{generation_type}_generation_message", result.get("message"))

        db.add(car)
        db.commit()
    finally:
        db.close()


class ReconstructionRequest(BaseModel):
    generation_type: Literal["exterior", "interior"]


@router.post("/{car_id}/reconstruction/bayon/generate-exterior")
async def generate_exterior(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    # start in background
    thread = threading.Thread(target=_background_run_and_update, args=(car_id, "exterior"), daemon=True)
    thread.start()
    return {"status": "started", "detail": "Exterior generation started in background"}


@router.post("/{car_id}/reconstruction/bayon/generate-interior")
async def generate_interior(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    thread = threading.Thread(target=_background_run_and_update, args=(car_id, "interior"), daemon=True)
    thread.start()
    return {"status": "started", "detail": "Interior generation started in background"}


@router.post("/{car_id}/reconstruction/bayon/generate-full")
async def generate_full(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    thread = threading.Thread(target=_background_run_and_update, args=(car_id, "full"), daemon=True)
    thread.start()
    return {"status": "started", "detail": "Full generation started in background"}


@router.post("/{car_id}/reconstruction/bayon/generate-all")
async def generate_all(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    # start all three
    for variant in ("exterior", "interior", "full"):
        thread = threading.Thread(target=_background_run_and_update, args=(car_id, variant), daemon=True)
        thread.start()
    return {"status": "started", "detail": "All Bayon reconstructions started in background"}


@router.post("/{car_id}/reconstruction/reset")
async def reset_reconstruction(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")

    reset_fields = [
        "exterior_generation_status",
        "interior_generation_status",
        "full_generation_status",
        "exterior_generation_message",
        "interior_generation_message",
        "full_generation_message",
        "exterior_task_id",
        "interior_task_id",
        "full_task_id",
    ]
    for field in reset_fields:
        if hasattr(car, field):
            setattr(car, field, "not_started" if field.endswith("_status") else None)

    db.add(car)
    db.commit()
    return {"status": "reset", "detail": "Reconstruction status reset"}


@router.post("/{car_id}/reconstruction/generate-from-existing-photos")
async def generate_from_existing_photos(request: ReconstructionRequest, car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    images = _list_images_for_generation_type(request.generation_type)
    dataset = _split_image_dataset(images)

    if not images:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No photos found for generation_type '{request.generation_type}' in {RAW_PHOTOS_BASE / request.generation_type}"
        )

    if not dataset["train_images"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Not enough images available to form a training dataset for '{request.generation_type}'"
        )

    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")

    status_field = f"{request.generation_type}_generation_status"
    message_field = f"{request.generation_type}_generation_message"
    if hasattr(car, status_field):
        setattr(car, status_field, "processing")
    if hasattr(car, message_field):
        setattr(car, message_field, "Generation started from existing photos")
    db.add(car)
    db.commit()

    thread = threading.Thread(
        target=_background_run_and_update_from_existing_photos,
        args=(car_id, request.generation_type),
        daemon=True
    )
    thread.start()

    return {
        "status": "started",
        "detail": f"{request.generation_type.capitalize()} generation started from existing photos",
        "generation_type": request.generation_type,
        "total_images": dataset["total_images"],
        "train_images": len(dataset["train_images"]),
        "test_images": len(dataset["test_images"]),
        "first_train_image": dataset["train_images"][0] if dataset["train_images"] else None,
        "first_test_image": dataset["test_images"][0] if dataset["test_images"] else None,
        "folder": str(RAW_PHOTOS_BASE / request.generation_type)
    }


@router.get("/{car_id}/reconstruction/bayon/status")
async def get_reconstruction_status(car_id: int, db: Session = Depends(get_db)):
    car = db.query(Car).filter(Car.id == car_id).first()
    if not car:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")

    def _field(name):
        return getattr(car, name) if hasattr(car, name) else None

    return {
        "exterior": {
            "status": _field("exterior_generation_status"),
            "message": _field("exterior_generation_message"),
            "task_id": _field("exterior_task_id"),
            "model_path": _field("exterior_model_path"),
        },
        "interior": {
            "status": _field("interior_generation_status"),
            "message": _field("interior_generation_message"),
            "task_id": _field("interior_task_id"),
            "model_path": _field("interior_model_path"),
        },
        "full": {
            "status": _field("full_generation_status"),
            "message": _field("full_generation_message"),
            "task_id": _field("full_task_id"),
            "model_path": _field("full_model_path"),
        }
    }
