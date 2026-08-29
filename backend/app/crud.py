from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from . import models, schemas

# Fetch list of assets with optional search and category filters
def get_assets(db: Session, skip: int = 0, limit: int = 100, category: str = None, search: str = None):
    query = db.query(models.Asset)
    if category:
        query = query.filter(models.Asset.category == category)
    if search:
        query = query.filter(models.Asset.name.ilike(f"%{search}%") | models.Asset.sku.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()

# Fetch a single asset by its primary key ID
def get_asset_by_id(db: Session, asset_id: int):
    asset = db.query(models.Asset).filter(models.Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Asset with ID {asset_id} not found.")
    return asset

# Insert a new asset
def create_asset(db: Session, asset: schemas.AssetCreate):
    if db.query(models.Asset).filter(models.Asset.sku == asset.sku).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Asset with SKU '{asset.sku}' already exists.")
    db_asset = models.Asset(**asset.model_dump())
    db.add(db_asset)
    db.commit()
    db.refresh(db_asset)
    return db_asset

# Update attributes of an asset
def update_asset(db: Session, asset_id: int, asset_update: schemas.AssetUpdate):
    db_asset = get_asset_by_id(db, asset_id)
    for key, value in asset_update.model_dump(exclude_unset=True).items():
        setattr(db_asset, key, value)
    db.commit()
    db.refresh(db_asset)
    return db_asset

# Remove an asset from the database
def delete_asset(db: Session, asset_id: int):
    db_asset = get_asset_by_id(db, asset_id)
    db.delete(db_asset)
    db.commit()
    return {"message": f"Asset {asset_id} successfully deleted"}

# Process stock check-in / check-out with automatic transaction logging
def adjust_stock(db: Session, adjustment: schemas.StockAdjustment):
    asset = get_asset_by_id(db, adjustment.asset_id)
    
    if adjustment.transaction_type == models.TransactionType.STOCK_IN:
        asset.quantity += adjustment.quantity
    elif adjustment.transaction_type == models.TransactionType.STOCK_OUT:
        if asset.quantity < adjustment.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, 
                detail=f"Insufficient stock! Available: {asset.quantity}, Requested: {adjustment.quantity}"
            )
        asset.quantity -= adjustment.quantity

    # Create immutable audit log entry
    new_transaction = models.Transaction(
        asset_id=adjustment.asset_id,
        transaction_type=adjustment.transaction_type,
        quantity=adjustment.quantity,
        notes=adjustment.notes
    )
    db.add(new_transaction)
    db.commit()
    db.refresh(asset)
    return asset

# Get all transaction audit logs
def get_transactions(db: Session, skip: int = 0, limit: int = 50):
    return db.query(models.Transaction).order_by(models.Transaction.timestamp.desc()).offset(skip).limit(limit).all()