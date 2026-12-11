import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { LmsDataProvider } from './context/LmsDataContext';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

// Faculty pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyCoursesPage from './pages/faculty/FacultyCoursesPage';
import FacultyCurriculumPage from './pages/faculty/FacultyCurriculumPage';
import FacultyStudentsPage from './pages/faculty/FacultyStudentsPage';
import FacultyAssignmentsPage from './pages/faculty/FacultyAssignmentsPage';
import FacultyQuizzesPage from './pages/faculty/FacultyQuizzesPage';
import FacultyReportsPage from './pages/faculty/FacultyReportsPage';
import FacultyProfilePage from './pages/faculty/FacultyProfilePage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentBrowseCoursesPage from './pages/student/StudentBrowseCoursesPage';
import StudentCourseDetailPage from './pages/student/StudentCourseDetailPage';
import StudentMyCoursesPage from './pages/student/StudentMyCoursesPage';
import StudentLearningPage from './pages/student/StudentLearningPage';
import StudentAssignmentsPage from './pages/student/StudentAssignmentsPage';
import StudentQuizzesPage from './pages/student/StudentQuizzesPage';
import StudentProgressPage from './pages/student/StudentProgressPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

function RoleShell({ children }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <LmsDataProvider>
            <Routes>
              {/* Public Auth Routes */}
              <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<RoleShell><AdminDashboard /></RoleShell>} />
                <Route path="/admin/users" element={<RoleShell><AdminUsersPage /></RoleShell>} />
                <Route path="/admin/courses" element={<RoleShell><AdminCoursesPage /></RoleShell>} />
                <Route path="/admin/profile" element={<RoleShell><AdminProfilePage /></RoleShell>} />
              </Route>

              {/* Faculty Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['FACULTY']} />}>
                <Route path="/faculty" element={<RoleShell><FacultyDashboard /></RoleShell>} />
                <Route path="/faculty/courses" element={<RoleShell><FacultyCoursesPage /></RoleShell>} />
                <Route path="/faculty/courses/:courseId" element={<RoleShell><FacultyCurriculumPage /></RoleShell>} />
                <Route path="/faculty/students" element={<RoleShell><FacultyStudentsPage /></RoleShell>} />
                <Route path="/faculty/assignments" element={<RoleShell><FacultyAssignmentsPage /></RoleShell>} />
                <Route path="/faculty/quizzes" element={<RoleShell><FacultyQuizzesPage /></RoleShell>} />
                <Route path="/faculty/reports" element={<RoleShell><FacultyReportsPage /></RoleShell>} />
                <Route path="/faculty/profile" element={<RoleShell><FacultyProfilePage /></RoleShell>} />
              </Route>

              {/* Student Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
                <Route path="/student" element={<RoleShell><StudentDashboard /></RoleShell>} />
                <Route path="/student/browse" element={<RoleShell><StudentBrowseCoursesPage /></RoleShell>} />
                <Route path="/student/course/:courseId" element={<RoleShell><StudentCourseDetailPage /></RoleShell>} />
                <Route path="/student/courses" element={<RoleShell><StudentMyCoursesPage /></RoleShell>} />
                <Route path="/student/learn/:courseId" element={<RoleShell><StudentLearningPage /></RoleShell>} />
                <Route path="/student/assignments" element={<RoleShell><StudentAssignmentsPage /></RoleShell>} />
                <Route path="/student/quizzes" element={<RoleShell><StudentQuizzesPage /></RoleShell>} />
                <Route path="/student/progress" element={<RoleShell><StudentProgressPage /></RoleShell>} />
                <Route path="/student/profile" element={<RoleShell><StudentProfilePage /></RoleShell>} />
              </Route>

              {/* Fallback */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </LmsDataProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
