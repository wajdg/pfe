from sqlalchemy.orm import Session
from typing import List, Optional
from models import QuoteRequest, StatusQuote, Car
from schemas import QuoteRequestCreate, QuoteRequestResponse, QuoteStatusUpdate, StatusQuoteResponse, QuoteReplyCreate
from services import email_service

ALLOWED_QUOTE_STATUSES = {"New", "In Progress", "Completed", "Cancelled"}


class QuoteController:
    @staticmethod
    def get_all_quotes(db: Session) -> List[QuoteRequestResponse]:
        """Get all quotes"""
        quotes = db.query(QuoteRequest).all()
        return [QuoteRequestResponse.model_validate(quote) for quote in quotes]

    @staticmethod
    def get_quote_by_id(quote_id: int, db: Session) -> Optional[QuoteRequestResponse]:
        """Get a quote by ID"""
        quote = db.query(QuoteRequest).filter(QuoteRequest.id == quote_id).first()
        if quote:
            return QuoteRequestResponse.model_validate(quote)
        return None

    @staticmethod
    def create_quote(quote_data: QuoteRequestCreate, db: Session) -> dict:
        """Create a new quote request"""
        car = db.query(Car).filter(Car.id == quote_data.voiture_id).first()
        if not car:
            raise ValueError("Car not found")

        db_quote = QuoteRequest(**quote_data.model_dump())
        db.add(db_quote)
        db.commit()
        db.refresh(db_quote)

        db_status = StatusQuote(status="New", quote_id=db_quote.id)
        db.add(db_status)
        db.commit()
        db.refresh(db_status)
        db.refresh(db_quote)

        confirmation_subject = "Your quote request has been received"
        confirmation_body = (
            f"Bonjour {db_quote.client_nom},\n\n"
            "Merci d'avoir contacté notre équipe. Nous avons bien reçu votre demande et un conseiller vous répondra sous peu.\n\n"
            f"Quote ID: {db_quote.id}\n"
            f"Selected car: {car.marque} {car.modele}\n"
            f"Status: New\n\n"
            f"Message: {db_quote.message}\n\n"
            "Cordialement,\nL'équipe CarSales"
        )
        email_sent = email_service.send_email(db_quote.email, confirmation_subject, confirmation_body)
        if not email_sent:
            print(f"Warning: confirmation email was not sent to {db_quote.email} (email not configured or failed)")

        return {
            "quote": QuoteRequestResponse.model_validate(db_quote),
            "email_sent": email_sent,
        }

    @staticmethod
    def update_quote_status(quote_id: int, status_data: QuoteStatusUpdate, db: Session) -> Optional[StatusQuoteResponse]:
        """Update the status of a quote"""
        if status_data.status not in ALLOWED_QUOTE_STATUSES:
            raise ValueError("Status value is not allowed")

        quote = db.query(QuoteRequest).filter(QuoteRequest.id == quote_id).first()
        if not quote:
            return None

        db_status = StatusQuote(
            status=status_data.status,
            quote_id=quote_id,
        )
        db.add(db_status)
        db.commit()
        db.refresh(db_status)
        return StatusQuoteResponse.model_validate(db_status)

    @staticmethod
    def reply_to_quote(quote_id: int, reply_data: QuoteReplyCreate, db: Session) -> Optional[dict]:
        """Reply to a quote request and record status"""
        quote = db.query(QuoteRequest).filter(QuoteRequest.id == quote_id).first()
        if not quote:
            return None

        db_status = StatusQuote(
            status="Replied",
            quote_id=quote_id,
        )
        db.add(db_status)
        db.commit()
        db.refresh(db_status)

        subject = "Reply to your quote request"
        body = (
            f"Bonjour {quote.client_nom},\n\n"
            f"{reply_data.message}\n\n"
            "Nous restons à votre disposition pour toute question supplémentaire.\n\n"
            "Cordialement,\nL'équipe CarSales"
        )
        email_sent = email_service.send_email(quote.email, subject, body)
        if not email_sent:
            print(f"Warning: reply email was not sent to {quote.email}")

        return {
            "status": StatusQuoteResponse.model_validate(db_status),
            "email_sent": email_sent,
        }
