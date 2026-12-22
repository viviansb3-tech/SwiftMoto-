import React, { useState } from 'react';
import { ShieldCheck, Send } from 'lucide-react';
import { ProfileReview } from '../../types';
import { StarRatingBadge } from './StarRatingBadge';

interface SafetyReviewStreamProps {
  title: string;
  reviews?: ProfileReview[];
  canPost?: boolean;
  onPostReview?: (rating: number, comment: string) => void;
}

export const SafetyReviewStream: React.FC<SafetyReviewStreamProps> = ({
  title,
  reviews = [],
  canPost = false,
  onPostReview,
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !onPostReview) return;
    onPostReview(rating, comment.trim());
    setComment('');
  };

  return (
    <div className="bg-[#011d1c] border border-[#707777]/30 rounded-[10px] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] font-matter uppercase tracking-[0.12em] text-[#cbfffc]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{title}</span>
        </div>
        <span className="text-[10px] font-mono text-[#bbc7c6]">
          {reviews.length} safety review{reviews.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
        {reviews.length === 0 ? (
          <div className="text-xs font-matter text-[#bbc7c6]">
            No safety reviews yet. Completed rides appear here in real time.
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-2.5 rounded-[8px] bg-[#012624] border border-[#707777]/25 space-y-1 swift-fade-scale"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-matter font-medium text-[#ffffff]">
                    {rev.reviewerName}
                  </span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded-[4px] bg-[#003734] text-[#cbfffc]">
                    {rev.reviewerRole}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRatingBadge rating={rev.rating} showNumeric={false} />
                  <span className="text-[10px] font-mono text-[#bbc7c6]">{rev.timestamp}</span>
                </div>
              </div>
              <p className="text-xs font-matter text-[#bbc7c6] leading-snug">{rev.comment}</p>
            </div>
          ))
        )}
      </div>

      {canPost && onPostReview && (
        <form onSubmit={handleSubmit} className="pt-2 border-t border-[#707777]/20 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-[#edfffe]">Add Safety Review:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className={`px-2 py-0.5 rounded-[4px] text-[10px] font-mono border ${
                    rating >= s
                      ? 'bg-[#003734] border-[#cbfffc] text-[#fde9ff]'
                      : 'bg-[#012624] border-[#707777]/40 text-[#707777]'
                  }`}
                >
                  {s}★
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share safety feedback for the stream..."
              className="flex-1 px-3 py-2 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
            />
            <button type="submit" className="btn-kelp !py-2 !px-3 text-xs border border-[#00827c]">
              <Send className="w-3.5 h-3.5 text-[#cbfffc]" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
