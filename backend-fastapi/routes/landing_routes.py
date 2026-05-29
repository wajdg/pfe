from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import LandingHeroUpdate, LandingHeroResponse
from controllers.landing_controller import LandingController
from services.security_service import get_current_user

router = APIRouter()


@router.get("", response_model=LandingHeroResponse)
async def get_hero(db: Session = Depends(get_db)):
    """Get landing hero section"""
    hero = LandingController.get_hero(db)
    if not hero:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hero section not found")
    return hero


@router.get("/hero", response_model=LandingHeroResponse)
async def get_hero_hero(db: Session = Depends(get_db)):
    """Get landing hero section"""
    hero = LandingController.get_hero(db)
    if not hero:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hero section not found")
    return hero


@router.put("/hero", response_model=LandingHeroResponse)
async def update_hero(hero_data: LandingHeroUpdate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Update landing hero section"""
    updated_hero = LandingController.update_hero(hero_data, db)
    return updated_hero
