import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900">
                Reuse<span className="text-primary-600">Hub</span>
              </span>
              <p className="text-xs text-slate-500">Give Resources a Second Life.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-600">
            <Link to="/" className="hover:text-primary-600">
              Home
            </Link>
            <Link to="/explore" className="hover:text-primary-600">
              Explore
            </Link>
            <Link to="/list-item" className="hover:text-primary-600">
              List an Item
            </Link>
            <Link to="/register" className="hover:text-primary-600">
              Join ReuseHub
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200/70 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} ReuseHub. Built for students, by students.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
