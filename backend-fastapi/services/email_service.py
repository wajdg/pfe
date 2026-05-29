import os
import smtplib
import ssl
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

EMAIL_HOST = os.getenv("EMAIL_HOST")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", 587))
EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
EMAIL_FROM = os.getenv("EMAIL_FROM", "no-reply@carsales.local")
EMAIL_USE_TLS = os.getenv("EMAIL_USE_TLS", "true").lower() in ("true", "1", "yes")
EMAIL_USE_SSL = os.getenv("EMAIL_USE_SSL", "false").lower() in ("true", "1", "yes")


def send_email(to_email: str, subject: str, body: str) -> bool:
    """Send a simple text email using SMTP if credentials are configured."""
    if not EMAIL_HOST or not EMAIL_USER or not EMAIL_PASSWORD:
        print("Email service disabled: missing EMAIL_HOST, EMAIL_USER or EMAIL_PASSWORD")
        print(f"EMAIL_HOST={EMAIL_HOST}, EMAIL_PORT={EMAIL_PORT}, EMAIL_USER={'set' if EMAIL_USER else 'unset'}, EMAIL_FROM={EMAIL_FROM}, EMAIL_USE_TLS={EMAIL_USE_TLS}, EMAIL_USE_SSL={EMAIL_USE_SSL}")
        return False

    message = EmailMessage()
    message["From"] = EMAIL_FROM
    message["To"] = to_email
    message["Subject"] = subject
    message.set_content(body)

    try:
        context = ssl.create_default_context()
        if EMAIL_USE_SSL or EMAIL_PORT == 465:
            print(f"Connecting to SMTP SSL server {EMAIL_HOST}:{EMAIL_PORT}")
            with smtplib.SMTP_SSL(EMAIL_HOST, EMAIL_PORT, timeout=20, context=context) as smtp:
                smtp.login(EMAIL_USER, EMAIL_PASSWORD)
                smtp.send_message(message)
        else:
            print(f"Connecting to SMTP server {EMAIL_HOST}:{EMAIL_PORT} TLS={EMAIL_USE_TLS}")
            with smtplib.SMTP(EMAIL_HOST, EMAIL_PORT, timeout=20) as smtp:
                if EMAIL_USE_TLS:
                    smtp.starttls(context=context)
                smtp.login(EMAIL_USER, EMAIL_PASSWORD)
                smtp.send_message(message)
        print(f"Email sent to {to_email}")
        return True
    except Exception as exc:
        print(f"Failed to send email to {to_email}: {exc}")
        return False
