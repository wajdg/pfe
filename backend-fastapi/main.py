from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from routes import car_routes, auth_routes, quote_routes, landing_routes, reconstruction_routes, stats_routes
from database import engine, Base, SessionLocal
from models import User
from services.auth_service import hash_password

# Create tables and apply schema fixes
Base.metadata.create_all(bind=engine)
import fix_schema  # noqa: F401

# Initialize FastAPI app
app = FastAPI(
    title="Car Platform API",
    description="FastAPI backend for car dealership platform",
    version="1.0.0",
)


@app.on_event("startup")
async def ensure_admin_user():
    db = SessionLocal()
    try:
        existing_user = db.query(User).first()
        if not existing_user:
            from dotenv import load_dotenv
            import os

            load_dotenv()
            admin_email = os.getenv("ADMIN_EMAIL", "admin@carsales.com")
            admin_password = os.getenv("ADMIN_PASSWORD", "Admin123!")
            admin_user = User(
                email=admin_email,
                mot_de_passe=hash_password(admin_password),
            )
            db.add(admin_user)
            db.commit()
            print(f"Created default admin user: {admin_email}")
    finally:
        db.close()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5178",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5178",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
uploads_path = Path(__file__).parent / "uploads"
uploads_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_path)), name="uploads")
print(f"Mounted uploads at {uploads_path}")

# Include routers
app.include_router(car_routes.router, prefix="/api/cars", tags=["Cars"])
app.include_router(auth_routes.router, prefix="/api/auth", tags=["Auth"])
app.include_router(quote_routes.router, prefix="/api/quotes", tags=["Quotes"])
app.include_router(landing_routes.router, prefix="/api/landing", tags=["Landing"])
app.include_router(reconstruction_routes.router, prefix="/api/cars", tags=["3D Reconstruction"])
app.include_router(stats_routes.router, prefix="/api", tags=["Admin Stats"])

print("Registered API routes:")
for route in app.routes:
    if route.path.startswith("/api"):
        print(route.methods, route.path)

# Health check
@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "car-platform-api"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
