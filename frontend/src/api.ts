import axios from 'axios';
import { Event, EventFilters, BasketItem, BuyerInfo, Purchase } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Event APIs
export const getEvents = async (filters?: EventFilters): Promise<Event[]> => {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.category) params.append('category', filters.category);
    if (filters.min_price !== undefined) params.append('min_price', filters.min_price.toString());
    if (filters.max_price !== undefined) params.append('max_price', filters.max_price.toString());
    if (filters.start_date) params.append('start_date', filters.start_date);
    if (filters.end_date) params.append('end_date', filters.end_date);
    if (filters.search) params.append('search', filters.search);
  }
  const response = await api.get(`/events?${params.toString()}`);
  return response.data;
};

export const getEvent = async (eventId: number): Promise<Event> => {
  const response = await api.get(`/events/${eventId}`);
  return response.data;
};

// Basket APIs
export const getBasket = async (sessionId: string): Promise<BasketItem[]> => {
  const response = await api.get(`/basket?session_id=${sessionId}`);
  return response.data;
};

export const addToBasket = async (
  eventId: number,
  quantity: number,
  sessionId: string
): Promise<BasketItem> => {
  const response = await api.post('/basket', {
    event_id: eventId,
    quantity,
    session_id: sessionId,
  });
  return response.data;
};

export const removeFromBasket = async (basketId: number): Promise<void> => {
  await api.delete(`/basket/${basketId}`);
};

// Payment APIs
export const createPaymentIntent = async (
  basketIds: number[],
  buyerInfo: BuyerInfo
): Promise<{ clientSecret: string; amount: number }> => {
  const response = await api.post('/create-payment-intent', {
    basket_ids: basketIds,
    buyer_info: buyerInfo,
  });
  return response.data;
};

export const createPurchase = async (
  basketIds: number[],
  buyerInfo: BuyerInfo,
  stripePaymentId: string
): Promise<Purchase[]> => {
  const response = await api.post('/purchases', {
    basket_ids: basketIds,
    buyer_info: buyerInfo,
    stripe_payment_id: stripePaymentId,
  });
  return response.data;
};

// Buyer APIs
export const createBuyer = async (buyerInfo: BuyerInfo) => {
  const response = await api.post('/buyers', buyerInfo);
  return response.data;
};
