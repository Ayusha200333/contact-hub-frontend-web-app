import { useState, useEffect, useCallback, useRef } from 'react';
import { Images, RefreshCw, WifiOff, X, ChevronLeft, ChevronRight, Download, ZoomIn, Users, Upload, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFiles, uploadFile } from '../api/fileApi';
import type { FileMetaData } from '../types/contact';
import { useToast } from '../components/ui/Toast';

type LoadState = 'idle' | 'loading' | 'success' | 'error';

// Format bytes to human-readable string
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function GalleryPage() {
  const [files, setFiles] = useState<FileMetaData[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const loadFiles = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');
    try {
      const data = await getFiles();
      setFiles(data);
      setLoadState('success');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load gallery.');
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  // Keyboard nav for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex(i => (i === null ? null : (i + 1) % files.length));
      if (e.key === 'ArrowLeft') setLightboxIndex(i => (i === null ? null : (i - 1 + files.length) % files.length));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxIndex, files.length]);

  const current = lightboxIndex !== null ? files[lightboxIndex] : null;

  // ─── Handle Upload ─────────────────────────────────────────────────────────
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image must be smaller than 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const newFile = await uploadFile(file);
      setFiles(prev => [newFile, ...prev]);
      showToast('success', 'Image uploaded to gallery!');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [showToast]);

  return (
    <div className="min-h-dvh flex flex-col" style={{ background: 'var(--surface-bg)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 px-4 sm:px-6 py-4"
        style={{
          background: 'rgba(15,15,19,0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                boxShadow: '0 4px 20px rgba(124,58,237,0.4)',
              }}
              aria-hidden="true"
            >
              <Images size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none" style={{ color: 'var(--text-primary)' }}>
                Gallery
              </h1>
              {loadState === 'success' && files.length > 0 && (
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {files.length} {files.length === 1 ? 'image' : 'images'}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="
                flex items-center gap-2 px-3 py-2.5 rounded-xl
                font-semibold text-sm
                transition-all duration-200 cursor-pointer
                hover:opacity-90 hover:scale-105 active:scale-95
              "
              style={{
                background: 'var(--surface-raised)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-medium)',
              }}
            >
              <Users size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Contacts</span>
            </Link>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              aria-label="Upload image"
              className="
                flex items-center gap-2 px-3 py-2.5 rounded-xl
                font-semibold text-sm text-white
                transition-all duration-200 cursor-pointer
                hover:opacity-90 hover:scale-105 active:scale-95
                disabled:opacity-60 disabled:scale-100 disabled:cursor-not-allowed
              "
              style={{
                background: 'linear-gradient(135deg, var(--brand-600), var(--brand-500))',
                boxShadow: isUploading ? 'none' : 'var(--shadow-brand)',
              }}
            >
              {isUploading ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <Upload size={16} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Upload</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
              tabIndex={-1}
            />

            <button
              onClick={loadFiles}
              disabled={loadState === 'loading'}
              id="gallery-refresh-btn"
              aria-label="Refresh gallery"
              className="
                w-9 h-9 rounded-xl flex items-center justify-center
                transition-all duration-200 cursor-pointer
                hover:scale-105 active:scale-95
                disabled:opacity-40 disabled:cursor-not-allowed
              "
              style={{
                background: 'var(--surface-raised)',
                border: '1px solid var(--border-medium)',
                color: 'var(--text-secondary)',
              }}
            >
              <RefreshCw size={16} className={loadState === 'loading' ? 'animate-spin' : ''} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 sm:px-6 py-6">
        <div className="max-w-5xl mx-auto">

          {/* Loading skeleton grid */}
          {loadState === 'loading' && (
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="skeleton break-inside-avoid rounded-2xl"
                  style={{ height: `${[180, 240, 200, 220, 160, 260, 190, 210][i % 8]}px` }}
                />
              ))}
            </div>
          )}

          {/* Error */}
          {loadState === 'error' && (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center fade-in">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                style={{ background: 'var(--error-bg)', border: '2px solid var(--error-border)' }}
              >
                <WifiOff size={32} style={{ color: 'var(--error-text)' }} />
              </div>
              <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                Unable to load gallery
              </h2>
              <p className="text-sm max-w-sm mb-6 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {errorMessage}
              </p>
              <button
                onClick={loadFiles}
                id="gallery-retry-btn"
                className="
                  flex items-center gap-2 px-5 py-2.5 rounded-xl
                  font-semibold text-sm transition-all duration-200 cursor-pointer
                  hover:scale-105 active:scale-95
                "
                style={{
                  background: 'var(--surface-raised)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-medium)',
                }}
              >
                <RefreshCw size={15} />
                Try again
              </button>
            </div>
          )}

          {/* Empty state */}
          {loadState === 'success' && files.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 px-6 text-center fade-in">
              <div
                className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6"
                style={{
                  background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(109,40,217,0.1))',
                  border: '2px dashed rgba(124,58,237,0.3)',
                }}
              >
                <Images size={36} style={{ color: '#7c3aed' }} />
              </div>
              <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                No images yet
              </h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Uploaded profile images will appear here.
              </p>
            </div>
          )}

          {/* Masonry grid */}
          {loadState === 'success' && files.length > 0 && (
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3 fade-in">
              {files.map((file, idx) => (
                <GalleryTile
                  key={file.id}
                  file={file}
                  index={idx}
                  onClick={() => setLightboxIndex(idx)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Lightbox */}
      {current !== null && lightboxIndex !== null && (
        <Lightbox
          file={current}
          index={lightboxIndex}
          total={files.length}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex((lightboxIndex - 1 + files.length) % files.length)}
          onNext={() => setLightboxIndex((lightboxIndex + 1) % files.length)}
        />
      )}
    </div>
  );
}

// ─── Gallery Tile ─────────────────────────────────────────────────────────────
function GalleryTile({ file, index, onClick }: { file: FileMetaData; index: number; onClick: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current?.complete) {
      setLoaded(true);
    }
  }, []);

  return (
    <div
      className="break-inside-avoid rounded-2xl overflow-hidden relative group cursor-pointer fade-in"
      style={{
        border: '1px solid var(--border-subtle)',
        animationDelay: `${Math.min(index * 40, 300)}ms`,
      }}
      onClick={onClick}
      role="button"
      aria-label={`View ${file.fileName}`}
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onClick(); }}
    >
      {/* Skeleton shown until image loads */}
      {!loaded && !errored && (
        <div className="skeleton w-full absolute inset-0 z-10" style={{ minHeight: 200 }} />
      )}

      {!errored ? (
        <img
          ref={imgRef}
          src={file.fileUrl}
          alt={file.fileName}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(true); setErrored(true); }}
          className={`w-full h-auto block transition-all duration-300 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ minHeight: 100 }}
        />
      ) : (
        <div
          className="w-full flex items-center justify-center"
          style={{ height: 200, background: 'var(--surface-raised)', color: 'var(--text-muted)' }}
        >
          <ZoomIn size={24} />
        </div>
      )}

      {/* Hover overlay */}
      <div
        className="
          absolute inset-0 flex flex-col justify-end p-3
          opacity-0 group-hover:opacity-100 transition-opacity duration-200
        "
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)' }}
      >
        <p className="text-xs font-medium truncate text-white leading-snug">
          {file.fileName}
        </p>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.55)' }}>
          {formatBytes(file.fileSize)}
        </p>
      </div>

      {/* Zoom icon badge */}
      <div
        className="
          absolute top-2 right-2 w-7 h-7 rounded-lg flex items-center justify-center
          opacity-0 group-hover:opacity-100 transition-all duration-200
          scale-75 group-hover:scale-100
        "
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      >
        <ZoomIn size={13} className="text-white" />
      </div>
    </div>
  );
}

// ─── Lightbox ─────────────────────────────────────────────────────────────────
interface LightboxProps {
  file: FileMetaData;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function Lightbox({ file, index, total, onClose, onPrev, onNext }: LightboxProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(12px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${file.fileName}`}
    >
      {/* Close */}
      <button
        onClick={onClose}
        id="lightbox-close-btn"
        aria-label="Close lightbox"
        className="
          absolute top-4 right-4 z-10 w-10 h-10 rounded-full
          flex items-center justify-center
          transition-all duration-200 cursor-pointer
          hover:scale-110 active:scale-95
        "
        style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)', color: 'white' }}
      >
        <X size={20} />
      </button>

      {/* Prev */}
      {total > 1 && (
        <button
          onClick={onPrev}
          id="lightbox-prev-btn"
          aria-label="Previous image"
          className="
            absolute left-4 z-10 w-11 h-11 rounded-full
            flex items-center justify-center
            transition-all duration-200 cursor-pointer
            hover:scale-110 active:scale-95
          "
          style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)', color: 'white' }}
        >
          <ChevronLeft size={22} />
        </button>
      )}

      {/* Next */}
      {total > 1 && (
        <button
          onClick={onNext}
          id="lightbox-next-btn"
          aria-label="Next image"
          className="
            absolute right-4 z-10 w-11 h-11 rounded-full
            flex items-center justify-center
            transition-all duration-200 cursor-pointer
            hover:scale-110 active:scale-95
          "
          style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)', color: 'white' }}
        >
          <ChevronRight size={22} />
        </button>
      )}

      {/* Image */}
      <div className="flex flex-col items-center gap-4 px-16 max-w-5xl w-full slide-up">
        <img
          src={file.fileUrl}
          alt={file.fileName}
          className="max-h-[75dvh] max-w-full rounded-2xl object-contain"
          style={{ boxShadow: '0 20px 80px rgba(0,0,0,0.8)' }}
        />

        {/* Meta bar */}
        <div
          className="flex items-center gap-4 px-5 py-3 rounded-2xl w-full justify-between"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{file.fileName}</p>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {file.contentType} · {formatBytes(file.fileSize)}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Counter */}
            <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {index + 1} / {total}
            </span>

            {/* Download */}
            <a
              href={file.fileUrl}
              download={file.fileName}
              target="_blank"
              rel="noreferrer"
              id={`lightbox-download-${file.id}`}
              aria-label="Download image"
              className="
                w-8 h-8 rounded-xl flex items-center justify-center
                transition-all duration-200 cursor-pointer
                hover:scale-110 active:scale-95
              "
              style={{ background: 'rgba(124,58,237,0.3)', color: '#c4b5fd' }}
            >
              <Download size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
