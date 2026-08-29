from app.database import SessionLocal, engine, Base
from app import models

# 1. Reset tables completely
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def seed_database():
    db = SessionLocal()
    try:
        demo_assets = [
            models.Asset(name="MacBook Pro 16\"", sku="LAP-MBP-01", category="Hardware", quantity=14, min_threshold=5, unit_price=189999.00),
            models.Asset(name="Dell UltraSharp 27\" 4K", sku="MON-DEL-02", category="Peripherals", quantity=22, min_threshold=6, unit_price=45500.00),
            models.Asset(name="Logitech MX Master 3S", sku="ACC-LOG-03", category="Accessories", quantity=4, min_threshold=8, unit_price=8995.00),
            models.Asset(name="Cisco Catalyst 24-Port Switch", sku="NET-CIS-04", category="Networking", quantity=2, min_threshold=3, unit_price=64000.00),
            models.Asset(name="Keychron Q1 Pro Wireless", sku="KEY-KCH-05", category="Peripherals", quantity=12, min_threshold=4, unit_price=16500.00),
            models.Asset(name="Sony WH-1000XM5 ANC", sku="AUD-SNY-06", category="Audio", quantity=8, min_threshold=4, unit_price=29990.00),
        ]

        db.add_all(demo_assets)
        db.commit()

        demo_txs = [
            models.Transaction(asset_id=1, transaction_type=models.TransactionType.STOCK_IN, quantity=14, notes="Initial bulk purchase consignment"),
            models.Transaction(asset_id=2, transaction_type=models.TransactionType.STOCK_IN, quantity=22, notes="Delivered to IT storeroom"),
            models.Transaction(asset_id=3, transaction_type=models.TransactionType.STOCK_OUT, quantity=6, notes="Dispatched to Product Design team"),
            models.Transaction(asset_id=4, transaction_type=models.TransactionType.STOCK_OUT, quantity=3, notes="Server rack deployment"),
        ]

        db.add_all(demo_txs)
        db.commit()
        print("Database successfully wiped and re-seeded with demo data!")

    finally:
        db.close()

if __name__ == "__main__":
    seed_database()