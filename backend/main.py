from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional, List
import stripe
import os
from dotenv import load_dotenv

import models
import schemas
import crud
from database import engine, get_db

load_dotenv()

# Create database tables
models.Base.metadata.create_all(bind=engine)

# Initialize FastAPI
app = FastAPI(title="Ticket Listing API", version="1.0.0")

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Stripe
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")


@app.get("/")
def read_root():
    return {"message": "Ticket Listing API", "version": "1.0.0"}


# Event Endpoints
@app.get("/events", response_model=List[schemas.Event])
def list_events(
    skip: int = 0,
    limit: int = 100,
    category: Optional[models.EventCategory] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all published events with optional filters"""
    from datetime import datetime

    filters = schemas.EventFilters(
        category=category,
        min_price=min_price,
        max_price=max_price,
        start_date=datetime.fromisoformat(start_date) if start_date else None,
        end_date=datetime.fromisoformat(end_date) if end_date else None,
        search=search
    )

    # Expire old baskets before listing events
    crud.expire_old_baskets(db)

    return crud.get_events(db, skip=skip, limit=limit, filters=filters)


@app.get("/events/{event_id}", response_model=schemas.Event)
def get_event(event_id: int, db: Session = Depends(get_db)):
    """Get a specific event by ID"""
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


@app.post("/events", response_model=schemas.Event)
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db)):
    """Create a new event (admin endpoint)"""
    return crud.create_event(db, event)


@app.put("/events/{event_id}", response_model=schemas.Event)
def update_event(event_id: int, event: schemas.EventUpdate, db: Session = Depends(get_db)):
    """Update an event (admin endpoint)"""
    updated_event = crud.update_event(db, event_id, event)
    if not updated_event:
        raise HTTPException(status_code=404, detail="Event not found")
    return updated_event


# Basket Endpoints
@app.get("/basket", response_model=List[schemas.Basket])
def get_basket(
    session_id: Optional[str] = Query(None),
    buyer_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """Get active basket items for a session or buyer"""
    # Expire old baskets first
    crud.expire_old_baskets(db)

    baskets = crud.get_active_baskets(db, session_id=session_id, buyer_id=buyer_id)
    return baskets


@app.post("/basket", response_model=schemas.Basket)
def add_to_basket(
    basket_data: schemas.BasketCreate,
    buyer_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Add an event to the basket"""
    basket = crud.add_to_basket(db, basket_data, buyer_id=buyer_id)
    if not basket:
        raise HTTPException(
            status_code=400,
            detail="Cannot add to basket. Event not found, not enough tickets, or exceeds max tickets per person"
        )
    return basket


@app.delete("/basket/{basket_id}")
def remove_from_basket(basket_id: int, db: Session = Depends(get_db)):
    """Remove an item from the basket"""
    success = crud.remove_from_basket(db, basket_id)
    if not success:
        raise HTTPException(status_code=404, detail="Basket item not found or already processed")
    return {"message": "Item removed from basket"}


# Payment and Purchase Endpoints
@app.post("/create-payment-intent")
def create_payment_intent(
    payment_data: schemas.PaymentIntentCreate,
    db: Session = Depends(get_db)
):
    """Create a Stripe payment intent for basket items"""
    # Expire old baskets
    crud.expire_old_baskets(db)

    # Calculate total amount
    total_amount = 0
    for basket_id in payment_data.basket_ids:
        basket = crud.get_basket(db, basket_id)
        if not basket or basket.status != models.BasketStatus.PENDING:
            raise HTTPException(status_code=400, detail=f"Basket item {basket_id} is invalid or expired")

        event = crud.get_event(db, basket.event_id)
        if not event:
            raise HTTPException(status_code=404, detail=f"Event not found for basket {basket_id}")

        total_amount += event.price * basket.quantity

    # Create Stripe payment intent
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(total_amount * 100),  # Convert to cents
            currency="usd",
            metadata={
                "basket_ids": ",".join(map(str, payment_data.basket_ids)),
                "buyer_email": payment_data.buyer_info.email
            }
        )

        return {
            "clientSecret": intent.client_secret,
            "amount": total_amount
        }
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/purchases", response_model=List[schemas.Purchase])
def create_purchase(
    purchase_data: schemas.PurchaseCreate,
    db: Session = Depends(get_db)
):
    """Create purchases after successful payment"""
    # Verify payment with Stripe
    try:
        payment_intent = stripe.PaymentIntent.retrieve(purchase_data.stripe_payment_id)
        if payment_intent.status != "succeeded":
            raise HTTPException(status_code=400, detail="Payment not successful")
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Get or create buyer
    buyer = crud.get_or_create_buyer(db, purchase_data.buyer_info)

    # Create purchases
    purchases = crud.create_purchase(
        db,
        purchase_data.basket_ids,
        buyer,
        purchase_data.stripe_payment_id
    )

    if not purchases:
        raise HTTPException(status_code=400, detail="No valid basket items to purchase")

    return purchases


@app.get("/purchases/buyer/{buyer_id}", response_model=List[schemas.Purchase])
def get_buyer_purchases(buyer_id: int, db: Session = Depends(get_db)):
    """Get all purchases for a buyer"""
    return crud.get_buyer_purchases(db, buyer_id)


# Buyer Endpoints
@app.post("/buyers", response_model=schemas.Buyer)
def create_buyer(buyer: schemas.BuyerCreate, db: Session = Depends(get_db)):
    """Create or get a buyer"""
    return crud.get_or_create_buyer(db, buyer)


@app.get("/buyers/{buyer_id}", response_model=schemas.Buyer)
def get_buyer(buyer_id: int, db: Session = Depends(get_db)):
    """Get buyer by ID"""
    buyer = crud.get_buyer(db, buyer_id)
    if not buyer:
        raise HTTPException(status_code=404, detail="Buyer not found")
    return buyer


# Health check
@app.get("/health")
def health_check():
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
