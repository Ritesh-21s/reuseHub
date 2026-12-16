import { useRef, useState } from 'react';
import { UploadCloud, X, Star, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import ErrorMessage from '../common/ErrorMessage';

const MAX_IMAGES = 5;
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const ImageUploader = ({ images, onChange }) => {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError('');

    if (images.length + files.length > MAX_IMAGES) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPEG, PNG, and WebP images are allowed.');
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the 5MB size limit.`);
        return;
      }
    }

    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));

    setUploading(true);
    setProgress(0);

    try {
      const { data } = await api.post('/upload/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });

      const uploaded = data.data.images.map((img, idx) => ({
        ...img,
        isPrimary: images.length === 0 && idx === 0,
      }));

      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload images. Please try again.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = async (index) => {
    const target = images[index];
    const updated = images.filter((_, i) => i !== index);
    if (target.isPrimary && updated.length > 0) {
      updated[0].isPrimary = true;
    }
    onChange(updated);

    if (target.publicId) {
      try {
        await api.delete(`/upload/images/${encodeURIComponent(target.publicId)}`);
      } catch {
        // Non-blocking cleanup
      }
    }
  };

  const handleSetPrimary = (index) => {
    const updated = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Product Images ({images.length}/{MAX_IMAGES})
        </label>
        <span className="text-xs text-slate-400">JPEG, PNG, WebP • Max 5MB each</span>
      </div>

      <ErrorMessage message={error} />

      {images.length < MAX_IMAGES && (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center transition hover:border-primary-400 hover:bg-primary-50/30 ${
            uploading ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Uploading to Cloudinary... {progress}%
              </p>
              <div className="mt-2 h-1.5 w-48 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-primary-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <UploadCloud className="h-8 w-8 text-primary-600" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                Click to upload images
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Select up to {MAX_IMAGES - images.length} more image(s)
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {images.map((img, idx) => (
            <div
              key={img.publicId || idx}
              className={`group relative overflow-hidden rounded-xl border ${
                img.isPrimary ? 'border-primary-500 ring-2 ring-primary-200' : 'border-slate-200'
              }`}
            >
              <img
                src={img.url}
                alt={`Upload ${idx + 1}`}
                className="h-28 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/70 p-1 text-white transition hover:bg-red-600"
                title="Remove image"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSetPrimary(idx)}
                className={`absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                  img.isPrimary
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/90 text-slate-700 hover:bg-white'
                }`}
              >
                <Star className={`h-3 w-3 ${img.isPrimary ? 'fill-white' : ''}`} />
                {img.isPrimary ? 'Primary' : 'Set Primary'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
