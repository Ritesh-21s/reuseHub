import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, text = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        <p className="text-sm font-medium text-slate-500">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 py-6">
      <Loader2 className="h-5 w-5 animate-spin text-primary-600" />
      <span className="text-sm text-slate-500">{text}</span>
    </div>
  );
};

export default LoadingSpinner;
