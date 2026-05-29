import os
from pathlib import Path
from database import SessionLocal, engine
from models import Car, Base

# Ensure tables exist
Base.metadata.create_all(bind=engine)

UPLOAD_DIR = Path(__file__).parent / 'uploads' / 'cars' / 'bayon'

images = []
if UPLOAD_DIR.exists():
    for f in sorted(os.listdir(UPLOAD_DIR)):
        if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
            images.append(f"/uploads/cars/bayon/{f}")

# Insert into DB if not exists
session = SessionLocal()
try:
    existing = session.query(Car).filter(Car.marque=='Hyundai', Car.modele=='Bayon').first()
    if existing:
        print('Hyundai Bayon already exists with id', existing.id)
    else:
        car = Car(
            marque='Hyundai',
            modele='Bayon',
            prix=95000.0,
            description='Compact urban SUV with modern design, comfort, and advanced technology.',
            images=images
        )
        session.add(car)
        session.commit()
        print('Inserted Hyundai Bayon with id', car.id)
finally:
    session.close()
