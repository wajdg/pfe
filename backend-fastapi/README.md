## FastAPI Backend - Car Platform

A clean, production-ready FastAPI backend for the car dealership PFE project.

### Project Structure

```
backend-fastapi/
├── main.py                 # FastAPI app setup (minimal)
├── database.py             # SQLAlchemy database configuration
├── models.py               # SQLAlchemy ORM models
├── schemas.py              # Pydantic request/response schemas
├── .env                    # Environment variables
├── requirements.txt        # Python dependencies
├── routes/                 # API route handlers
│   ├── car_routes.py
│   ├── auth_routes.py
│   ├── quote_routes.py
│   └── landing_routes.py
├── controllers/            # Business logic layer
│   ├── car_controller.py
│   ├── auth_controller.py
│   ├── quote_controller.py
│   └── landing_controller.py
├── services/               # Utility services
│   ├── auth_service.py     # JWT & password hashing
│   └── file_service.py     # File upload management
└── uploads/                # Static file storage
    ├── cars/
    ├── splats/
    └── brands/
```

### Setup Instructions

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/Scripts/activate  # On Windows
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure database:**
   - Update `.env` with your PostgreSQL credentials
   - Ensure PostgreSQL is running

4. **Run the application:**
   ```bash
   uvicorn main:app --reload
   ```

   API will be available at: `http://localhost:8000`
   Swagger UI: `http://localhost:8000/docs`

### API Endpoints

#### Cars
- `GET /api/cars` - Get all cars
- `GET /api/cars/{id}` - Get car by ID
- `POST /api/cars` - Create new car
- `PUT /api/cars/{id}` - Update car
- `DELETE /api/cars/{id}` - Delete car

#### Auth
- `POST /api/auth/login` - Login with email and password

#### Quotes
- `GET /api/quotes` - Get all quote requests
- `GET /api/quotes/{id}` - Get quote by ID
- `POST /api/quotes` - Create new quote request
- `PATCH /api/quotes/{id}/status` - Update quote status

#### Landing
- `GET /api/landing/hero` - Get hero section
- `PUT /api/landing/hero` - Update hero section

#### Health
- `GET /health` - API health check

### Architecture

**Separation of Concerns:**
- **Routes**: HTTP request handling and validation
- **Controllers**: Business logic orchestration
- **Services**: Utility functions (auth, files, etc.)
- **Models**: Database ORM models
- **Schemas**: Request/response validation

**Key Features:**
- ✅ JWT authentication with bcrypt password hashing
- ✅ PostgreSQL with SQLAlchemy ORM
- ✅ Pydantic validation for all requests/responses
- ✅ CORS configured for React frontend
- ✅ Static file serving for uploads
- ✅ Proper error handling and HTTP status codes
- ✅ Clean, scalable code structure

### Technology Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Validation**: Pydantic
- **Authentication**: JWT + Bcrypt
- **Server**: Uvicorn
- **Environment**: python-dotenv

### Notes

- All business logic is separated from main.py
- Controllers handle the core business operations
- Services provide reusable utility functions
- Clean routing structure with proper prefixes
- Response models ensure consistent JSON output
- Automatic OpenAPI documentation at `/docs`
