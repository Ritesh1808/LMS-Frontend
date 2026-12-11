import { useState } from 'react';
import { BookOpen, Star } from 'lucide-react';
import {
  calculateAverageRating,
  calculateDiscountedPrice,
  formatCurrencyINR,
} from '../../utils/lmsCalculations';

export default function CourseCard({
  course,
  educatorName,
  chapterCount = 0,
  lectureCount = 0,
  ratings = [],
  progressPercent = null,
  actionSlot,
  onSelect,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const { average, count } = calculateAverageRating(ratings);
  const finalPrice = calculateDiscountedPrice(course.price, course.discount);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-sm">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {course.thumbnail && !imgFailed ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50 p-4 text-center">
            <BookOpen className="h-8 w-8 text-indigo-600" aria-hidden="true" />
            <span className="mt-2 text-xs font-medium text-slate-600 line-clamp-2">
              {course.title}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-indigo-700">{course.category}</span>
          <span aria-hidden="true">·</span>
          <span>{course.level || 'CDAC Module'}</span>
          {!course.isPublished && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-amber-700">Draft</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold text-slate-900 leading-snug line-clamp-2">
          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(course)}
              className="text-left hover:text-indigo-700 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              {course.title}
            </button>
          ) : (
            course.title
          )}
        </h3>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">{course.description}</p>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-100 pt-3">
          <span className="truncate">{educatorName || 'CDAC Faculty'}</span>
          <span className="flex items-center gap-1 shrink-0 tabular-nums text-slate-700 font-medium">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            {count > 0 ? `${average} (${count})` : 'New'}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
          <span>
            {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'} · {lectureCount}{' '}
            {lectureCount === 1 ? 'lecture' : 'lectures'}
          </span>
          <span className="font-semibold text-slate-900">
            {formatCurrencyINR(finalPrice)}
            {course.discount > 0 && course.price > 0 && (
              <span className="ml-1.5 font-normal text-slate-400 line-through">
                {formatCurrencyINR(course.price)}
              </span>
            )}
          </span>
        </div>

        {progressPercent !== null && (
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1 tabular-nums">
              <span>Course Progress</span>
              <span className="font-semibold text-indigo-700">{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {actionSlot && <div className="mt-4 flex items-center gap-2">{actionSlot}</div>}
      </div>
    </article>
  );
}
