from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from .models import TransactionType

# 1. Shared base schema for asset attributes
class AssetBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    sku: str = Field(..., min_length=3, max_length=50)
    category: str = Field(..., min_length=2, max_length=50)
    quantity: int = Field(..., ge=0)
    min_threshold: int = Field(default=5, ge=0)
    unit_price: float = Field(default=0.0, ge=0.0)

# 2. Schema used when creating a new asset (matches base)
class AssetCreate(AssetBase):
    pass

# 3. Schema used when updating fields of an asset
class AssetUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    min_threshold: Optional[int] = Field(None, ge=0)
    unit_price: Optional[float] = Field(None, ge=0.0)

# 4. Schema returned to the client in GET requests
class AssetResponse(AssetBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# 5. Schema for stock adjustments (Stock In / Stock Out)
class StockAdjustment(BaseModel):
    asset_id: int
    transaction_type: TransactionType
    quantity: int = Field(..., gt=0)
    notes: Optional[str] = None

# 6. Schema returned for audit log entries
class TransactionResponse(BaseModel):
    id: int
    asset_id: int
    transaction_type: TransactionType
    quantity: int
    notes: Optional[str]
    timestamp: datetime

    class Config:
        from_attributes = True