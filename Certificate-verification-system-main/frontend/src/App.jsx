import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import { ShieldCheck, LogOut, LayoutDashboard, GraduationCap, UserPlus } from 'lucide-react';

import Home from './pages/Home';
import Login from './pages/Login';
import StudentLogin from './pages/StudentLogin';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CertificateView from './pages/CertificateView';
import MyCertificate from './pages/MyCertificate';

const ProtectedAdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const ProtectedStudentRoute = ({ children }) => {
  const { student, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!student) return <Navigate to="/student-login" replace />;
  return children;
};

const Navbar = () => {
  const { user, logout, student, logoutStudent } = useContext(AuthContext);

  return (
    <nav className="navbar">
      <div className="container">
        <a href="/" className="logo">
          <ShieldCheck size={26} style={{ color: '#818CF8' }} />
          CertVerify
        </a>
        <div className="nav-actions">
          {/* Student session */}
          {student && (
            <>
              <span className="nav-user">
                <GraduationCap size={13} style={{ display: 'inline', marginRight: '0.3rem' }} />
                {student.name}
              </span>
              <a href="/my-certificate" className="btn btn-glass btn-sm">My Certificate</a>
              <button onClick={() => { logoutStudent(); window.location.href = '/'; }} className="btn btn-ghost" title="Logout">
                <LogOut size={18} />
              </button>
            </>
          )}

          {/* Admin session */}
          {user && (
            <>
              <span className="nav-user">⚙️ {user.username}</span>
              <a href="/dashboard" className="btn btn-glass btn-sm">
                <LayoutDashboard size={15} /> Dashboard
              </a>
              <button onClick={logout} className="btn btn-ghost" title="Logout">
                <LogOut size={18} />
              </button>
            </>
          )}

          {/* Not logged in at all */}
          {!student && !user && (
            <>
              <a href="/register" className="btn btn-glass btn-sm">
                <UserPlus size={15} /> Register
              </a>
              <a href="/student-login" className="btn btn-glass btn-sm">
                <GraduationCap size={15} /> Student Login
              </a>
              <a href="/login" className="btn btn-primary btn-sm">Admin</a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/certificate/:id" element={<CertificateView />} />
          <Route path="/my-certificate" element={
            <ProtectedStudentRoute><MyCertificate /></ProtectedStudentRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedAdminRoute><Dashboard /></ProtectedAdminRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
