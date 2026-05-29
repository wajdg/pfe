from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from services.auth_service import decode_token
from database import get_db
from models import User

http_bearer = HTTPBearer(auto_error=False)


def _get_token_payload(credentials: HTTPAuthorizationCredentials | None):
    if not credentials:
        return None
    token = credentials.credentials
    payload = decode_token(token)
    return payload


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(http_bearer), db: Session = Depends(get_db)) -> User:
    payload = _get_token_payload(credentials)
    if not payload or "user_id" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == payload["user_id"]).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def get_current_user_optional(credentials: HTTPAuthorizationCredentials = Depends(http_bearer), db: Session = Depends(get_db)) -> User | None:
    payload = _get_token_payload(credentials)
    if not payload or "user_id" not in payload:
        return None

    return db.query(User).filter(User.id == payload["user_id"]).first()
