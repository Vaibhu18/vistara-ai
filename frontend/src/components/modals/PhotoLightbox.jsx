import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  IoClose,
  IoChevronBack,
  IoChevronForward,
  IoExpandOutline,
} from "react-icons/io5";

export default function PhotoLightbox({ images = [], initialIndex = 0, open, onOpenChange, title = "Property Gallery" }) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [seen, setSeen] = useState({ open, initialIndex });
  if (seen.open !== open || seen.initialIndex !== initialIndex) {
    setSeen({ open, initialIndex });
    if (open) setCurrentIndex(initialIndex);
  }

  const count = images.length;
  const handlePrev = useCallback(() => setCurrentIndex((prev) => (prev > 0 ? prev - 1 : count - 1)), [count]);
  const handleNext = useCallback(() => setCurrentIndex((prev) => (prev < count - 1 ? prev + 1 : 0)), [count]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, handlePrev, handleNext, onOpenChange]);

  if (!count) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-[95vw] h-[90vh] p-0 border-0 bg-black/95 text-white flex flex-col overflow-hidden rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
          <div>
            <h4 className="text-sm font-semibold text-white tracking-wide">{title}</h4>
            <p className="text-xs text-white/60">
              Photo {currentIndex + 1} of {images.length}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            aria-label="Close photo gallery"
            className="rounded-full p-2 text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <IoClose className="size-6" />
          </button>
        </div>

        <div className="relative flex-1 flex items-center justify-center p-4 min-h-0 bg-black/60 select-none">
          <img
            src={images[currentIndex]}
            alt={`${title} - photo ${currentIndex + 1}`}
            className="max-h-full max-w-full object-contain rounded-lg shadow-2xl transition-opacity duration-200"
          />

          {images.length > 1 && (
            <button
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 -translate-y-1/2 size-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-transform active:scale-95 cursor-pointer"
            >
              <IoChevronBack className="size-6" />
            </button>
          )}

          {images.length > 1 && (
            <button
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 -translate-y-1/2 size-12 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-transform active:scale-95 cursor-pointer"
            >
              <IoChevronForward className="size-6" />
            </button>
          )}
        </div>

        {images.length > 1 && (
          <div className="p-3 border-t border-white/10 flex items-center gap-2 overflow-x-auto shrink-0 bg-black/80">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`relative h-16 w-24 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  idx === currentIndex
                    ? "border-accent ring-2 ring-accent/40 opacity-100 scale-105"
                    : "border-transparent opacity-50 hover:opacity-80"
                }`}
              >
                <img src={img} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
