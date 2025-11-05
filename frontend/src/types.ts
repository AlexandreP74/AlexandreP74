export enum EventCategory {
  MOVIE = 'movie',
  SPORTS = 'sports',
  THEATRE = 'theatre',
  CONCERT = 'concert',
}

export interface Event {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  event_date: string;
  price: number;
  published_date: string;
  venue: string;
  available_tickets: number;
  max_tickets_per_person: number;
  created_at: string;
  updated_at: string;
}

export interface Buyer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export enum BasketStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  EXPIRED = 'expired',
}

export interface BasketItem {
  id: number;
  buyer_id?: number;
  session_id?: string;
  event_id: number;
  quantity: number;
  created_at: string;
  expires_at: string;
  status: BasketStatus;
  event?: Event;
}

export interface Purchase {
  id: number;
  event_id: number;
  buyer_id: number;
  quantity: number;
  purchase_date: string;
  total_price: number;
  stripe_payment_id: string;
  created_at: string;
  updated_at: string;
  event?: Event;
  buyer?: Buyer;
}

export interface EventFilters {
  category?: EventCategory;
  min_price?: number;
  max_price?: number;
  start_date?: string;
  end_date?: string;
  search?: string;
}

export interface BuyerInfo {
  name: string;
  email: string;
  phone?: string;
}
