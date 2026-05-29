"""
Database migration and initialization guide

Before running the application for the first time:

1. Ensure PostgreSQL is installed and running
2. Create the database:
   createdb car_platform
   
   OR use psql:
   psql -U postgres
   CREATE DATABASE car_platform;

3. Update .env with your PostgreSQL credentials

4. Run the application:
   uvicorn main:app --reload
   
   The tables will be automatically created on startup.
   The fix_schema.py script will also add any missing columns.

5. (Optional) Seed initial data by creating users in the database:
   
   In psql or your database client:
   
   INSERT INTO users (email, mot_de_passe) VALUES 
   ('admin@example.com', 'hashed_password_here');
   
   To create a hashed password in Python:
   >>> from services.auth_service import hash_password
   >>> hash_password('your_password')

Database Models Created:

- users
  id (PK), email (UNIQUE), mot_de_passe

- cars
  id (PK), marque, modele, prix, description, images (ARRAY), 
  fichier_3d, fichier_splat, year, fuel_type, transmission, horsepower,
  exterior_model_path, interior_model_path, full_model_path,
  exterior_generation_status, interior_generation_status, full_generation_status,
  exterior_generation_message, interior_generation_message, full_generation_message,
  exterior_task_id, interior_task_id, full_task_id

- quote_requests
  id (PK), client_nom, email, telephone, voiture_id (FK), 
  message, date, user_id (FK)

- status_quotes
  id (PK), status, date, quote_id (FK)

- landing_hero
  id (PK), title, subtitle, background_image, button_text, 
  seo_title, meta_description

3D Reconstruction Setup:

To enable 3D model generation via TripoAI:

1. Get your TripoAI API credentials:
   - Visit https://www.tripo.ai
   - Sign up for developer access
   - Generate an API key from your dashboard
   - Note the API URL (usually https://api.tripo.ai)

2. Update .env with TripoAI settings:
   TRIPO_API_KEY=your_api_key_here
   TRIPO_API_URL=https://api.tripo.ai
   TRIPO_POLL_INTERVAL=5

3. Ensure source photos are in: uploads/raw_photos/bayon_selected/
   (The system will automatically gather these for generation)

4. Access 3D generation from admin panel:
   /backoffice/cars/:id/3d-generation

5. Client-facing 3D models appear on car details pages:
   /cars/:id (with tabbed interface for Exterior/Interior/Full/Photos)
"""
