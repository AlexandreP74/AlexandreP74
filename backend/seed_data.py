"""
Seed script to populate the database with sample events
"""
from database import SessionLocal
from models import Event, EventCategory
from datetime import datetime, timedelta

def seed_events():
    db = SessionLocal()

    # Sample events
    events = [
        # Movies
        Event(
            title="The Matrix Reloaded",
            description="Follow Neo as he continues his journey in the Matrix",
            category=EventCategory.MOVIE,
            event_date=datetime.now() + timedelta(days=7),
            price=15.99,
            published_date=datetime.now() - timedelta(days=2),
            venue="Cinema Grand Hall 1",
            available_tickets=200,
            max_tickets_per_person=6
        ),
        Event(
            title="Inception",
            description="A thief who steals corporate secrets through dream-sharing technology",
            category=EventCategory.MOVIE,
            event_date=datetime.now() + timedelta(days=3),
            price=12.99,
            published_date=datetime.now() - timedelta(days=5),
            venue="Cinema Grand Hall 2",
            available_tickets=150,
            max_tickets_per_person=8
        ),
        Event(
            title="Interstellar",
            description="A team of explorers travel through a wormhole in space",
            category=EventCategory.MOVIE,
            event_date=datetime.now() + timedelta(days=14),
            price=14.99,
            published_date=datetime.now() - timedelta(days=1),
            venue="Cinema IMAX",
            available_tickets=300,
            max_tickets_per_person=6
        ),

        # Sports
        Event(
            title="NBA Finals Game 7",
            description="The ultimate showdown for the championship",
            category=EventCategory.SPORTS,
            event_date=datetime.now() + timedelta(days=10),
            price=250.00,
            published_date=datetime.now() - timedelta(days=7),
            venue="Madison Square Garden",
            available_tickets=500,
            max_tickets_per_person=4
        ),
        Event(
            title="Premier League: Manchester vs Liverpool",
            description="Classic rivalry match of the season",
            category=EventCategory.SPORTS,
            event_date=datetime.now() + timedelta(days=5),
            price=85.00,
            published_date=datetime.now() - timedelta(days=10),
            venue="Old Trafford Stadium",
            available_tickets=1000,
            max_tickets_per_person=6
        ),
        Event(
            title="Tennis Grand Slam Final",
            description="Witness history in the making",
            category=EventCategory.SPORTS,
            event_date=datetime.now() + timedelta(days=20),
            price=150.00,
            published_date=datetime.now() - timedelta(days=3),
            venue="Center Court",
            available_tickets=300,
            max_tickets_per_person=4
        ),

        # Theatre
        Event(
            title="Hamilton",
            description="The revolutionary story of America's founding father",
            category=EventCategory.THEATRE,
            event_date=datetime.now() + timedelta(days=8),
            price=120.00,
            published_date=datetime.now() - timedelta(days=15),
            venue="Broadway Theatre",
            available_tickets=400,
            max_tickets_per_person=8
        ),
        Event(
            title="The Phantom of the Opera",
            description="A timeless tale of romance and mystery",
            category=EventCategory.THEATRE,
            event_date=datetime.now() + timedelta(days=12),
            price=95.00,
            published_date=datetime.now() - timedelta(days=8),
            venue="Royal Opera House",
            available_tickets=350,
            max_tickets_per_person=6
        ),
        Event(
            title="Les Misérables",
            description="Epic tale of love, sacrifice and redemption",
            category=EventCategory.THEATRE,
            event_date=datetime.now() + timedelta(days=18),
            price=110.00,
            published_date=datetime.now() - timedelta(days=4),
            venue="Queen's Theatre",
            available_tickets=450,
            max_tickets_per_person=10
        ),

        # Concerts
        Event(
            title="Taylor Swift - The Eras Tour",
            description="Journey through all the eras of Taylor Swift's music",
            category=EventCategory.CONCERT,
            event_date=datetime.now() + timedelta(days=15),
            price=199.00,
            published_date=datetime.now() - timedelta(days=20),
            venue="MetLife Stadium",
            available_tickets=2000,
            max_tickets_per_person=4
        ),
        Event(
            title="Coldplay - Music of the Spheres",
            description="An extraordinary concert experience",
            category=EventCategory.CONCERT,
            event_date=datetime.now() + timedelta(days=25),
            price=175.00,
            published_date=datetime.now() - timedelta(days=12),
            venue="Wembley Stadium",
            available_tickets=1500,
            max_tickets_per_person=6
        ),
        Event(
            title="Jazz Night with Quincy Jones",
            description="An intimate evening of classic jazz",
            category=EventCategory.CONCERT,
            event_date=datetime.now() + timedelta(days=6),
            price=65.00,
            published_date=datetime.now() - timedelta(days=6),
            venue="Blue Note Jazz Club",
            available_tickets=200,
            max_tickets_per_person=8
        ),

        # Future unpublished event (should not appear in listings)
        Event(
            title="Upcoming Secret Concert",
            description="Details to be revealed soon",
            category=EventCategory.CONCERT,
            event_date=datetime.now() + timedelta(days=30),
            price=99.00,
            published_date=datetime.now() + timedelta(days=5),  # Published in future
            venue="TBA",
            available_tickets=500,
            max_tickets_per_person=4
        ),
    ]

    # Add all events to database
    for event in events:
        db.add(event)

    db.commit()
    print(f"✓ Successfully seeded {len(events)} events")
    db.close()


if __name__ == "__main__":
    print("Starting database seeding...")
    seed_events()
    print("Database seeding complete!")
