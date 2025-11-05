# Ticket Listing Web Application

A full-stack web application for listing and purchasing tickets for movies, sports events, theatre shows, and concerts. Users can browse events by date and price, add tickets to their basket with a 30-minute timer, and complete purchases through Stripe payment integration.

## Features

- **Event Listings**: Browse events across multiple categories (Movies, Sports, Theatre, Concerts)
- **Advanced Filtering**: Filter events by category, price range, date range, and search keywords
- **Event Details**: View comprehensive information about each event including venue, date, price, and availability
- **Shopping Basket**:
  - Add events to basket with quantity selection
  - 30-minute expiration timer on basket items
  - Real-time countdown display
  - Automatic ticket reservation while in basket
- **Secure Checkout**: Stripe-powered payment processing
- **Responsive Design**: Mobile-friendly UI built with Tailwind CSS

## Technology Stack

### Backend
- **Python 3.11+**
- **FastAPI**: Modern, fast web framework for building APIs
- **PostgreSQL**: Robust relational database
- **SQLAlchemy**: SQL toolkit and ORM
- **Stripe**: Payment processing
- **Pydantic**: Data validation using Python type annotations

### Frontend
- **React 18**: JavaScript library for building user interfaces
- **TypeScript**: Typed superset of JavaScript
- **Vite**: Next-generation frontend tooling
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Declarative routing for React
- **Stripe.js**: Official Stripe library for frontend integration
- **Axios**: Promise-based HTTP client

## Database Schema

### Events Table
- `id`: Primary key
- `title`: Event name
- `description`: Event description
- `category`: Enum (movie, sports, theatre, concert)
- `event_date`: Date and time of the event
- `price`: Ticket price
- `published_date`: When the event becomes visible
- `venue`: Location of the event
- `available_tickets`: Current number of available tickets
- `max_tickets_per_person`: Maximum tickets one person can purchase
- `created_at`, `updated_at`: Timestamps

### Buyers Table
- `id`: Primary key
- `name`: Buyer's full name
- `email`: Buyer's email (unique)
- `phone`: Contact number (optional)
- `created_at`, `updated_at`: Timestamps

### Baskets Table
- `id`: Primary key
- `buyer_id`: Foreign key to buyers (nullable for anonymous users)
- `session_id`: Session identifier for anonymous users
- `event_id`: Foreign key to events
- `quantity`: Number of tickets
- `created_at`: When item was added
- `expires_at`: When reservation expires (30 minutes from creation)
- `status`: Enum (pending, completed, expired)

### Purchases Table
- `id`: Primary key
- `event_id`: Foreign key to events
- `buyer_id`: Foreign key to buyers
- `quantity`: Number of tickets purchased
- `purchase_date`: When purchase was made
- `total_price`: Total amount paid
- `stripe_payment_id`: Stripe payment intent ID
- `created_at`, `updated_at`: Timestamps

## Project Structure

```
.
├── backend/
│   ├── main.py              # FastAPI application entry point
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── schemas.py           # Pydantic schemas for validation
│   ├── crud.py              # Database operations
│   ├── seed_data.py         # Sample data for testing
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variables template
│
└── frontend/
    ├── src/
    │   ├── components/      # React components
    │   │   ├── EventList.tsx
    │   │   ├── EventDetail.tsx
    │   │   ├── Basket.tsx
    │   │   └── Checkout.tsx
    │   ├── types.ts         # TypeScript type definitions
    │   ├── api.ts           # API service layer
    │   ├── utils.ts         # Utility functions
    │   ├── App.tsx          # Main app component
    │   ├── main.tsx         # Application entry point
    │   └── index.css        # Global styles with Tailwind
    ├── package.json         # Node dependencies
    ├── vite.config.ts       # Vite configuration
    ├── tsconfig.json        # TypeScript configuration
    ├── tailwind.config.js   # Tailwind configuration
    └── .env.example         # Environment variables template
```

## Setup Instructions

### Prerequisites
- Python 3.11 or higher
- Node.js 18 or higher
- PostgreSQL 12 or higher
- Stripe account (for payment processing)

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create a virtual environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up PostgreSQL database**:
   ```bash
   # Create database
   createdb ticket_db

   # Or using psql:
   psql -U postgres
   CREATE DATABASE ticket_db;
   \q
   ```

5. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/ticket_db
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   BASKET_EXPIRATION_MINUTES=30
   CORS_ORIGINS=http://localhost:3000,http://localhost:5173
   ```

6. **Run database migrations** (tables will be created automatically on first run):
   ```bash
   python main.py
   ```

7. **Seed the database with sample data**:
   ```bash
   python seed_data.py
   ```

8. **Start the backend server**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

   The API will be available at `http://localhost:8000`
   API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your configuration:
   ```
   VITE_API_URL=http://localhost:8000
   VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3000`

