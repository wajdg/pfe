import re
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi import UploadFile
from models import Car
from schemas import CarCreate, CarUpdate, CarResponse
from services import file_service


def _slugify(value: str) -> str:
    slug = re.sub(r'[^a-z0-9]+', '-', value.strip().lower())
    return slug.strip('-')


class CarController:
    @staticmethod
    def get_all_cars(db: Session) -> List[CarResponse]:
        """Get all cars"""
        cars = db.query(Car).all()
        return [CarResponse.model_validate(car) for car in cars]

    @staticmethod
    def get_car_by_id(car_id: int, db: Session) -> Optional[CarResponse]:
        """Get a car by ID"""
        car = db.query(Car).filter(Car.id == car_id).first()
        if car:
            return CarResponse.model_validate(car)
        return None

    @staticmethod
    def create_car(car_data: CarCreate, db: Session) -> CarResponse:
        """Create a new car"""
        db_car = Car(**car_data.model_dump())
        db.add(db_car)
        db.commit()
        db.refresh(db_car)
        return CarResponse.model_validate(db_car)

    @staticmethod
    def update_car(car_id: int, car_data: CarUpdate, db: Session) -> Optional[CarResponse]:
        """Update a car"""
        db_car = db.query(Car).filter(Car.id == car_id).first()
        if not db_car:
            return None

        update_data = car_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_car, key, value)

        db.add(db_car)
        db.commit()
        db.refresh(db_car)
        return CarResponse.model_validate(db_car)

    @staticmethod
    def delete_car(car_id: int, db: Session) -> bool:
        """Delete a car"""
        db_car = db.query(Car).filter(Car.id == car_id).first()
        if not db_car:
            return False

        db.delete(db_car)
        db.commit()
        return True

    @staticmethod
    async def upload_splat(car_id: int, file: UploadFile, db: Session) -> CarResponse:
        """Upload a Gaussian Splat file for a car"""
        db_car = db.query(Car).filter(Car.id == car_id).first()
        if not db_car:
            return None

        # Delete old splat file if exists
        if db_car.fichier_splat:
            file_service.delete_file(db_car.fichier_splat)

        # Save new splat file in a folder named after the car model
        folder_name = _slugify(db_car.modele or str(car_id))
        file_path = await file_service.save_splat_file(file, car_id, folder_name=folder_name)
        db_car.fichier_splat = file_path

        db.add(db_car)
        db.commit()
        db.refresh(db_car)
        return CarResponse.model_validate(db_car)

    @staticmethod
    async def upload_model(car_id: int, file: UploadFile, db: Session) -> CarResponse:
        """Upload a 3D model file for a car"""
        db_car = db.query(Car).filter(Car.id == car_id).first()
        if not db_car:
            return None

        # Delete old model file if exists
        if db_car.fichier_3d:
            file_service.delete_file(db_car.fichier_3d)

        # Save new model file
        file_path = await file_service.save_model_file(file, car_id)
        db_car.fichier_3d = file_path

        db.add(db_car)
        db.commit()
        db.refresh(db_car)
        return CarResponse.model_validate(db_car)

    @staticmethod
    async def upload_photos_folder(car_id: int, files: list[UploadFile], db: Session) -> CarResponse:
        """Upload multiple photos for a car and set photos_folder"""
        db_car = db.query(Car).filter(Car.id == car_id).first()
        if not db_car:
            return None

        # Save photos
        folder_path = await file_service.save_photos_files(files, car_id)
        db_car.photos_folder = folder_path

        db.add(db_car)
        db.commit()
        db.refresh(db_car)
        return CarResponse.model_validate(db_car)
