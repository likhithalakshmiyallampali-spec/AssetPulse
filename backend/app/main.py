from fastapi import FastAPI, Depends, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from .database import engine, Base, get_db
from . import crud, schemas

# 1. Initialize SQLite tables automatically on launch
Base.metadata.create_all(bind=engine)

# 2. Instantiate the FastAPI application
app = FastAPI(
    title="AssetPulse - Inventory & Asset Management API",
    version="1.0.0",
    description="REST API for real-time asset tracking, stock adjustments, and audit logging."
)

# 3. Add CORS middleware to permit frontend calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Health Check Endpoint
@app.get("/api/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "AssetPulse API"}

# 5. Asset Endpoints
@app.get("/api/assets", response_model=List[schemas.AssetResponse], tags=["Assets"])
def read_assets(
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    return crud.get_assets(db, skip=skip, limit=limit, category=category, search=search)

@app.post("/api/assets", response_model=schemas.AssetResponse, status_code=status.HTTP_201_CREATED, tags=["Assets"])
def create_new_asset(asset: schemas.AssetCreate, db: Session = Depends(get_db)):
    return crud.create_asset(db=db, asset=asset)

@app.get("/api/assets/{asset_id}", response_model=schemas.AssetResponse, tags=["Assets"])
def read_asset(asset_id: int, db: Session = Depends(get_db)):
    return crud.get_asset_by_id(db=db, asset_id=asset_id)

@app.put("/api/assets/{asset_id}", response_model=schemas.AssetResponse, tags=["Assets"])
def update_existing_asset(asset_id: int, asset_update: schemas.AssetUpdate, db: Session = Depends(get_db)):
    return crud.update_asset(db=db, asset_id=asset_id, asset_update=asset_update)

@app.delete("/api/assets/{asset_id}", tags=["Assets"])
def remove_asset(asset_id: int, db: Session = Depends(get_db)):
    return crud.delete_asset(db=db, asset_id=asset_id)

# 6. Stock Movement & Audit Log Endpoints
@app.post("/api/stock/adjust", response_model=schemas.AssetResponse, tags=["Stock Movements"])
def adjust_asset_stock(adjustment: schemas.StockAdjustment, db: Session = Depends(get_db)):
    return crud.adjust_stock(db=db, adjustment=adjustment)

@app.get("/api/transactions", response_model=List[schemas.TransactionResponse], tags=["Audit Logs"])
def read_transactions(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return crud.get_transactions(db=db, skip=skip, limit=limit)