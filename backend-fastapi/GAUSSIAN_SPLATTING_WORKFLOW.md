# Gaussian Splatting Workflow for Hyundai Bayon

This document explains how to prepare the Hyundai Bayon photos, generate a Gaussian Splat model, and view it in the app.

## 1. Photo organization

Place the full raw photo set here:

- `backend-fastapi/uploads/raw_photos/bayon/`

This folder should contain all 200+ Bayon photos used for reconstruction and splatting.

The existing gallery images should remain in:

- `backend-fastapi/uploads/cars/bayon/`

Use `backend-fastapi/copy_bayon_raw_photos.py` to copy current photos from `uploads/cars/bayon/` into the raw photo folder:

```bash
cd backend-fastapi
python copy_bayon_raw_photos.py
```

## 2. Recommended toolchain

### 2.1 COLMAP

Use COLMAP to compute camera poses and an initial sparse/dense point cloud.

Steps:
- Import images from `backend-fastapi/uploads/raw_photos/bayon/`
- Run feature extraction
- Run exhaustive or sequential matching
- Run structure-from-motion (SfM)
- Run dense reconstruction
- Export the reconstructed dataset or point cloud

### 2.2 Gaussian Splatting training

After COLMAP, use a Gaussian Splatting training tool to convert the multi-view reconstruction into a splat model.

Recommended tools:
- official Gaussian Splatting research implementation
- third-party training tools such as `Instant-NGP` or `SuperSplat` compatibility layers

Output formats to generate:
- `.ksplat`
- `.splat`
- `.ply`

### 2.3 SuperSplat / cleaning and optimization

Use tools like SuperSplat to:
- clean noisy points
- reduce splat count
- optimize appearance
- export optimized `.ksplat` or `.splat`

## 3. Output folder

Store the generated splat model here:

- `backend-fastapi/uploads/splats/bayon/`

Example final output file:

- `backend-fastapi/uploads/splats/bayon/bayon.ksplat`

## 4. Database update

After generating the file, update the Bayon record with the relative path:

```sql
UPDATE cars
SET fichier_splat = '/uploads/splats/bayon/bayon.ksplat'
WHERE marque = 'Hyundai' AND modele = 'Bayon';
```

If the `cars` table is missing `fichier_splat`, run:

```sql
ALTER TABLE cars ADD COLUMN IF NOT EXISTS fichier_splat TEXT;
```

## 5. Upload endpoint

The app exposes a backend upload endpoint for Gaussian Splat files:

- `POST /api/cars/{car_id}/upload-splat`

It accepts:

- `.splat`
- `.ksplat`
- `.ply`

It saves the file under `uploads/splats/{car-folder}/` and updates `cars.fichier_splat`.

## 6. How to view in the React app

1. Start the backend:

```bash
cd backend-fastapi
.\.venv\Scripts\activate
python main.py
```

2. Start the frontend:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5178
```

3. Open Bayon details page in the browser:

```text
http://127.0.0.1:5178/cars/4
```

4. If `cars.fichier_splat` is populated, the app will display the Gaussian Splat viewer on the top of the details page.

## 7. Important note

FastAPI does not train Gaussian Splatting automatically. This repository only provides:

- folder organization for raw Bayon photos
- an endpoint to upload generated splat files
- a React viewer to display uploaded splat models
- a workflow guide for external training tools

You must run the external reconstruction and splatting pipeline separately, then upload the final `.ksplat`, `.splat`, or `.ply` file to the app.
