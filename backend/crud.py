from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from datetime import datetime, timedelta
import models
import schemas
from typing import Optional, List
import os


def get_basket_expiration_time():
    """Get basket expiration time from environment or default to 30 minutes"""
    minutes = int(os.getenv("BASKET_EXPIRATION_MINUTES", "30"))
    return datetime.utcnow() + timedelta(minutes=minutes)


# Event CRUD
def get_event(db: Session, event_id: int):
    return db.query(models.Event).filter(models.Event.id == event_id).first()


def get_events(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    filters: Optional[schemas.EventFilters] = None
):
    query = db.query(models.Event)

    # Only show published events
    query = query.filter(models.Event.published_date <= datetime.utcnow())

    if filters:
        if filters.category:
            query = query.filter(models.Event.category == filters.category)
        if filters.min_price is not None:
            query = query.filter(models.Event.price >= filters.min_price)
        if filters.max_price is not None:
            query = query.filter(models.Event.price <= filters.max_price)
        if filters.start_date:
            query = query.filter(models.Event.event_date >= filters.start_date)
        if filters.end_date:
            query = query.filter(models.Event.event_date <= filters.end_date)
        if filters.search:
            search_term = f"%{filters.search}%"
            query = query.filter(
                or_(
                    models.Event.title.ilike(search_term),
                    models.Event.description.ilike(search_term),
                    models.Event.venue.ilike(search_term)
                )
            )

    return query.order_by(models.Event.event_date).offset(skip).limit(limit).all()


def create_event(db: Session, event: schemas.EventCreate):
    db_event = models.Event(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


def update_event(db: Session, event_id: int, event: schemas.EventUpdate):
    db_event = get_event(db, event_id)
    if db_event:
        update_data = event.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_event, field, value)
        db_event.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_event)
    return db_event


# Buyer CRUD
def get_buyer(db: Session, buyer_id: int):
    return db.query(models.Buyer).filter(models.Buyer.id == buyer_id).first()


def get_buyer_by_email(db: Session, email: str):
    return db.query(models.Buyer).filter(models.Buyer.email == email).first()


def create_buyer(db: Session, buyer: schemas.BuyerCreate):
    db_buyer = models.Buyer(**buyer.model_dump())
    db.add(db_buyer)
    db.commit()
    db.refresh(db_buyer)
    return db_buyer


def get_or_create_buyer(db: Session, buyer: schemas.BuyerCreate):
    db_buyer = get_buyer_by_email(db, buyer.email)
    if not db_buyer:
        db_buyer = create_buyer(db, buyer)
    return db_buyer


# Basket CRUD
def get_basket(db: Session, basket_id: int):
    return db.query(models.Basket).filter(models.Basket.id == basket_id).first()


def get_active_baskets(db: Session, session_id: Optional[str] = None, buyer_id: Optional[int] = None):
    """Get active (non-expired) baskets for a session or buyer"""
    query = db.query(models.Basket).filter(
        and_(
            models.Basket.status == models.BasketStatus.PENDING,
            models.Basket.expires_at > datetime.utcnow()
        )
    )

    if session_id:
        query = query.filter(models.Basket.session_id == session_id)
    elif buyer_id:
        query = query.filter(models.Basket.buyer_id == buyer_id)

    return query.all()


def add_to_basket(db: Session, basket_data: schemas.BasketCreate, buyer_id: Optional[int] = None):
    """Add item to basket with expiration time"""
    event = get_event(db, basket_data.event_id)
    if not event:
        return None

    # Check if enough tickets available
    if event.available_tickets < basket_data.quantity:
        return None

    # Check max tickets per person
    if basket_data.quantity > event.max_tickets_per_person:
        return None

    db_basket = models.Basket(
        buyer_id=buyer_id,
        session_id=basket_data.session_id,
        event_id=basket_data.event_id,
        quantity=basket_data.quantity,
        expires_at=get_basket_expiration_time()
    )

    # Temporarily reserve tickets
    event.available_tickets -= basket_data.quantity

    db.add(db_basket)
    db.commit()
    db.refresh(db_basket)
    return db_basket


def remove_from_basket(db: Session, basket_id: int):
    """Remove item from basket and release tickets"""
    basket = get_basket(db, basket_id)
    if basket and basket.status == models.BasketStatus.PENDING:
        event = get_event(db, basket.event_id)
        if event:
            # Release tickets back
            event.available_tickets += basket.quantity

        basket.status = models.BasketStatus.EXPIRED
        db.commit()
        return True
    return False


def expire_old_baskets(db: Session):
    """Expire baskets that have passed their expiration time"""
    expired_baskets = db.query(models.Basket).filter(
        and_(
            models.Basket.status == models.BasketStatus.PENDING,
            models.Basket.expires_at <= datetime.utcnow()
        )
    ).all()

    for basket in expired_baskets:
        event = get_event(db, basket.event_id)
        if event:
            event.available_tickets += basket.quantity
        basket.status = models.BasketStatus.EXPIRED

    db.commit()
    return len(expired_baskets)


# Purchase CRUD
def create_purchase(
    db: Session,
    basket_ids: List[int],
    buyer: models.Buyer,
    stripe_payment_id: str
):
    """Create purchases from basket items and mark baskets as completed"""
    purchases = []
    total_price = 0

    for basket_id in basket_ids:
        basket = get_basket(db, basket_id)
        if not basket or basket.status != models.BasketStatus.PENDING:
            continue

        event = get_event(db, basket.event_id)
        if not event:
            continue

        purchase_price = event.price * basket.quantity
        total_price += purchase_price

        db_purchase = models.Purchase(
            event_id=basket.event_id,
            buyer_id=buyer.id,
            quantity=basket.quantity,
            total_price=purchase_price,
            stripe_payment_id=stripe_payment_id
        )

        basket.status = models.BasketStatus.COMPLETED
        basket.buyer_id = buyer.id

        db.add(db_purchase)
        purchases.append(db_purchase)

    db.commit()
    for purchase in purchases:
        db.refresh(purchase)

    return purchases


def get_buyer_purchases(db: Session, buyer_id: int):
    return db.query(models.Purchase).filter(models.Purchase.buyer_id == buyer_id).all()
