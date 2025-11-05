import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { BasketItem, BuyerInfo } from '../types';
import { createPaymentIntent, createPurchase } from '../api';
import { formatCurrency } from '../utils';

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || ''
);

interface CheckoutProps {
  basketItems: BasketItem[];
  onSuccess: () => void;
}

const CheckoutForm = ({ basketItems, onSuccess }: CheckoutProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [buyerInfo, setBuyerInfo] = useState<BuyerInfo>({
    name: '',
    email: '',
    phone: '',
  });

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (basketItems.length === 0) {
      navigate('/basket');
    }
  }, [basketItems, navigate]);

  const handleCreatePaymentIntent = async () => {
    if (!buyerInfo.name || !buyerInfo.email) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setError('');
      const basketIds = basketItems.map((item) => item.id);
      const response = await createPaymentIntent(basketIds, buyerInfo);
      setClientSecret(response.clientSecret);
      setTotalAmount(response.amount);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          'Failed to initialize payment. Please check your basket.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error('Card element not found');
      }

      const { error: stripeError, paymentIntent } =
        await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: buyerInfo.name,
              email: buyerInfo.email,
              phone: buyerInfo.phone,
            },
          },
        });

      if (stripeError) {
        setError(stripeError.message || 'Payment failed');
        setProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Create purchase records
        const basketIds = basketItems.map((item) => item.id);
        await createPurchase(basketIds, buyerInfo, paymentIntent.id);

        // Success!
        onSuccess();
        navigate('/');
        alert('Payment successful! Your tickets have been confirmed.');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.detail || err.message || 'Payment failed'
      );
    } finally {
      setProcessing(false);
    }
  };

  const total = basketItems.reduce((sum, item) => {
    if (item.event) {
      return sum + item.event.price * item.quantity;
    }
    return sum;
  }, 0);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
        <div className="space-y-3 mb-4">
          {basketItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between text-sm"
            >
              <span className="text-gray-700">
                {item.event?.title} x {item.quantity}
              </span>
              <span className="font-medium">
                {item.event && formatCurrency(item.event.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 flex justify-between items-center">
          <span className="text-lg font-semibold">Total</span>
          <span className="text-2xl font-bold text-indigo-600">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-6">Payment Information</h2>

        {!clientSecret ? (
          <div>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={buyerInfo.name}
                  onChange={(e) =>
                    setBuyerInfo({ ...buyerInfo, name: e.target.value })
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={buyerInfo.email}
                  onChange={(e) =>
                    setBuyerInfo({ ...buyerInfo, email: e.target.value })
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={buyerInfo.phone}
                  onChange={(e) =>
                    setBuyerInfo({ ...buyerInfo, phone: e.target.value })
                  }
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 px-4 py-2 border"
                />
              </div>
            </div>

            <button
              onClick={handleCreatePaymentIntent}
              className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 transition-colors font-medium"
            >
              Continue to Payment
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Details
              </label>
              <div className="border rounded-md p-3 bg-white">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                      invalid: {
                        color: '#9e2146',
                      },
                    },
                  }}
                />
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!stripe || processing}
              className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium text-lg"
            >
              {processing ? 'Processing...' : `Pay ${formatCurrency(totalAmount)}`}
            </button>

            <p className="mt-4 text-xs text-gray-500 text-center">
              Your payment is secured by Stripe. We never store your card details.
            </p>
          </form>
        )}

        {error && !clientSecret && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <button
          onClick={() => navigate('/basket')}
          className="w-full mt-4 bg-white border border-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-50 transition-colors"
        >
          Back to Basket
        </button>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <svg
            className="h-5 w-5 text-blue-400 mr-2"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-sm text-blue-700">
            For testing, use card number: <strong>4242 4242 4242 4242</strong>,
            any future expiry date, and any 3-digit CVC.
          </p>
        </div>
      </div>
    </div>
  );
};

const Checkout = (props: CheckoutProps) => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm {...props} />
    </Elements>
  );
};

export default Checkout;
