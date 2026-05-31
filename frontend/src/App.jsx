import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Leave from './pages/Leave';
import HrLeave from './pages/HrLeave';
import Payroll from './pages/Payroll';
import HrPayroll from './pages/HrPayroll';
import Attendance from './pages/Attendance';
import HrAttendance from './pages/HrAttendance';
import Announcements from './pages/Announcements';
import Projects from './pages/Projects';
import Employees from './pages/Employees';
import Normalization from './pages/Normalization';
import RecordAttendance from './pages/RecordAttendance';
import RoleRoute from './components/RoleRoute';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="loading">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="loading" style={{ padding: '4rem', textAlign: 'center' }}>Loading portal…</p>;
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="leave" element={<Leave />} />
        <Route path="hr-leave" element={<RoleRoute roles={['admin', 'hr', 'manager']}><HrLeave /></RoleRoute>} />
        <Route path="payroll" element={<Payroll />} />
        <Route path="hr-payroll" element={<RoleRoute roles={['admin', 'hr', 'manager']}><HrPayroll /></RoleRoute>} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="hr-attendance" element={<RoleRoute roles={['admin', 'hr', 'manager']}><HrAttendance /></RoleRoute>} />
        <Route path="record-attendance" element={<RecordAttendance />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="projects" element={<Projects />} />
        <Route path="employees" element={<RoleRoute roles={['admin', 'hr', 'manager']}><Employees /></RoleRoute>} />
        <Route path="normalization" element={<RoleRoute roles={['admin']}><Normalization /></RoleRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
