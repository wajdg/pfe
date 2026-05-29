from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import defaultdict
from datetime import datetime

from database import get_db
from models import Car, QuoteRequest, StatusQuote
from services.security_service import get_current_user

router = APIRouter()


@router.get("/stats")
async def get_stats(db: Session = Depends(get_db), user=Depends(get_current_user)):
    # Basic counts
    total_cars = db.query(Car).count()
    total_quotes = db.query(QuoteRequest).count()

    # Brands
    total_brands = db.query(Car.marque).distinct().count()

    # Average price
    prices = [c.prix for c in db.query(Car).all() if c.prix is not None]
    average_price = round(sum(prices) / len(prices), 2) if prices else 0

    # Models generated / processing
    models_generated = 0
    models_processing = 0
    cars = db.query(Car).order_by(Car.id.desc()).limit(10).all()
    for c in db.query(Car).all():
        if c.fichier_3d or c.exterior_model_path or c.interior_model_path or c.full_model_path:
            models_generated += 1
        if (c.exterior_generation_status == 'processing' or
            c.interior_generation_status == 'processing' or
            c.full_generation_status == 'processing'):
            models_processing += 1

    # Quotes status breakdown
    pending = 0
    processed = 0
    cancelled = 0

    recent_quotes_objs = db.query(QuoteRequest).order_by(QuoteRequest.date.desc()).limit(8).all()
    recent_quotes = []
    status_counts = defaultdict(int)

    for q in db.query(QuoteRequest).all():
        # determine latest status
        latest_status = None
        if q.statuses:
            latest = max(q.statuses, key=lambda s: s.date)
            latest_status = latest.status
        else:
            latest_status = 'New'

        status_counts[latest_status] += 1

    pending = status_counts.get('New', 0) + status_counts.get('In Progress', 0) + status_counts.get('Processing', 0)
    processed = status_counts.get('Completed', 0)
    cancelled = status_counts.get('Cancelled', 0)

    # Recent quotes with some car info
    for q in recent_quotes_objs:
        latest_status = 'New'
        if q.statuses:
            latest_status = max(q.statuses, key=lambda s: s.date).status
        car = db.query(Car).filter(Car.id == q.voiture_id).first()
        recent_quotes.append({
            'id': q.id,
            'client_name': q.client_nom,
            'email': q.email,
            'car_id': q.voiture_id,
            'car_brand': car.marque if car else None,
            'car_model': car.modele if car else None,
            'status': latest_status,
            'date': q.date.isoformat(),
        })

    # Recent cars
    recent_cars = []
    for c in cars:
        recent_cars.append({
            'id': c.id,
            'marque': c.marque,
            'modele': c.modele,
            'prix': c.prix,
            'thumbnail': (c.images[0] if c.images else None),
            '3d_available': bool(c.fichier_3d or c.exterior_model_path or c.interior_model_path or c.full_model_path),
            'exterior_status': c.exterior_generation_status,
            'interior_status': c.interior_generation_status,
            'full_status': c.full_generation_status,
        })

    # Simple analytics: quotes per month (last 6 months)
    quotes_per_month = defaultdict(int)
    now = datetime.utcnow()
    six_months_ago = datetime(now.year, now.month, 1)
    for q in db.query(QuoteRequest).all():
        key = q.date.strftime('%Y-%m')
        quotes_per_month[key] += 1
    qpm_sorted = sorted(list(quotes_per_month.items()))[-6:]
    quotes_per_month_series = [{'month': k, 'count': v} for k, v in qpm_sorted]

    # Quotes by status
    quotes_by_status = [{'status': k, 'count': v} for k, v in status_counts.items()]

    # Quotes by vehicle (top 6)
    quotes_by_vehicle = defaultdict(int)
    for q in db.query(QuoteRequest).all():
        quotes_by_vehicle[q.voiture_id] += 1
    top_vehicles = sorted(quotes_by_vehicle.items(), key=lambda x: x[1], reverse=True)[:6]
    quotes_by_vehicle_list = []
    for vid, cnt in top_vehicles:
        car = db.query(Car).filter(Car.id == vid).first()
        quotes_by_vehicle_list.append({'car_id': vid, 'model': car.modele if car else None, 'brand': car.marque if car else None, 'count': cnt})

    # Activity feed (generate some recent events)
    activity_feed = []
    # Recent quotes events
    for q in recent_quotes_objs[:5]:
        activity_feed.append({'type': 'quote_submitted', 'message': f"Quote #{q.id} submitted by {q.client_nom}", 'date': q.date.isoformat()})

    return {
        'totalCars': total_cars,
        'totalQuotes': total_quotes,
        'pendingQuotes': pending,
        'processedQuotes': processed,
        'cancelledQuotes': cancelled,
        'totalBrands': total_brands,
        'averagePrice': average_price,
        'modelsGenerated': models_generated,
        'modelsProcessing': models_processing,
        'recentQuotes': recent_quotes,
        'recentCars': recent_cars,
        'analytics': {
            'quotesPerMonth': quotes_per_month_series,
            'quotesByVehicle': quotes_by_vehicle_list,
            'quotesByStatus': quotes_by_status,
        },
        'activityFeed': activity_feed,
    }


@router.get("/stats/simple")
async def get_stats_simple(db: Session = Depends(get_db), user=Depends(get_current_user)):
    total_cars = db.query(Car).count()
    total_quotes = db.query(QuoteRequest).count()
    total_brands = db.query(Car.marque).distinct().count()
    prices = [c.prix for c in db.query(Car).all() if c.prix is not None]
    average_price = round(sum(prices) / len(prices), 2) if prices else 0

    status_counts = defaultdict(int)
    for q in db.query(QuoteRequest).all():
        latest_status = 'New'
        if q.statuses:
            latest_status = max(q.statuses, key=lambda s: s.date).status
        status_counts[latest_status] += 1

    models_generated = db.query(Car).filter(
        (Car.fichier_3d != None) | 
        (Car.exterior_model_path != None) | 
        (Car.interior_model_path != None) | 
        (Car.full_model_path != None)
    ).count()

    models_processing = db.query(Car).filter(
        (Car.exterior_generation_status == 'processing') | 
        (Car.interior_generation_status == 'processing') | 
        (Car.full_generation_status == 'processing')
    ).count()

    return {
        'totalCars': total_cars,
        'totalQuotes': total_quotes,
        'pendingQuotes': status_counts.get('New', 0) + status_counts.get('In Progress', 0) + status_counts.get('Processing', 0),
        'processedQuotes': status_counts.get('Completed', 0),
        'cancelledQuotes': status_counts.get('Cancelled', 0),
        'totalBrands': total_brands,
        'averagePrice': average_price,
        'modelsGenerated': models_generated,
        'modelsProcessing': models_processing,
    }
