import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import EventList from './components/EventList';
import EventDetail from './components/EventDetail';
import Basket from './components/Basket';
import Checkout from './components/Checkout';
import { BasketItem } from './types';
import { getBasket } from './api';
import { getSessionId } from './utils';

function App() {
  const [basketItems, setBasketItems] = useState<BasketItem[]>([]);
  const [basketCount, setBasketCount] = useState(0);

  const loadBasket = async () => {
    try {
      const sessionId = getSessionId();
      const items = await getBasket(sessionId);
      setBasketItems(items);
      setBasketCount(items.reduce((sum, item) => sum + item.quantity, 0));
    } catch (error) {
      console.error('Error loading basket:', error);
    }
  };

  useEffect(() => {
    loadBasket();
    // Refresh basket every 30 seconds to check for expiration
    const interval = setInterval(loadBasket, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <Link to="/" className="text-2xl font-bold text-indigo-600">
                TicketHub
              </Link>
              <nav className="flex items-center space-x-6">
                <Link to="/" className="text-gray-700 hover:text-indigo-600">
                  Events
                </Link>
                <Link
                  to="/basket"
                  className="relative text-gray-700 hover:text-indigo-600 flex items-center"
                >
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
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  {basketCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                      {basketCount}
                    </span>
                  )}
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<EventList />} />
            <Route
              path="/event/:id"
              element={<EventDetail onAddToBasket={loadBasket} />}
            />
            <Route
              path="/basket"
              element={
                <Basket
                  items={basketItems}
                  onUpdate={loadBasket}
                />
              }
            />
            <Route
              path="/checkout"
              element={
                <Checkout
                  basketItems={basketItems}
                  onSuccess={loadBasket}
                />
              }
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <p className="text-center text-gray-500 text-sm">
              © 2024 TicketHub. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
