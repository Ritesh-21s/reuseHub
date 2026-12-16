import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, onSubmit, placeholder = 'Search books, electronics, calculators, college...' }) => {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form onSubmit={handleFormSubmit} className="relative flex w-full items-center">
      <Search className="pointer-events-none absolute left-4 h-4 w-4 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-24 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute right-20 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          title="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-2 rounded-xl bg-primary-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-700"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
