#!/usr/bin/env python3
"""Diagnostic script to check and fix database schema"""
from sqlalchemy import inspect, text
from database import engine
from models import Base

print("=" * 60)
print("DATABASE SCHEMA DIAGNOSTIC")
print("=" * 60)

# Inspect current schema
inspector = inspect(engine)
print(f"\nDatabase URL: {engine.url}")
print(f"Tables: {inspector.get_table_names()}")

if 'cars' in inspector.get_table_names():
    cars_cols = [col['name'] for col in inspector.get_columns('cars')]
    print(f"\nCars table columns ({len(cars_cols)}):")
    for col in cars_cols:
        print(f"  - {col}")
    
    # Check which columns are missing from the model
    expected = {'id', 'marque', 'modele', 'prix', 'description', 'images', 
                'fichier_3d', 'fichier_splat', 'year', 'fuel_type', 'transmission', 'horsepower'}
    actual = set(cars_cols)
    missing = expected - actual
    extra = actual - expected
    
    if missing:
        print(f"\nMISSING columns: {missing}")
    if extra:
        print(f"\nEXTRA columns: {extra}")
    if not missing and not extra:
        print("\n✓ Schema is complete!")
else:
    print("\nERROR: cars table does not exist!")

print("\n" + "=" * 60)
print("Running schema fixer...")
print("=" * 60)

# Run the fixer
with engine.begin() as conn:
    if 'cars' not in inspector.get_table_names():
        print("\nCreating missing tables...")
        Base.metadata.create_all(bind=engine)
    else:
        columns = [col['name'] for col in inspector.get_columns('cars')]
        for col in ['fichier_3d', 'fichier_splat', 'year', 'fuel_type', 'transmission', 'horsepower']:
            if col not in columns:
                col_type = 'INTEGER' if col in ['year', 'horsepower'] else 'VARCHAR'
                print(f"\nAdding {col} ({col_type})...")
                conn.execute(text(f'ALTER TABLE cars ADD COLUMN {col} {col_type}'))
            else:
                print(f"✓ {col} already exists")

print("\n" + "=" * 60)
print("Schema update complete!")
print("=" * 60)
