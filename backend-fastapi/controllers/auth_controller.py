from sqlalchemy.orm import Session
from typing import Optional
from models import User
from schemas import UserLogin, UserRegister, TokenResponse
from services.auth_service import verify_password, create_access_token, hash_password


class AuthController:
    @staticmethod
    def login(credentials: UserLogin, db: Session) -> Optional[TokenResponse]:
        """Authenticate user and return JWT token"""
        user = db.query(User).filter(User.email == credentials.email).first()

        if not user:
            return None

        if not verify_password(credentials.password, user.mot_de_passe):
            return None

        access_token = create_access_token(data={"sub": user.email, "user_id": user.id})

        return TokenResponse(access_token=access_token)

    @staticmethod
    def register(registration_data: UserRegister, db: Session) -> Optional[User]:
        """Register a new admin user"""
        existing_user = db.query(User).filter(User.email == registration_data.email).first()
        if existing_user:
            return None

        user = User(
            email=registration_data.email,
            mot_de_passe=hash_password(registration_data.password),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
