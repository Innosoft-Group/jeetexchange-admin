import { useEffect, useRef, useState, useCallback } from 'react';
import { X } from 'lucide-react';

interface ImageLightboxProps {
  src: string;
  alt?: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt = '', onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const lastTouchDist = useRef<number | null>(null);
  const lastTouchPos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const MIN_SCALE = 0.5;
  const MAX_SCALE = 5;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Wheel zoom
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setScale((prev) => {
        const next = Math.min(Math.max(prev + delta, MIN_SCALE), MAX_SCALE);
        if (next <= 1) setPosition({ x: 0, y: 0 });
        return next;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Mouse drag
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (scale <= 1) return;
      setIsDragging(true);
      dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
      e.preventDefault();
    },
    [scale, position]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      setPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y,
      });
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  // Touch: pinch zoom + single finger pan
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        if (!t0 || !t1) return;
        const dx = t0.clientX - t1.clientX;
        const dy = t0.clientY - t1.clientY;
        lastTouchDist.current = Math.sqrt(dx * dx + dy * dy);
      } else if (e.touches.length === 1) {
        const t0 = e.touches[0];
        if (!t0) return;
        lastTouchPos.current = { x: t0.clientX, y: t0.clientY };
        if (scale > 1) setIsDragging(true);
        dragStart.current = {
          x: t0.clientX - position.x,
          y: t0.clientY - position.y,
        };
      }
    },
    [scale, position]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      if (e.touches.length === 2 && lastTouchDist.current !== null) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        if (!t0 || !t1) return;
        const dx = t0.clientX - t1.clientX;
        const dy = t0.clientY - t1.clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const delta = (dist - lastTouchDist.current) * 0.012;
        setScale((prev) => {
          const next = Math.min(Math.max(prev + delta, MIN_SCALE), MAX_SCALE);
          if (next <= 1) setPosition({ x: 0, y: 0 });
          return next;
        });
        lastTouchDist.current = dist;
      } else if (e.touches.length === 1 && scale > 1) {
        const t0 = e.touches[0];
        if (!t0) return;
        setPosition({
          x: t0.clientX - dragStart.current.x,
          y: t0.clientY - dragStart.current.y,
        });
      }
    },
    [scale]
  );

  const handleTouchEnd = useCallback(() => {
    lastTouchDist.current = null;
    setIsDragging(false);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-sm"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={(e) => {
        if (e.target === e.currentTarget && scale <= 1) onClose();
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          gap: 0,
          background: 'rgba(20,20,20,0.75)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 999,
          padding: '4px 4px 4px 14px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontFamily: 'monospace',
            fontWeight: 600,
            color: 'rgba(255,255,255,0.85)',
            letterSpacing: '0.03em',
            minWidth: 42,
            textAlign: 'center',
            userSelect: 'none',
          }}
        >
          {Math.round(scale * 100)}%
        </span>

        <div
          style={{
            width: 1,
            height: 18,
            background: 'rgba(255,255,255,0.18)',
            margin: '0 10px',
            flexShrink: 0,
          }}
        />

        <button
          onClick={onClose}
          title="Close (Esc)"
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            border: 'none',
            background: 'rgba(255,255,255,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#fff',
            flexShrink: 0,
            transition: 'background 0.18s, transform 0.12s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.88)';
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = 'scale(0.92)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onTouchStart={(e) => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.88)';
          }}
          onTouchEnd={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            onClose();
          }}
        >
          <X size={15} strokeWidth={2.6} />
        </button>
      </div>

      <div
        ref={containerRef}
        className="w-full h-full flex items-center justify-center overflow-hidden"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in',
          touchAction: 'none',
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="select-none rounded-md object-contain"
          style={{
            maxWidth: '95vw',
            maxHeight: '90vh',
            boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.12s ease',
            willChange: 'transform',
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
        />
      </div>

      <p
        style={{
          position: 'absolute',
          bottom: 14,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 'clamp(10px,2vw,12px)',
          color: 'rgba(255,255,255,0.28)',
          userSelect: 'none',
          pointerEvents: 'none',
          letterSpacing: '0.02em',
        }}
      >
        Scroll to zoom · Drag to pan · Esc to close
      </p>
    </div>
  );
}
