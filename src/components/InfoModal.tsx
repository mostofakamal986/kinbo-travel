import { useEffect } from 'react';
import { X } from 'lucide-react';
import { KinboLogo } from './KinboLogo';

export interface InfoModalContent {
  eyebrow: string;
  title: string;
  description: string;
  note?: string;
}

interface InfoModalProps {
  content: InfoModalContent | null;
  onClose: () => void;
}

export function InfoModal({ content, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!content) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [content, onClose]);

  if (!content) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1911]/35 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-[30px] bg-white p-6 sm:p-8 shadow-[0_30px_70px_-24px_rgba(12,25,17,0.35)] animate-modal-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ECEBE0] text-[#0C1911] hover:bg-[#DFECDF] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-5">
          <KinboLogo size="sm" />
        </div>

        <span className="inline-flex items-center rounded-full bg-[#FCF6B1] px-3 py-1 text-xs font-semibold text-[#0C1911]">
          {content.eyebrow}
        </span>

        <h3
          id="info-modal-title"
          className="mt-3 font-display font-extrabold text-2xl text-[#0C1911] tracking-tight"
        >
          {content.title}
        </h3>

        <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5A50]">
          {content.description}
        </p>

        {content.note && (
          <div className="mt-5 rounded-[20px] bg-[#DFECDF]/80 px-4 py-3 text-xs font-medium text-[#0C1911] leading-relaxed">
            {content.note}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-[#0C1911] hover:bg-[#1a2f22] text-white text-sm font-semibold py-3 px-6 transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
