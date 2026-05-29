# TripoAI 3D Model Generation System

## Overview

This implementation enables generating and displaying 3D models of the Hyundai Bayon using TripoAI's reconstruction API. The system handles the complete pipeline:

1. **Backend**: Accepts generation requests, manages API calls, polls for completion, saves GLB files
2. **Database**: Tracks generation status, task IDs, and file paths for 3 model variants (exterior, interior, full)
3. **Admin UI**: Trigger generation, monitor progress, preview models
4. **Client UI**: View 3D models on car details pages with tabbed interface

## Implementation Summary

### Backend Changes

#### Database Schema (models.py + fix_schema.py)
Added 12 new columns to `cars` table:
```
exterior_model_path          STRING    - Path to exterior GLB file
interior_model_path          STRING    - Path to interior GLB file  
full_model_path              STRING    - Path to full GLB file
exterior_generation_status   STRING    - not_started, processing, completed, failed
interior_generation_status   STRING    - (same values)
full_generation_status       STRING    - (same values)
exterior_generation_message  STRING    - Error message if failed
interior_generation_message  STRING    - (same value)
full_generation_message      STRING    - (same value)
exterior_task_id             STRING    - TripoAI task ID for tracking
interior_task_id             STRING    - (same value)
full_task_id                 STRING    - (same value)
```

#### Environment Configuration (.env)
```
TRIPO_API_KEY=your_api_key_here
TRIPO_API_URL=https://api.tripo.ai
TRIPO_POLL_INTERVAL=5
```

#### API Endpoints (routes/reconstruction_routes.py)
All endpoints require admin authentication:

```
POST /api/cars/{car_id}/reconstruction/bayon/generate-exterior
  - Triggers exterior 3D generation in background
  - Returns immediately with status 200
  
POST /api/cars/{car_id}/reconstruction/bayon/generate-interior
  - Triggers interior 3D generation in background
  
POST /api/cars/{car_id}/reconstruction/bayon/generate-full
  - Triggers full 3D generation in background
  
POST /api/cars/{car_id}/reconstruction/bayon/generate-all
  - Triggers all three variants simultaneously
  
GET /api/cars/{car_id}/reconstruction/bayon/status
  - Returns status of all three variants:
    {
      "exterior": {
        "status": "processing|completed|failed",
        "message": "...",
        "task_id": "...",
        "model_path": "/uploads/models/bayon/exterior/model.glb"
      },
      "interior": {...},
      "full": {...}
    }
```

#### Service (services/tripo_service.py)
Complete TripoAI integration:
- `create_reconstruction_task()` - Submits photos to TripoAI API
- `get_task()` - Polls task status
- `download_result()` - Downloads completed GLB file
- `run_reconstruction_and_save()` - Orchestrates full pipeline with polling

### Frontend Changes

#### Components

**ThreeDViewer.jsx (Enhanced)**
- Premium 3D viewer using Three.js and React Three Fiber
- Features: 
  - OrbitControls for interactive rotation
  - Environment lighting and contact shadows
  - Responsive sizing
  - Dark theme styling
  - Loading state with fallback message
  - Error boundary ready

**Usage**:
```jsx
<ThreeDViewer modelUrl="/uploads/models/bayon/exterior/model.glb" />
```

#### Pages

**Admin: /backoffice/cars/:id/3d-generation (ThreeDGeneration.jsx)**
- Display car name and source photo info
- Generation buttons: Exterior, Interior, Full, All
- Real-time status polling every 5 seconds
- Status cards showing:
  - Status badge (not_started, processing, completed, failed)
  - Error messages if failed
  - Task IDs for debugging
  - 3D preview if model is ready
- Back button to return to car management

**Client: /cars/:id (Updated Details.jsx)**
- Added 3D Models section with tabbed interface
- Tabs: Exterior 3D, Interior 3D, Full 3D, Gallery
- Shows "being prepared" placeholder if model doesn't exist yet
- Tab persists as user navigates
- Falls back to photo gallery

#### Components (CarCard.jsx)
- Added "3D Available" badge on car cards
- Badge appears if any of exterior/interior/full models exist
- Red badge with white text for visibility

#### Routes (App.jsx)
- Added route: `/backoffice/cars/:id/3d-generation` → ThreeDGeneration component

### Database Migration

Two methods to add the new columns:

**Method 1: Automatic (Recommended)**
- Simply restart the backend: `uvicorn main:app --reload`
- The `fix_schema.py` script runs on startup and adds missing columns
- No manual SQL needed

**Method 2: Manual SQL**
Run the migration script in psql:
```sql
psql -U postgres -d car_platform < migrations/001_add_3d_columns.sql
```

## Setup Instructions

### 1. Get TripoAI Credentials

