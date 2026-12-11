import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { COURSE_CATEGORIES, COURSE_THUMBNAILS } from '../../data/seedData';
import { calculateDiscountedPrice, formatCurrencyINR, validateCourseForm } from '../../utils/lmsCalculations';

export default function CourseFormModal({ isOpen, onClose, initialCourse, onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: COURSE_CATEGORIES[0],
    thumbnail: COURSE_THUMBNAILS[0].url,
    price: 5000,
    discount: 0,
    level: 'Intermediate',
    isPublished: true,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialCourse) {
        setForm({
          title: initialCourse.title || '',
          description: initialCourse.description || '',
          category: initialCourse.category || COURSE_CATEGORIES[0],
          thumbnail: initialCourse.thumbnail || COURSE_THUMBNAILS[0].url,
          price: initialCourse.price ?? 0,
          discount: initialCourse.discount ?? 0,
          level: initialCourse.level || 'Intermediate',
          isPublished: Boolean(initialCourse.isPublished),
        });
      } else {
        setForm({
          title: '',
          description: '',
          category: COURSE_CATEGORIES[0],
          thumbnail: COURSE_THUMBNAILS[0].url,
          price: 5000,
          discount: 10,
          level: 'Intermediate',
          isPublished: true,
        });
      }
      setErrors({});
    }
  }, [isOpen, initialCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateCourseForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(form);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const effectivePrice = calculateDiscountedPrice(form.price, form.discount);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialCourse ? 'Edit Course Details' : 'Create New Course'}
      subtitle="Define course metadata, pricing, and publication status."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="course-title" className="block text-sm font-medium text-slate-700">
            Course Title
          </label>
          <input
            id="course-title"
            type="text"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g., Enterprise Java & Microservices"
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="course-description" className="block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="course-description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Summarize syllabus outcomes, tools, and prerequisites..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="course-category" className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              id="course-category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>

          <div>
            <label htmlFor="course-level" className="block text-sm font-medium text-slate-700">
              Level
            </label>
            <select
              id="course-level"
              value={form.level}
              onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="Foundation">Foundation</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="course-thumbnail" className="block text-sm font-medium text-slate-700">
            Course Thumbnail Preset or URL
          </label>
          <select
            id="course-thumbnail"
            value={
              COURSE_THUMBNAILS.some((t) => t.url === form.thumbnail)
                ? form.thumbnail
                : 'CUSTOM'
            }
            onChange={(e) => {
              if (e.target.value !== 'CUSTOM') {
                setForm((f) => ({ ...f, thumbnail: e.target.value }));
              }
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          >
            {COURSE_THUMBNAILS.map((item) => (
              <option key={item.url} value={item.url}>
                {item.label}
              </option>
            ))}
            <option value="CUSTOM">Custom Image URL</option>
          </select>
          <input
            type="text"
            aria-label="Thumbnail URL"
            value={form.thumbnail}
            onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))}
            className="mt-2 w-full rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-mono text-slate-600 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="course-price" className="block text-sm font-medium text-slate-700">
              Price (INR)
            </label>
            <input
              id="course-price"
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
          </div>

          <div>
            <label htmlFor="course-discount" className="block text-sm font-medium text-slate-700">
              Discount (%)
            </label>
            <input
              id="course-discount"
              type="number"
              min="0"
              max="100"
              value={form.discount}
              onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {errors.discount && <p className="mt-1 text-xs text-red-600">{errors.discount}</p>}
          </div>

          <div className="flex flex-col justify-end pb-1">
            <span className="text-xs text-slate-500">Final Fee</span>
            <span className="text-base font-semibold text-indigo-700 tabular-nums">
              {formatCurrencyINR(effectivePrice)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <input
            id="course-published"
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <label htmlFor="course-published" className="text-sm text-slate-700">
            Publish immediately to student course catalog
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            {submitting ? 'Saving...' : initialCourse ? 'Save Course' : 'Create Course'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
