import React, { useState } from 'react';
import { Star, MessageSquare, Image, Send, CheckCircle2 } from 'lucide-react';
import { Review, BusinessListing } from '../../types';

interface ReviewsViewProps {
  reviews: Review[];
  businesses: BusinessListing[];
  onAddReview: (r: Omit<Review, 'id' | 'createdAt'>) => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({
  reviews,
  businesses,
  onAddReview,
}) => {
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    onAddReview({
      businessId: selectedBizId,
      touristUid: 'tourist-demo-123',
      touristName: 'Teedzani M.',
      rating,
      comment,
    });

    setComment('');
    alert('⭐ Ke a leboga! Your review has been submitted.');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Tourist Experiences
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Reviews & Ratings</h2>
        <p className="text-xs text-stone-400 mt-1">
          Share your authentic travel feedback and safari photos to help fellow explorers.
        </p>
      </div>

      {/* Submit New Review Form */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xl space-y-4">
        <h3 className="font-bold text-stone-900 text-base">Write a Safari Review</h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Select Business
              </label>
              <select
                value={selectedBizId}
                onChange={(e) => setSelectedBizId(e.target.value)}
                className="w-full py-2.5 px-3 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:border-amber-500"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.businessName} ({b.location.townVillage})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Rating
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating ? 'fill-amber-400' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Your Review / Safari Story
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Describe your lodge stay, Mokoro guide, or animal sightings..."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          <button
            type="submit"
            className="py-2.5 px-5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-4 h-4" /> Submit Review
          </button>
        </form>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="font-bold text-stone-900 text-lg">Community Feed</h3>

        {reviews.map((rev) => {
          const matchedBiz = businesses.find((b) => b.id === rev.businessId);
          return (
            <div key={rev.id} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-600 text-stone-950 font-bold flex items-center justify-center text-xs">
                    {rev.touristName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-900 text-xs">{rev.touristName}</h4>
                    <p className="text-[10px] text-stone-400">
                      Reviewed: {matchedBiz?.businessName || 'Safari Lodge'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{rev.rating}.0</span>
                </div>
              </div>

              <p className="text-xs text-stone-700 leading-relaxed pt-1">{rev.comment}</p>

              {rev.ownerReply && (
                <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1 mt-2">
                  <p className="font-bold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" /> Operator Reply:
                  </p>
                  <p className="italic">{rev.ownerReply}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
