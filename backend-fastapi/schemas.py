from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# Cars
class CarBase(BaseModel):
    marque: str
    modele: str
    prix: float
    description: str
    images: List[str] = []
    fichier_3d: Optional[str] = None
    fichier_splat: Optional[str] = None
    photos_folder: Optional[str] = None
    year: Optional[int] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    horsepower: Optional[int] = None


class CarCreate(CarBase):
    pass


class CarUpdate(BaseModel):
    marque: Optional[str] = None
    modele: Optional[str] = None
    prix: Optional[float] = None
    description: Optional[str] = None
    images: Optional[List[str]] = None
    fichier_3d: Optional[str] = None
    fichier_splat: Optional[str] = None
    photos_folder: Optional[str] = None


class CarResponse(CarBase):
    id: int

    class Config:
        from_attributes = True


# Auth
class UserLogin(BaseModel):
    email: str
    password: str
    mot_de_passe: Optional[str] = None

    @classmethod
    def model_validate(cls, value):
        if isinstance(value, dict) and "mot_de_passe" in value and "password" not in value:
            value = {**value, "password": value["mot_de_passe"]}
        return super().model_validate(value)


class UserRegister(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Quotes
class StatusQuoteBase(BaseModel):
    status: str


class StatusQuoteCreate(StatusQuoteBase):
    pass


class StatusQuoteResponse(StatusQuoteBase):
    id: int
    date: datetime
    quote_id: int

    class Config:
        from_attributes = True


class QuoteRequestBase(BaseModel):
    client_nom: str
    email: str
    telephone: str
    voiture_id: int
    message: str


class QuoteRequestCreate(QuoteRequestBase):
    user_id: Optional[int] = None


class QuoteRequestUpdate(BaseModel):
    client_nom: Optional[str] = None
    email: Optional[str] = None
    telephone: Optional[str] = None
    voiture_id: Optional[int] = None
    message: Optional[str] = None


class QuoteReplyCreate(BaseModel):
    message: str


class QuoteRequestResponse(QuoteRequestBase):
    id: int
    date: datetime
    statuses: List[StatusQuoteResponse] = []
    voiture_id: Optional[int] = None

    class Config:
        from_attributes = True


class QuoteCreateResponse(BaseModel):
    quote: QuoteRequestResponse
    email_sent: bool

    class Config:
        from_attributes = True


class QuoteReplyResponse(BaseModel):
    status: StatusQuoteResponse
    email_sent: bool

    class Config:
        from_attributes = True


class QuoteStatusUpdate(BaseModel):
    status: str


# Landing
class LandingHeroBase(BaseModel):
    title: str
    subtitle: str
    background_image: Optional[str] = None
    button_text: str
    seo_title: str
    meta_description: str


class LandingHeroCreate(LandingHeroBase):
    pass


class LandingHeroUpdate(BaseModel):
    title: Optional[str] = None
    subtitle: Optional[str] = None
    background_image: Optional[str] = None
    button_text: Optional[str] = None
    seo_title: Optional[str] = None
    meta_description: Optional[str] = None


class LandingHeroResponse(LandingHeroBase):
    id: int

    class Config:
        from_attributes = True
