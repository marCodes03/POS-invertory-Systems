import React, { useState, useRef } from 'react';
import SvgIcon from './SvgIcon';

/**
 * Compresses an image file client-side to max dimensions and quality, returning a data URL.
 */
function compressImage(file, maxWidth = 600, maxHeight = 600, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            maxHeight = height;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Image decode failed'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function ImageDropzone({ value, onChange, onFileSelect, onFileRemove, label, className = '' }) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const notifyChange = (dataUrl) => {
    if (onChange) onChange(dataUrl);
    if (onFileSelect) onFileSelect(dataUrl);
  };

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      return;
    }

    setFileName(file.name);
    setProcessing(true);
    try {
      const compressedDataUrl = await compressImage(file);
      notifyChange(compressedDataUrl);
    } catch {
      // Fallback to uncompressed data URL
      const reader = new FileReader();
      reader.onload = (e) => {
        notifyChange(e.target.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setProcessing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    notifyChange(null);
    if (onFileRemove) onFileRemove();
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && <label className="block text-xs font-semibold text-stone-700">{label}</label>}

      {value ? (
        /* Image Preview Box */
        <div className="relative rounded-xl border border-stone-200 bg-stone-50 p-2 flex items-center gap-3">
          <img
            src={value}
            alt="Product Preview"
            className="w-16 h-16 rounded-lg object-cover bg-white border border-stone-200 flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-stone-800 truncate">
              {fileName || 'Product artwork loaded'}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">Ready for catalog &amp; POS display</p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            aria-label="Remove image"
          >
            <SvgIcon name="x" size={14} />
          </button>
        </div>
      ) : (
        /* Drag & Drop Zone */
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-brand-copper bg-brand-copper-light/30 ring-2 ring-brand-copper/20'
              : 'border-stone-300 hover:border-brand-copper/60 bg-stone-50/50 hover:bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-full bg-amber-50 text-brand-copper flex items-center justify-center border border-amber-100">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-800">
                {processing ? 'Optimizing image...' : (
                  <>Drag &amp; drop an image here, or <span className="text-brand-copper underline">browse</span></>
                )}
              </p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Supports PNG, JPG, WebP up to 5MB (auto-compressed)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageDropzone;
