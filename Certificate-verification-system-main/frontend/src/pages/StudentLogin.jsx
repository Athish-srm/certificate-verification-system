import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, Mail, Lock } from 'lucide-react';

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await loginStudent(email, password);
    if (res.success) navigate('/my-certificate');
    else setError(res.message);
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 68px)',
      position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', overflow: 'hidden'
    }}>
      {/* Background Video */}
      <video
        autoPlay muted loop playsInline preload="auto" disablePictureInPicture
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', zIndex: 0,
          filter: 'brightness(1.4) contrast(1.05)',
          transform: 'translateZ(0)',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        }}
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(10,15,30,0.55) 0%, rgba(15,23,41,0.62) 50%, rgba(13,26,58,0.58) 100%)', zIndex: 1 }} />
      <div style={{ position: 'absolute', top: '20%', right: '20%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(16,185,129,0.08)', filter: 'blur(70px)', zIndex: 1, pointerEvents: 'none' }} />

      <div className="animate-fade-up" style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, #6366F1, #4F46E5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 12px 32px rgba(99,102,241,0.5)' }}>
            <GraduationCap size={34} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-white)' }}>Student Login</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Access your internship certificate</p>
        </div>

        <div className="glass-card" style={{ padding: '2.5rem', borderRadius: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <input id="email" type="email" className="form-input form-input-dark" value={email} onChange={e => setEmail(e.target.value)} required placeholder="alice@example.com" style={{ borderRadius: 12 }} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" type="password" className="form-input form-input-dark" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" style={{ borderRadius: 12 }} />
            </div>
            {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}><span>✗</span> {error}</div>}
            <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ borderRadius: 12, marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Signing in…' : <><Lock size={17} /> Sign In</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '1.25rem' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#34D399', fontWeight: 600 }}>Create one here</Link>
        </p>
        <p style={{ textAlign: 'center', marginTop: '0.5rem' }}>
          <Link to="/login" style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>Admin Login →</Link>
        </p>
      </div>
    </div>
  );
};

export default StudentLogin;
