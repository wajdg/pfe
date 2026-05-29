from sqlalchemy.orm import Session
from typing import Optional
from models import LandingHero
from schemas import LandingHeroCreate, LandingHeroUpdate, LandingHeroResponse


class LandingController:
    @staticmethod
    def get_hero(db: Session) -> Optional[LandingHeroResponse]:
        """Get landing hero section (typically the first/main one)"""
        hero = db.query(LandingHero).first()
        if hero:
            return LandingHeroResponse.model_validate(hero)

        default_hero = LandingHero(
            title="Welcome to Car Sales",
            subtitle="Find your next car with premium 3D previews and fast quotes.",
            background_image="",
            button_text="Explore Cars",
            seo_title="Car Sales Platform",
            meta_description="Premium car deals with 3D generation and quote management.",
        )
        db.add(default_hero)
        db.commit()
        db.refresh(default_hero)
        return LandingHeroResponse.model_validate(default_hero)

    @staticmethod
    def update_hero(hero_data: LandingHeroUpdate, db: Session) -> Optional[LandingHeroResponse]:
        """Update the landing hero section"""
        hero = db.query(LandingHero).first()

        if not hero:
            # Create new hero if none exists
            new_hero = LandingHero(
                title=hero_data.title or "Welcome",
                subtitle=hero_data.subtitle or "",
                background_image=hero_data.background_image,
                button_text=hero_data.button_text or "Explore",
                seo_title=hero_data.seo_title or "Car Platform",
                meta_description=hero_data.meta_description or "",
            )
            db.add(new_hero)
            db.commit()
            db.refresh(new_hero)
            return LandingHeroResponse.model_validate(new_hero)

        update_data = hero_data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(hero, key, value)

        db.add(hero)
        db.commit()
        db.refresh(hero)
        return LandingHeroResponse.model_validate(hero)
