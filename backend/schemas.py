from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional
from models import EventCategory, BasketStatus


# Event Schemas
class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: EventCategory
    event_date: datetime
    price: float = Field(gt=0)
    published_date: datetime
    venue: str
    available_tickets: int = Field(ge=0)
    max_tickets_per_person: int = Field(gt=0, default=10)


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[EventCategory] = None
    event_date: Optional[datetime] = None
    price: Optional[float] = Field(None, gt=0)
    published_date: Optional[datetime] = None
    venue: Optional[str] = None
    available_tickets: Optional[int] = Field(None, ge=0)
    max_tickets_per_person: Optional[int] = Field(None, gt=0)


class Event(EventBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Buyer Schemas
class BuyerBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None


class BuyerCreate(BuyerBase):
    pass


class Buyer(BuyerBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Basket Schemas
class BasketBase(BaseModel):
    event_id: int
    quantity: int = Field(gt=0)


class BasketCreate(BasketBase):
    session_id: Optional[str] = None


class Basket(BasketBase):
    id: int
    buyer_id: Optional[int] = None
    session_id: Optional[str] = None
    created_at: datetime
    expires_at: datetime
    status: BasketStatus
    event: Optional[Event] = None

    class Config:
        from_attributes = True


# Purchase Schemas
class PurchaseBase(BaseModel):
    event_id: int
    quantity: int = Field(gt=0)


class PurchaseCreate(BaseModel):
    basket_ids: list[int]
    buyer_info: BuyerCreate
    stripe_payment_id: str


class Purchase(PurchaseBase):
    id: int
    buyer_id: int
    purchase_date: datetime
    total_price: float
    stripe_payment_id: str
    created_at: datetime
    updated_at: datetime
    event: Optional[Event] = None
    buyer: Optional[Buyer] = None

    class Config:
        from_attributes = True


# Filter and Query Schemas
class EventFilters(BaseModel):
    category: Optional[EventCategory] = None
    min_price: Optional[float] = Field(None, ge=0)
    max_price: Optional[float] = Field(None, ge=0)
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    search: Optional[str] = None


# Stripe Payment Intent Schema
class PaymentIntentCreate(BaseModel):
    basket_ids: list[int]
    buyer_info: BuyerCreate
