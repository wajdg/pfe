from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import UserLogin, UserRegister, TokenResponse
from controllers.auth_controller import AuthController

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login with email and password"""
    token = AuthController.login(credentials, db)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return token


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(registration: UserRegister, db: Session = Depends(get_db)):
    """Register a new admin account"""
    user = AuthController.register(registration, db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )
    return {"message": "Admin account created successfully."}
