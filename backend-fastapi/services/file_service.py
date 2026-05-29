import os
import shutil
from pathlib import Path
from typing import Optional
from fastapi import UploadFile, HTTPException, status

UPLOAD_DIR = Path(__file__).parent.parent / "uploads"

# Allowed file extensions
SPLAT_EXTENSIONS = {".splat", ".ksplat", ".ply"}
MODEL_EXTENSIONS = {".glb", ".gltf"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tiff"}
MAX_IMAGE_SIZE_BYTES = 12 * 1024 * 1024  # 12 MB max per file


def validate_file_extension(filename: str, allowed_extensions: set) -> None:
    """Validate file extension"""
    file_ext = Path(filename).suffix.lower()
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File extension {file_ext} not allowed. Allowed: {allowed_extensions}"
        )


async def validate_image_file(file: UploadFile) -> None:
    """Validate image file extension and size"""
    filename = Path(file.filename).name
    file_ext = Path(filename).suffix.lower()
    if file_ext not in IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Photo file extension {file_ext} not allowed. Allowed: {sorted(IMAGE_EXTENSIONS)}"
        )
    content = await file.read()
    if len(content) > MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Photo {filename} is too large. Max allowed size is {MAX_IMAGE_SIZE_BYTES // (1024*1024)}MB."
        )
    await file.seek(0)


async def save_splat_file(file: UploadFile, car_id: int, folder_name: str | None = None) -> str:
    """
    Save a Gaussian Splat file
    
    Args:
        file: UploadFile object
        car_id: Car ID for organizing files
        folder_name: Optional custom folder name for the splat (e.g. 'bayon')
    
    Returns:
        Relative path for the file (e.g., '/uploads/splats/bayon/filename.ksplat')
    """
    validate_file_extension(file.filename, SPLAT_EXTENSIONS)
    
    safe_folder = folder_name or str(car_id)
    subfolder = f"splats/{safe_folder}"
    folder_path = UPLOAD_DIR / subfolder
    folder_path.mkdir(parents=True, exist_ok=True)
    
    file_path = folder_path / file.filename
    content = await file.read()
    
    with open(file_path, "wb") as f:
        f.write(content)
    
    return f"/uploads/{subfolder}/{file.filename}"


async def save_model_file(file: UploadFile, car_id: int) -> str:
    """
    Save a 3D model file
    
    Args:
        file: UploadFile object
        car_id: Car ID for organizing files
    
    Returns:
        Relative path for the file (e.g., '/uploads/models/1/filename.glb')
    """
    validate_file_extension(file.filename, MODEL_EXTENSIONS)
    
    subfolder = f"models/{car_id}"
    folder_path = UPLOAD_DIR / subfolder
    folder_path.mkdir(parents=True, exist_ok=True)
    
    file_path = folder_path / file.filename
    content = await file.read()
    
    with open(file_path, "wb") as f:
        f.write(content)
    
    return f"/uploads/{subfolder}/{file.filename}"


def save_uploaded_file(file_bytes: bytes, subfolder: str, filename: str) -> str:
    """
    Save an uploaded file and return the relative path
    
    Args:
        file_bytes: File content as bytes
        subfolder: Subfolder within uploads (e.g., 'cars', 'splats', 'brands')
        filename: Name of the file to save
    
    Returns:
        Relative path for the file (e.g., '/uploads/cars/filename')
    """
    folder_path = UPLOAD_DIR / subfolder
    folder_path.mkdir(parents=True, exist_ok=True)
    
    file_path = folder_path / filename
    
    with open(file_path, "wb") as f:
        f.write(file_bytes)
    
    return f"/uploads/{subfolder}/{filename}"


def delete_file(file_path: str) -> bool:
    """
    Delete a file from uploads
    
    Args:
        file_path: Relative path (e.g., '/uploads/cars/filename')
    
    Returns:
        True if deleted, False if not found
    """
    full_path = Path(__file__).parent.parent / file_path.lstrip("/")
    
    if full_path.exists():
        full_path.unlink()
        return True
    
    return False


def get_file_path(relative_path: str) -> Optional[Path]:
    """Get the full file path from a relative path"""
    full_path = Path(__file__).parent.parent / relative_path.lstrip("/")
    
    if full_path.exists():
        return full_path
    
    return None


async def save_photos_files(files: list[UploadFile], car_id: int) -> str:
    """
    Save multiple photo files for a car into uploads/photos/cars/{car_id}/

    Args:
        files: list of UploadFile
        car_id: car id for folder

    Returns:
        Relative folder path where photos are stored (e.g., '/uploads/photos/cars/1/')
    """
    subfolder = f"photos/cars/{car_id}"
    folder_path = UPLOAD_DIR / subfolder
    folder_path.mkdir(parents=True, exist_ok=True)

    for f in files:
        await validate_image_file(f)
        safe_name = Path(f.filename).name
        if not safe_name:
            continue

        file_path = folder_path / safe_name
        counter = 1
        while file_path.exists():
            stem = Path(safe_name).stem
            suffix = Path(safe_name).suffix
            file_path = folder_path / f"{stem}_{counter}{suffix}"
            counter += 1
        content = await f.read()
        with open(file_path, "wb") as fh:
            fh.write(content)

    return f"/uploads/{subfolder}/"
