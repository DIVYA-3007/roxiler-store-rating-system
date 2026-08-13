import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({
  value = 0,
  onChange = null,
  readOnly = false,
  size = 'md',
  showValue = false
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-7 h-7'
  };

  const currentSize = starSizes[size] || starSizes.md;

  const handleClick = (rating) => {
    if (!readOnly && onChange) {
      onChange(rating);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => {
          const effectiveRating = hoverValue || value;
          const isFilled = star <= Math.round(effectiveRating);

          return (
            <button
              key={star}
              type="button"
              disabled={readOnly}
              onClick={() => handleClick(star)}
              onMouseEnter={() => !readOnly && setHoverValue(star)}
              onMouseLeave={() => !readOnly && setHoverValue(0)}
              className={`p-0.5 transition-transform ${
                !readOnly ? 'cursor-pointer hover:scale-110 focus:outline-none' : 'cursor-default'
              }`}
              title={`${star} Star${star > 1 ? 's' : ''}`}
            >
              <Star
                className={`${currentSize} ${
                  isFilled
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-slate-100 text-slate-300'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-slate-700">
          {value ? Number(value).toFixed(1) : 'No ratings'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