1. Visit https://www.tripo.ai
2. Sign up for developer account
3. Go to API settings
4. Generate API key
5. Note the API URL (typically https://api.tripo.ai)

### 2. Update .env

```bash
cd backend-fastapi

# Add these lines to .env:
TRIPO_API_KEY=your_api_key_here
TRIPO_API_URL=https://api.tripo.ai
TRIPO_POLL_INTERVAL=5
```

### 3. Verify Source Photos

Source photos should be in: `backend-fastapi/uploads/raw_photos/bayon_selected/`

Current inventory: **93 high-quality photos**

The system automatically selects from this folder when generating models.

### 4. Install Dependencies

```bash
# Backend
cd backend-fastapi
pip install -r requirements.txt  # Now includes 'requests' for TripoAI API calls

# Frontend (already has three, @react-three/fiber, @react-three/drei)
cd ../frontend
npm install
```

### 5. Run Application

**Terminal 1 - Backend:**
```bash
cd backend-fastapi
uvicorn main:app --reload
# Automatic schema migration runs on startup
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Available at http://localhost:5173
```

### 6. Admin Access

1. Navigate to http://localhost:5173/backoffice/login
2. Use admin credentials (default: admin@carsales.com / Admin123!)
3. Go to Cars → Find a car
4. Click "Generate 3D" button
5. Select generation type and watch progress
6. Preview 3D model in status card when ready

### 7. Client View

1. Navigate to http://localhost:5173/cars
2. Look for "3D Available" badge on car cards
3. Click car to view details
4. Use tabs to view Exterior, Interior, Full 3D models
5. Switch to Gallery tab to see photo gallery

## How It Works

### Generation Flow

```
Admin clicks "Generate Exterior"
    ↓
POST /api/cars/{id}/reconstruction/bayon/generate-exterior
    ↓
Backend spawns background thread
    ↓
Thread calls TripoService.run_reconstruction_and_save()
    ↓
1. Gather photos from uploads/raw_photos/bayon_selected/
2. POST to TripoAI API with images
3. Receive task_id
4. Poll GET /task/{id} every 5 seconds
5. When status = "completed", download GLB from URL
6. Save to uploads/models/bayon/exterior/model.glb
7. Update database:
   - exterior_model_path = "/uploads/models/bayon/exterior/model.glb"
   - exterior_generation_status = "completed"
   - exterior_task_id = task_id
    ↓
Frontend polls GET /api/cars/{id}/reconstruction/bayon/status
    ↓
Shows status in real-time
    ↓
When completed, displays 3D preview
```

### Status Transitions

```
not_started → processing → completed (success)
           ↘ processing → failed (if error occurs)
```

### Background Task Handling

Generation runs in daemon threads:
- Non-blocking: returns immediately to user
- Async polling: updates DB as progress happens
- Auto-cleanup: thread exits after completion
- Database becomes single source of truth

## File Locations

```
backend-fastapi/
  ├── .env                              # TRIPO_API_KEY, TRIPO_API_URL
  ├── models.py                         # Car model + 12 new columns
  ├── main.py                           # Routes registered
  ├── fix_schema.py                     # Automatic migration script
  ├── requirements.txt                  # Added 'requests'
  ├── routes/
  │   └── reconstruction_routes.py      # All 5 endpoints
  ├── services/
  │   └── tripo_service.py             # TripoAI API integration
  ├── migrations/
  │   └── 001_add_3d_columns.sql       # Manual migration option
  └── uploads/
      ├── raw_photos/
      │   └── bayon_selected/          # 93 source images
      └── models/
          └── bayon/                    # Generated GLB files
              ├── exterior/model.glb
              ├── interior/model.glb
              └── full/model.glb

frontend/
  ├── package.json                      # Already has three, r3f, drei
  ├── src/
  │   ├── App.jsx                       # New route added
  │   ├── components/
  │   │   ├── ThreeDViewer.jsx         # Enhanced
  │   │   └── CarCard.jsx              # 3D badge added
  │   └── pages/
  │       ├── Details.jsx              # 3D tabs section added
  │       └── admin/
  │           └── ThreeDGeneration.jsx # New page
```

## Troubleshooting

### "TRIPO_API_KEY not set in environment"
- .env file missing credentials
- Fix: Add TRIPO_API_KEY=your_key_here to .env
- Restart backend

### "No supported endpoint responded successfully"
- TripoAI API endpoint URL incorrect
- Fix: Verify TRIPO_API_URL in .env (usually https://api.tripo.ai)
- Check API documentation for correct endpoint paths

### Generation stuck on "processing"
- Check TripoAI API status page
- Verify photos are valid JPEG/PNG
- Try regenerating
- Check backend logs for polling errors

### 3D viewer shows "being prepared"
- Generation hasn't finished yet
- Generation failed (check status message)
- Model path not saved correctly
- Refresh page to reload status

### CORS errors on 3D API calls
- Frontend URL not in backend CORS allowed list
- Fix: Check main.py CORS configuration
- Add frontend URL if needed: `allow_origins=[..., "http://your-frontend-url"]`

## Future Enhancements

- Batch generation for multiple cars
- Webhook support for generation completion notifications
- Model optimization and compression
- Custom texture mapping
- AR viewer support
- Download 3D models to client

## API Response Reference

### Generation Request Response
```json
{
  "status": "started",
  "detail": "Exterior generation started in background"
}
```

### Status Endpoint Response
```json
{
  "exterior": {
    "status": "completed",
    "message": null,
    "task_id": "task_abc123",
    "model_path": "/uploads/models/bayon/exterior/model.glb"
  },
  "interior": {
    "status": "processing",
    "message": null,
    "task_id": "task_def456",
    "model_path": null
  },
  "full": {
    "status": "not_started",
    "message": null,
    "task_id": null,
    "model_path": null
  }
}
```

## Notes

- All endpoints are admin-authenticated via JWT token
- Photos are selected automatically from `/uploads/raw_photos/bayon_selected/`
- Generation can take 2-10 minutes per variant depending on TripoAI queue
- Database tracks all status changes for monitoring and debugging
- 3D models are served as static files via `/uploads/` mount
- Client-facing models don't require authentication to view

## Support

For issues with:
- **TripoAI API**: Check https://www.tripo.ai/docs
- **Backend errors**: Check stdout logs from uvicorn
- **Frontend errors**: Check browser console and network tab
- **Database**: Verify schema columns exist with `\d cars` in psql
