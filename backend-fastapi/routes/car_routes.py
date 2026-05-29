from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from schemas import CarCreate, CarUpdate, CarResponse
from controllers.car_controller import CarController
from services.security_service import get_current_user

router = APIRouter()


@router.get("", response_model=list[CarResponse])
async def get_cars(db: Session = Depends(get_db)):
    """Get all cars"""
    cars = CarController.get_all_cars(db)
    return cars


@router.get("/{car_id}", response_model=CarResponse)
async def get_car(car_id: int, db: Session = Depends(get_db)):
    """Get a specific car by ID"""
    car = CarController.get_car_by_id(car_id, db)
    if not car:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return car


@router.post("", response_model=CarResponse, status_code=status.HTTP_201_CREATED)
async def create_car(car: CarCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Create a new car"""
    return CarController.create_car(car, db)


@router.put("/{car_id}", response_model=CarResponse)
async def update_car(car_id: int, car: CarUpdate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Update an existing car"""
    updated_car = CarController.update_car(car_id, car, db)
    if not updated_car:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return updated_car


@router.delete("/{car_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_car(car_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Delete a car"""
    deleted = CarController.delete_car(car_id, db)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return None


@router.post("/{car_id}/upload-splat", response_model=CarResponse)
async def upload_splat(car_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Upload a Gaussian Splat file for a car"""
    result = await CarController.upload_splat(car_id, file, db)
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return result


@router.post("/{car_id}/upload-model", response_model=CarResponse)
async def upload_model(car_id: int, file: UploadFile = File(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Upload a 3D model file for a car"""
    result = await CarController.upload_model(car_id, file, db)
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return result


@router.post("/{car_id}/upload-photos", response_model=CarResponse)
async def upload_photos(car_id: int, files: list[UploadFile] = File(...), db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Upload a folder of photos for a car"""
    result = await CarController.upload_photos_folder(car_id, files, db)
    if not result:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
    return result
