import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import { getRoleHomePath } from '../../routes/ProtectedRoute';
import {
  calculateAverageRating,
  calculateDiscountedPrice,
  formatCurrencyINR,
} from '../../utils/lmsCalculations';
import { Lock, Mail, ArrowRight, BookOpen, Star } from 'lucide-react';

const PORTAL_HIGHLIGHTS = [
  {
    num: '01.',
    title: 'Dedicated Role Workspaces',
    detail: 'Tailored dashboards and permissions for Administrators, Faculty, and Students.',
  },
  {
    num: '02.',
    title: 'Structured Course Delivery',
    detail: 'Organize modules into chapters, video lectures, free previews, and tracked completions.',
  },
  {
    num: '03.',
    title: 'Assessments & Analytics',
    detail: 'Publish assignments, auto-grade quizzes, and monitor real-time cohort progress.',
  },
];

const WORKSPACES = [
  {
    num: '01',
    role: 'Administrator Portal',
    summary:
      'Manage portal user accounts, assign roles, control course publication access, and monitor platform-wide enrollment analytics.',
    items: [
      'User directory with role and status controls',
      'Course access governance and student rosters',
      'Enrollment distribution and activity logs',
    ],
  },
  {
    num: '02',
    role: 'Faculty Workspace',
    summary:
      'Author structured CDAC courses, build chapter and lecture sequences, review student submissions, and publish quizzes.',
    items: [
      'Course, chapter, and video lecture builder',
      'Assignment creation, marks, and written feedback',
      'Multi-question quizzes and cohort reports',
    ],
  },
  {
    num: '03',
    role: 'Student Learning Portal',
    summary:
      'Browse the course catalog, stream video lectures, submit coursework, attempt timed quizzes, and track completion milestones.',
    items: [
      'Catalog search, filtering, and instant enrollment',
      'Interactive lecture player with completion tracking',
      'Assignment uploads, quiz scoring, and course reviews',
    ],
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const { courses, chapters, lectures, ratings } = useLmsData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const featuredCourses = useMemo(
    () => courses.filter((c) => c.isPublished).slice(0, 3),
    [courses]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login({ email, password });
      showToast(`Signed in as ${signedInUser.name}`);
      navigate(getRoleHomePath(signedInUser.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const focusSignIn = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => emailInputRef.current?.focus(), 250);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3-zone header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            to="/login"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              V
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              VidyaConnect
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#curriculum"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Curriculum
            </a>
            <a
              href="#workspaces"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workspaces
            </a>
            <a
              href="#signin"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Portal Sign In
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <Link
              to="/register"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              Create Account
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero & Sign-In Section */}
        <section
          id="signin"
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between py-2">
              <div>
                <p className="text-xs font-semibold tracking-wide text-indigo-700">
                  CDAC Learning Management Portal
                </p>
                <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
                  Structured teaching, coursework, and progress tracking in one place.
                </h1>
                <p className="mt-4 max-w-xl text-base text-slate-600 leading-relaxed">
                  VidyaConnect unifies curriculum delivery, video lectures, assignments, quizzes, and academic analytics across CDAC cohorts.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-slate-200 pt-7">
                {PORTAL_HIGHLIGHTS.map((item) => (
                  <div key={item.num} className="space-y-1.5">
                    <p className="text-xs font-mono font-semibold text-indigo-600">
                      {item.num}
                    </p>
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-7 sm:p-8 shadow-xs flex flex-col justify-center">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Sign in to VidyaConnect
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your institutional credentials to access your dashboard.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      ref={emailInputRef}
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@cdac.in"
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative mt-1.5">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                >
                  <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600">
                New CDAC student?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Register student account
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Featured Curriculum Section */}
        <section
          id="curriculum"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Featured CDAC Courses
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Industry-aligned modules structured into chapters, video lectures, and hands-on assessments.
                </p>
              </div>
              <button
                type="button"
                onClick={focusSignIn}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
              >
                <span>Sign in to enroll</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {featuredCourses.map((course) => {
                const chCount = chapters.filter((ch) => ch.courseId === course.id).length;
                const lecCount = lectures.filter((l) => l.courseId === course.id).length;
                const cRatings = ratings.filter((r) => r.courseId === course.id);
                const { average, count } = calculateAverageRating(cRatings);
                const finalPrice = calculateDiscountedPrice(course.price, course.discount);

                return (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <BookOpen className="h-8 w-8 text-indigo-600" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-indigo-700">{course.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-slate-900 leading-snug">
                        {course.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">
                        {course.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                        <span>
                          {chCount} chapters · {lecCount} lectures
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {count > 0 ? `${average} (${count})` : 'New'}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCurrencyINR(finalPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={focusSignIn}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Access Course
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Role Workspaces Overview */}
        <section id="workspaces" className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Built for Every Academic Role
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Role-based routes ensure administrators, faculty educators, and learners work in focused environments.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {WORKSPACES.map((ws) => (
                <div
                  key={ws.num}
                  className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-mono font-semibold text-indigo-600">{ws.num}</p>
                    <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                      {ws.role}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{ws.summary}</p>
                  </div>
                  <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                    {ws.items.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <p>VidyaConnect · Centralized CDAC Learning Management System</p>
          <div className="flex items-center gap-5">
            <a href="#signin" className="hover:text-slate-900">
              Sign In
            </a>
            <Link to="/register" className="hover:text-slate-900">
              Student Registration
            </Link>
            <Link to="/forgot-password" className="hover:text-slate-900">
              Reset Password
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
