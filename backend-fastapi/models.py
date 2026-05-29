from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, ARRAY
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    mot_de_passe = Column(String)
    quotes = relationship("QuoteRequest", back_populates="user")


class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    marque = Column(String, index=True)
    modele = Column(String, index=True)
    prix = Column(Float)
    description = Column(Text)
    images = Column(ARRAY(String), default=[])
    fichier_3d = Column(String, nullable=True)
    fichier_splat = Column(String, nullable=True)
    year = Column(Integer, nullable=True)
    fuel_type = Column(String, nullable=True)
    transmission = Column(String, nullable=True)
    horsepower = Column(Integer, nullable=True)
    
    # 3D Reconstruction fields
    exterior_model_path = Column(String, nullable=True)
    interior_model_path = Column(String, nullable=True)
    full_model_path = Column(String, nullable=True)
    exterior_generation_status = Column(String, nullable=True, default="not_started")
    interior_generation_status = Column(String, nullable=True, default="not_started")
    full_generation_status = Column(String, nullable=True, default="not_started")
    exterior_generation_message = Column(String, nullable=True)
    interior_generation_message = Column(String, nullable=True)
    full_generation_message = Column(String, nullable=True)
    exterior_task_id = Column(String, nullable=True)
    interior_task_id = Column(String, nullable=True)
    full_task_id = Column(String, nullable=True)
    photos_folder = Column(String, nullable=True)

    quotes = relationship("QuoteRequest", back_populates="car")


class QuoteRequest(Base):
    __tablename__ = "quote_requests"

    id = Column(Integer, primary_key=True, index=True)
    client_nom = Column(String)
    email = Column(String, index=True)
    telephone = Column(String)
    voiture_id = Column(Integer, ForeignKey("cars.id"))
    message = Column(Text)
    date = Column(DateTime, default=datetime.utcnow)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    car = relationship("Car", back_populates="quotes")
    user = relationship(
        "User",
        back_populates="quotes",
        foreign_keys=[user_id],
    )
    statuses = relationship("StatusQuote", back_populates="quote")


class StatusQuote(Base):
    __tablename__ = "status_quotes"

    id = Column(Integer, primary_key=True, index=True)
    status = Column(String)
    date = Column(DateTime, default=datetime.utcnow)
    quote_id = Column(Integer, ForeignKey("quote_requests.id"))

    quote = relationship("QuoteRequest", back_populates="statuses")


class LandingHero(Base):
    __tablename__ = "landing_hero"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    subtitle = Column(String)
    background_image = Column(String, nullable=True)
    button_text = Column(String)
    seo_title = Column(String)
    meta_description = Column(String)
