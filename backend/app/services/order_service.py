from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.order import Order, OrderItem
from app.models.product import Product
from app.schemas.order import OrderCreate


def create_order(db: Session, order_data: OrderCreate) -> Order:
    from app.models.customer import Customer

    customer = db.query(Customer).filter(Customer.id == order_data.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with id {order_data.customer_id} not found",
        )

    product_ids = [item.product_id for item in order_data.items]
    if len(product_ids) != len(set(product_ids)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duplicate products in the same order are not allowed",
        )

    products: dict[int, Product] = {}
    for item in order_data.items:
        if item.product_id in products:
            continue
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {item.product_id} not found",
            )
        products[item.product_id] = product

    for item in order_data.items:
        product = products[item.product_id]
        if product.quantity_in_stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Insufficient stock for product '{product.name}' (SKU: {product.sku}). "
                    f"Available: {product.quantity_in_stock}, requested: {item.quantity}"
                ),
            )

    order = Order(customer_id=order_data.customer_id, total_amount=0.0)
    db.add(order)
    db.flush()

    total_amount = 0.0
    for item in order_data.items:
        product = products[item.product_id]
        line_total = round(product.price * item.quantity, 2)
        total_amount += line_total

        order_item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price,
            line_total=line_total,
        )
        db.add(order_item)
        product.quantity_in_stock -= item.quantity

    order.total_amount = round(total_amount, 2)
    db.commit()
    db.refresh(order)
    return order


def restore_stock_on_cancel(db: Session, order: Order) -> None:
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.quantity_in_stock += item.quantity
