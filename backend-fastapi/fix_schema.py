from sqlalchemy import inspect, text
from database import engine
from models import Base

inspector = inspect(engine)

with engine.begin() as conn:
    if 'cars' not in inspector.get_table_names():
        print('Creating missing tables...')
        Base.metadata.create_all(bind=engine)
    else:
        columns = [col['name'] for col in inspector.get_columns('cars')]
        if 'fichier_3d' not in columns:
            print('Adding fichier_3d column...')
            conn.execute(text('ALTER TABLE cars ADD COLUMN fichier_3d VARCHAR'))
        else:
            print('fichier_3d already exists')
        if 'fichier_splat' not in columns:
            print('Adding fichier_splat column...')
            conn.execute(text('ALTER TABLE cars ADD COLUMN fichier_splat VARCHAR'))
        else:
            print('fichier_splat already exists')

        # Add additional car fields if missing
        if 'year' not in columns:
            print('Adding year column...')
            conn.execute(text('ALTER TABLE cars ADD COLUMN year INTEGER'))
        else:
            print('year already exists')
        if 'fuel_type' not in columns:
            print('Adding fuel_type column...')
            conn.execute(text("ALTER TABLE cars ADD COLUMN fuel_type VARCHAR"))
        else:
            print('fuel_type already exists')
        if 'transmission' not in columns:
            print('Adding transmission column...')
            conn.execute(text('ALTER TABLE cars ADD COLUMN transmission VARCHAR'))
        else:
            print('transmission already exists')
        if 'horsepower' not in columns:
            print('Adding horsepower column...')
            conn.execute(text('ALTER TABLE cars ADD COLUMN horsepower INTEGER'))
        else:
            print('horsepower already exists')

        # Add 3D Reconstruction columns
        three_d_columns = [
            ('exterior_model_path', 'VARCHAR'),
            ('interior_model_path', 'VARCHAR'),
            ('full_model_path', 'VARCHAR'),
            ('exterior_generation_status', "VARCHAR DEFAULT 'not_started'"),
            ('interior_generation_status', "VARCHAR DEFAULT 'not_started'"),
            ('full_generation_status', "VARCHAR DEFAULT 'not_started'"),
            ('exterior_generation_message', 'VARCHAR'),
            ('interior_generation_message', 'VARCHAR'),
            ('full_generation_message', 'VARCHAR'),
            ('exterior_task_id', 'VARCHAR'),
            ('interior_task_id', 'VARCHAR'),
            ('full_task_id', 'VARCHAR'),
        ]
        
        for col_name, col_type in three_d_columns:
            if col_name not in columns:
                print(f'Adding {col_name} column...')
                conn.execute(text(f'ALTER TABLE cars ADD COLUMN {col_name} {col_type}'))
            else:
                print(f'{col_name} already exists')

        if 'photos_folder' not in columns:
            print('Adding photos_folder column...')
            conn.execute(text("ALTER TABLE cars ADD COLUMN photos_folder VARCHAR"))
        else:
            print('photos_folder already exists')

        # Keep quote_requests model in sync with database
        if 'quote_requests' in inspector.get_table_names():
            quote_columns = [col['name'] for col in inspector.get_columns('quote_requests')]
            if 'user_id' not in quote_columns:
                print('Adding user_id column to quote_requests...')
                conn.execute(text('ALTER TABLE quote_requests ADD COLUMN user_id INTEGER'))
            else:
                print('quote_requests.user_id already exists')
        else:
            print('Creating quote_requests table...')
            Base.metadata.tables['quote_requests'].create(bind=engine)

        # Ensure status_quotes table exists
        if 'status_quotes' not in inspector.get_table_names():
            print('Creating status_quotes table...')
            Base.metadata.tables['status_quotes'].create(bind=engine)
        else:
            print('status_quotes already exists')

print('Schema update complete.')
