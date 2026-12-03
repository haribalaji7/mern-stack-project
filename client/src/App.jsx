import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import JobExplorer from './pages/student/JobExplorer';
import JobDetail from './pages/student/JobDetail';
import MyApplications from './pages/student/MyApplications';
import Profile from './pages/student/Profile';
import AdminDashboard from './pages/admin/Dashboard';
import AdminJobList from './pages/admin/JobList';
import AdminApplicants from './pages/admin/Applicants';
import NotFound from './pages/NotFound';

const ProtectedRoute = ({ children }) => {
  const { loading, isAuthenticated } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const RoleDashboardRedirect = () => {
  const { isAdmin } = useAuth();
  return <Navigate to={isAdmin ? '/admin' : '/'} replace />;
};

const AdminRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        className="toaster-custom"
      />
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected app routes */}
        <Route
          element={
            <ProtectedRoute>
              <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            </ProtectedRoute>
          }
        >
          <Route index element={<JobExplorer />} />
          <Route path="dashboard" element={<RoleDashboardRedirect />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="profile" element={<Profile />} />
          <Route path="my-applications" element={<MyApplications />} />
          <Route path="admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="admin/analytics" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="admin/jobs" element={<AdminRoute><AdminJobList /></AdminRoute>} />
          <Route path="admin/jobs/:jobId/applicants" element={<AdminRoute><AdminApplicants /></AdminRoute>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

