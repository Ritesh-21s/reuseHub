import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Leaf,
  BookOpen,
  Cpu,
  FlaskConical,
  Calculator,
  Laptop,
  Wrench,
  ShieldCheck,
  Repeat,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import SearchBar from '../components/listings/SearchBar';
import ProductCard from '../components/listings/ProductCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const POPULAR_CATEGORIES = [
  { name: 'Books', icon: BookOpen },
  { name: 'Electronics', icon: Cpu },
  { name: 'Laboratory Equipment', icon: FlaskConical },
  { name: 'Calculators', icon: Calculator },
  { name: 'Computers and Accessories', icon: Laptop },
  { name: 'Tools and Components', icon: Wrench },
];

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [recentListings, setRecentListings] = useState([]);
  const [rentalListings, setRentalListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [recentRes, rentalRes] = await Promise.all([
          api.get('/listings?limit=4&sort=recent'),
          api.get('/listings?listingType=rent&limit=4&sort=recent'),
        ]);
        setRecentListings(recentRes.data.data.listings || []);
        setRentalListings(rentalRes.data.data.listings || []);
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearch = (query) => {
    navigate(`/explore?search=${encodeURIComponent(query)}`);
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section + 2. Search Bar + 3 & 4. Action Buttons */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-primary-50/40 px-6 py-14 text-center sm:px-12">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-primary-100 px-3.5 py-1 text-xs font-semibold text-primary-700">
            <Leaf className="h-3.5 w-3.5" />
            Give Resources a Second Life
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Smart Student Resource Sharing Marketplace
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
            Buy, rent, exchange, or borrow textbooks, calculators, lab gear, and project kits
            directly from verified students on campus.
          </p>

          <div className="mx-auto mt-8 max-w-xl">
            <SearchBar value={searchQuery} onChange={setSearchQuery} onSubmit={handleSearch} />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              Explore Resources
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/list-item"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              List Your Item
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Popular Categories</h2>
          <Link to="/explore" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {POPULAR_CATEGORIES.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              to={`/explore?category=${encodeURIComponent(name)}`}
              className="flex flex-col items-center rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Icon className="h-5 w-5" />
              </div>
              <span className="mt-3 text-xs font-semibold text-slate-800">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Recently Added Resources */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recently Added Resources</h2>
          <Link to="/explore" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
            Explore more
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : recentListings.length === 0 ? (
          <EmptyState
            title="No listings yet"
            description="Be the first student to list an academic resource on ReuseHub!"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentListings.map((item) => (
              <ProductCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* 7 & 8. Available Rental Resources */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Available for Rent</h2>
          <Link
            to="/explore?listingType=rent"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            View rentals
          </Link>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : rentalListings.length === 0 ? (
          <EmptyState
            title="No rental items yet"
            description="Check back soon or list your own equipment for rent."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rentalListings.map((item) => (
              <ProductCard key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      {/* 9. How ReuseHub Works */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900">How ReuseHub Works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'List Your Resource',
                desc: 'Upload photos, choose Sell, Rent, Exchange, or Lend, and set your campus pickup spot.',
              },
              {
                step: '02',
                title: 'Connect & Request',
                desc: 'Students browse, send rental/exchange/lend requests, and chat in real time.',
              },
              {
                step: '03',
                title: 'Meet on Campus',
                desc: 'Hand over the item safely on campus and rate each other after completion.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <span className="text-xs font-bold text-primary-600">STEP {item.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Why Choose ReuseHub */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-slate-900">Why Choose ReuseHub</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              title: 'Student-to-Student',
              desc: 'Built exclusively for campus communities with zero middlemen.',
            },
            {
              icon: Repeat,
              title: 'Flexible Sharing',
              desc: 'Sell, rent, exchange, or lend—whatever fits your semester needs.',
            },
            {
              icon: ShieldCheck,
              title: 'Safe & Transparent',
              desc: 'Real-time chat, clear pickup details, and peer ratings.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
