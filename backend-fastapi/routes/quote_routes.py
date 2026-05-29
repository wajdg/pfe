from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from schemas import (
    QuoteRequestCreate,
    QuoteRequestResponse,
    QuoteCreateResponse,
    QuoteStatusUpdate,
    StatusQuoteResponse,
    QuoteReplyCreate,
    QuoteReplyResponse,
)
from controllers.quote_controller import QuoteController
from services.security_service import get_current_user, get_current_user_optional

router = APIRouter()


@router.get("", response_model=list[QuoteRequestResponse])
async def get_quotes(db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Get all quote requests"""
    quotes = QuoteController.get_all_quotes(db)
    return quotes


@router.get("/{quote_id}", response_model=QuoteRequestResponse)
async def get_quote(quote_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Get a specific quote by ID"""
    quote = QuoteController.get_quote_by_id(quote_id, db)
    if not quote:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quote not found")
    return quote


@router.post("", response_model=QuoteCreateResponse, status_code=status.HTTP_201_CREATED)
async def create_quote(
    quote: QuoteRequestCreate,
    db: Session = Depends(get_db),
    user = Depends(get_current_user_optional),
):
    """Create a new quote request"""
    if user:
        quote = quote.model_copy(update={"user_id": user.id})
    try:
        return QuoteController.create_quote(quote, db)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.patch("/{quote_id}/status", response_model=StatusQuoteResponse)
async def update_quote_status(quote_id: int, status_update: QuoteStatusUpdate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Update the status of a quote"""
    try:
        status_response = QuoteController.update_quote_status(quote_id, status_update, db)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

    if not status_response:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quote not found")
    return status_response


@router.post("/{quote_id}/reply", response_model=QuoteReplyResponse)
async def reply_quote(quote_id: int, reply_data: QuoteReplyCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    """Reply to a quote request"""
    reply_response = QuoteController.reply_to_quote(quote_id, reply_data, db)
    if not reply_response:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quote not found")
    return reply_response
