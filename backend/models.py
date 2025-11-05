from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Text
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from database import Base


class EventCategory(str, enum.Enum):
    MOVIE = "movie"
    SPORTS = "sports"
    THEATRE = "theatre"
    CONCERT = "concert"


class BasketStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    EXPIRED = "expired"


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    description = Column(Text)
    category = Column(Enum(EventCategory), nullable=False, index=True)
    event_date = Column(DateTime, nullable=False, index=True)
    price = Column(Float, nullable=False, index=True)
    published_date = Column(DateTime, nullable=False, index=True)
    venue = Column(String, nullable=False)
    available_tickets = Column(Integer, nullable=False)
    max_tickets_per_person = Column(Integer, nullable=False, default=10)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    baskets = relationship("Basket", back_populates="event")
    purchases = relationship("Purchase", back_populates="event")


class Buyer(Base):
    __tablename__ = "buyers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    phone = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    baskets = relationship("Basket", back_populates="buyer")
    purchases = relationship("Purchase", back_populates="buyer")


class Basket(Base):
    __tablename__ = "baskets"

    id = Column(Integer, primary_key=True, index=True)
    buyer_id = Column(Integer, ForeignKey("buyers.id"), nullable=True)
    session_id = Column(String, nullable=True, index=True)  # For anonymous users
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=False, index=True)
    status = Column(Enum(BasketStatus), default=BasketStatus.PENDING, index=True)

    # Relationships
    buyer = relationship("Buyer", back_populates="baskets")
    event = relationship("Event", back_populates="baskets")


class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    buyer_id = Column(Integer, ForeignKey("buyers.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    purchase_date = Column(DateTime, default=datetime.utcnow)
    total_price = Column(Float, nullable=False)
    stripe_payment_id = Column(String, unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    event = relationship("Event", back_populates="purchases")
    buyer = relationship("Buyer", back_populates="purchases")
