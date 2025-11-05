import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Event, EventCategory } from '../types';
import { getEvent, addToBasket } from '../api';
import { formatCurrency, formatDate, getSessionId } from '../utils';

interface EventDetailProps {
  onAddToBasket: () => void;
}

const EventDetail = ({ onAddToBasket }: EventDetailProps) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEvent = async () => {
      try {
        setLoading(true);
        const data = await getEvent(Number(id));
        setEvent(data);
      } catch (error) {
        console.error('Error loading event:', error);
        setError('Event not found');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadEvent();
    }
  }, [id]);

  const handleAddToBasket = async () => {
    if (!event) return;

    try {
      setAdding(true);
      setError('');
      const sessionId = getSessionId();
      await addToBasket(event.id, quantity, sessionId);
      onAddToBasket();
      navigate('/basket');
    } catch (error: any) {
      console.error('Error adding to basket:', error);
      setError(
        error.response?.data?.detail ||
          'Failed to add to basket. Please try again.'
      );
    } finally {
      setAdding(false);
    }
  };

  const getCategoryColor = (category: EventCategory) => {
    const colors = {
      [EventCategory.MOVIE]: 'bg-purple-100 text-purple-800',
      [EventCategory.SPORTS]: 'bg-green-100 text-green-800',
      [EventCategory.THEATRE]: 'bg-pink-100 text-pink-800',
      [EventCategory.CONCERT]: 'bg-blue-100 text-blue-800',
    };
    return colors[category];
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="mt-4 text-gray-600">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Event not found</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-indigo-600 hover:text-indigo-800"
        >
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/')}
        className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center"
      >
        <svg
          className="w-5 h-5 mr-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Events
      </button>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900 flex-1">
              {event.title}
            </h1>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                event.category
              )}`}
            >
              {event.category}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="flex items-start">
                <svg
                  className="w-6 h-6 text-gray-400 mr-3 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <div>
                  <p className="text-sm text-gray-500">Date & Time</p>
                  <p className="text-gray-900 font-medium">
                    {formatDate(event.event_date)}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <svg
                  className="w-6 h-6 text-gray-400 mr-3 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <div>
                  <p className="text-sm text-gray-500">Venue</p>
                  <p className="text-gray-900 font-medium">{event.venue}</p>
                </div>
              </div>

              <div className="flex items-start">
                <svg
                  className="w-6 h-6 text-gray-400 mr-3 mt-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                  />
                </svg>
                <div>
                  <p className="text-sm text-gray-500">Available Tickets</p>
                  <p className="text-gray-900 font-medium">
                    {event.available_tickets} remaining
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">Price per ticket</p>
                <p className="text-4xl font-bold text-indigo-600">
                  {formatCurrency(event.price)}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Max {event.max_tickets_per_person} tickets per person
                </p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-3">About this event</h2>
            <p className="text-gray-700 leading-relaxed">{event.description}</p>
          </div>

          <div className="border-t pt-8">
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  max={Math.min(
                    event.available_tickets,
                    event.max_tickets_per_person
                  )}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
                />
              </div>

              <div className="flex-1">
                <p className="text-sm text-gray-500 mb-2">Total</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(event.price * quantity)}
                </p>
              </div>

              <button
                onClick={handleAddToBasket}
                disabled={adding || event.available_tickets === 0}
                className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {adding ? 'Adding...' : 'Add to Basket'}
              </button>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
