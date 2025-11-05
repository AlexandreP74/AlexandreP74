import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BasketItem } from '../types';
import { removeFromBasket } from '../api';
import {
  formatCurrency,
  formatDate,
  calculateTimeRemaining,
  formatTimeRemaining,
} from '../utils';

interface BasketProps {
  items: BasketItem[];
  onUpdate: () => void;
}

const Basket = ({ items, onUpdate }: BasketProps) => {
  const navigate = useNavigate();
  const [removing, setRemoving] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<{ [key: number]: number }>(
    {}
  );

  useEffect(() => {
    // Update timers every second
    const interval = setInterval(() => {
      const newTimeRemaining: { [key: number]: number } = {};
      items.forEach((item) => {
        newTimeRemaining[item.id] = calculateTimeRemaining(item.expires_at);
      });
      setTimeRemaining(newTimeRemaining);

      // Reload basket if any items expired
      const hasExpired = Object.values(newTimeRemaining).some(
        (time) => time === 0
      );
      if (hasExpired) {
        onUpdate();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [items, onUpdate]);

  const handleRemove = async (basketId: number) => {
    try {
      setRemoving(basketId);
      await removeFromBasket(basketId);
      onUpdate();
    } catch (error) {
      console.error('Error removing from basket:', error);
    } finally {
      setRemoving(null);
    }
  };

  const totalAmount = items.reduce((sum, item) => {
    if (item.event) {
      return sum + item.event.price * item.quantity;
    }
    return sum;
  }, 0);

  const earliestExpiry = items.length > 0
    ? Math.min(...items.map((item) => timeRemaining[item.id] || 0))
    : 0;

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Basket</h1>
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <svg
            className="w-24 h-24 mx-auto text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Your basket is empty
          </h2>
          <p className="text-gray-600 mb-6">
            Add some events to your basket to get started!
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700"
          >
            Browse Events
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Basket</h1>

      {/* Timer Warning */}
      {earliestExpiry > 0 && earliestExpiry < 300000 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Your basket will expire soon! Complete your purchase within{' '}
                <strong>{formatTimeRemaining(earliestExpiry)}</strong> to secure
                your tickets.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Basket Items */}
        <div className="divide-y">
          {items.map((item) => (
            <div key={item.id} className="p-6">
              {item.event && (
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {item.event.title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {formatDate(item.event.event_date)}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      {item.event.venue}
                    </p>
                    <div className="flex items-center gap-4">
                      <p className="text-sm text-gray-700">
                        Quantity: <strong>{item.quantity}</strong>
                      </p>
                      <p className="text-sm text-gray-700">
                        Price: <strong>{formatCurrency(item.event.price)}</strong>
                      </p>
                      <p className="text-sm font-medium text-gray-900">
                        Subtotal:{' '}
                        <strong>
                          {formatCurrency(item.event.price * item.quantity)}
                        </strong>
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm">
                      <svg
                        className="w-4 h-4 mr-1 text-gray-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <span
                        className={
                          timeRemaining[item.id] < 300000
                            ? 'text-red-600 font-medium'
                            : 'text-gray-600'
                        }
                      >
                        Expires in {formatTimeRemaining(timeRemaining[item.id])}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id)}
                    disabled={removing === item.id}
                    className="ml-4 text-red-600 hover:text-red-800 disabled:text-gray-400"
                  >
                    {removing === item.id ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
                    ) : (
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Total and Checkout */}
        <div className="bg-gray-50 p-6 border-t">
          <div className="flex items-center justify-between mb-6">
            <span className="text-lg font-medium text-gray-900">Total</span>
            <span className="text-3xl font-bold text-indigo-600">
              {formatCurrency(totalAmount)}
            </span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 transition-colors font-medium text-lg"
          >
            Proceed to Checkout
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full mt-3 bg-white border border-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-50 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default Basket;