## Usage

### For Users

1. **Browse Events**: View all published events on the home page
2. **Filter Events**: Use filters to narrow down events by category, price, or date
3. **Search**: Search for events by title, description, or venue
4. **View Details**: Click on an event to see full details
5. **Add to Basket**: Select quantity and add tickets to your basket
6. **Review Basket**: View your basket with real-time expiration timer
7. **Checkout**: Enter your details and complete payment via Stripe
8. **Confirmation**: Receive confirmation after successful purchase

### For Testing

Use Stripe test card numbers:
- **Success**: 4242 4242 4242 4242
- Any future expiry date
- Any 3-digit CVC
- Any ZIP code

### API Endpoints

#### Events
- `GET /events` - List all published events (with optional filters)
- `GET /events/{id}` - Get specific event details
- `POST /events` - Create new event (admin)
- `PUT /events/{id}` - Update event (admin)

#### Basket
- `GET /basket` - Get basket items for session/buyer
- `POST /basket` - Add item to basket
- `DELETE /basket/{id}` - Remove item from basket

#### Payment & Purchases
- `POST /create-payment-intent` - Initialize Stripe payment
- `POST /purchases` - Create purchase after successful payment
- `GET /purchases/buyer/{id}` - Get buyer's purchase history

#### Buyers
- `POST /buyers` - Create or get buyer by email
- `GET /buyers/{id}` - Get buyer details

## Key Features Explained

### 30-Minute Basket Timer

When a user adds tickets to their basket:
1. The tickets are temporarily reserved (decremented from `available_tickets`)
2. An expiration timestamp is set (30 minutes from addition)
3. A real-time countdown timer displays on the basket page
4. If the timer expires:
   - Tickets are automatically released back to inventory
   - Basket item status changes to "expired"
   - User must re-add items to basket

### Event Publishing Logic

Events have a `published_date` field:
- Only events with `published_date <= current time` are shown to users
- This allows scheduling future event announcements
- Useful for coordinated marketing campaigns

### Payment Flow

1. User fills in buyer information
2. System creates Stripe Payment Intent with basket total
3. User enters card details (handled securely by Stripe)
4. Payment is processed
5. On success, Purchase records are created
6. Basket items marked as completed
7. Tickets permanently removed from inventory

## Development

### Running Tests
```bash
# Backend tests (if implemented)
cd backend
pytest

# Frontend tests (if implemented)
cd frontend
npm test
```

### Building for Production

#### Backend
```bash
# The FastAPI app can be deployed with:
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### Frontend
```bash
cd frontend
npm run build
# Build output will be in the 'dist' directory
```

## Environment Variables

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `STRIPE_SECRET_KEY`: Stripe secret API key
- `STRIPE_PUBLISHABLE_KEY`: Stripe publishable key (for reference)
- `BASKET_EXPIRATION_MINUTES`: Minutes until basket expires (default: 30)
- `CORS_ORIGINS`: Comma-separated list of allowed CORS origins

### Frontend (.env)
- `VITE_API_URL`: Backend API base URL
- `VITE_STRIPE_PUBLISHABLE_KEY`: Stripe publishable key

## Security Considerations

- All sensitive operations require proper authentication (to be implemented)
- Stripe handles sensitive payment information (PCI compliance)
- CORS is configured to restrict API access
- SQL injection prevented by SQLAlchemy ORM
- Input validation via Pydantic schemas
- XSS protection through React's built-in escaping

## Future Enhancements

- [ ] User authentication and account management
- [ ] Email confirmations for purchases
- [ ] QR code tickets
- [ ] Event organizer dashboard
- [ ] Reviews and ratings
- [ ] Seat selection for venues
- [ ] Mobile app
- [ ] Admin panel for event management
- [ ] Analytics dashboard
- [ ] Refund processing
- [ ] Waiting list for sold-out events

## Troubleshooting

### Backend Issues

**Database connection errors**:
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

**Stripe errors**:
- Verify API keys are correct
- Check Stripe dashboard for test mode

### Frontend Issues

**API connection errors**:
- Ensure backend is running on correct port
- Verify VITE_API_URL in .env
- Check browser console for CORS errors

**Stripe not loading**:
- Verify VITE_STRIPE_PUBLISHABLE_KEY is set
- Check browser console for errors

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on the GitHub repository.
