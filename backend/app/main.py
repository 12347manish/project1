import time

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database import Base, engine
from app.routes import customers, orders, products

app = FastAPI(
    title="ShopDesk API",
    description="Inventory and order API — Manish Thakur",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(customers.router)
app.include_router(orders.router)


def init_db(max_retries: int = 30, delay: float = 2.0):
    for attempt in range(max_retries):
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            Base.metadata.create_all(bind=engine)
            return
        except Exception:
            if attempt == max_retries - 1:
                raise
            time.sleep(delay)


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/dashboard")
def dashboard_summary():
    from sqlalchemy.orm import Session

    from app.database import SessionLocal
    from app.models.customer import Customer
    from app.models.order import Order
    from app.models.product import Product

    db: Session = SessionLocal()
    try:
        total_products = db.query(Product).count()
        total_customers = db.query(Customer).count()
        total_orders = db.query(Order).count()
        low_stock_threshold = settings.low_stock_threshold
        low_stock_products = (
            db.query(Product)
            .filter(Product.quantity_in_stock <= low_stock_threshold)
            .order_by(Product.quantity_in_stock)
            .all()
        )
        return {
            "total_products": total_products,
            "total_customers": total_customers,
            "total_orders": total_orders,
            "low_stock_threshold": low_stock_threshold,
            "low_stock_products": [
                {
                    "id": p.id,
                    "name": p.name,
                    "sku": p.sku,
                    "quantity_in_stock": p.quantity_in_stock,
                }
                for p in low_stock_products
            ],
        }
    finally:
        db.close()
