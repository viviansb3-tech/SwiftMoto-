import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingBadgeProps {
  rating?: number;
  maxStars?: number;
  showNumeric?: boolean;
  size?: 'sm' | 'md';
}

export const StarRatingBadge: React.FC<StarRatingBadgeProps> = ({
  rating = 5.0,
  maxStars = 5,
  showNumeric = true,
  size = 'sm',
}) => {
  const clamped = Math.max(0, Math.min(maxStars, rating));
  const filledCount = Math.round(clamped);
  const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3 h-3';

  return (
    <span
      className="inline-flex items-center gap-1.5"
      aria-label={`Rated ${clamped.toFixed(1)} out of ${maxStars} stars`}
    >
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: maxStars }).map((_, idx) => (
          <Star
            key={idx}
            className={`${iconClass} ${
              idx < filledCount
                ? 'text-[#fde9ff] fill-[#fde9ff]'
                : 'text-[#707777]'
            }`}
          />
        ))}
      </span>
      {showNumeric && (
        <span className="text-[11px] font-mono text-[#edfffe]">
          {clamped.toFixed(1)} / 5
        </span>
      )}
    </span>
  );
};
