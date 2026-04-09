import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, Lock } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await login(username, password);
    if (res.success) navigate('/dashboard');
    else setError(res.message);
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 68px)',
      position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem',
      overflow: 'hidden'
    }}>
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          filter: 'brightness(1.4) contrast(1.05)',
          transform: 'translateZ(0)',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        }}
      >
        <source src="/hero-video.mp4" type="video/mp4" />
      </video>

      {/* Dark overlay — no backdrop-filter to avoid repaint jank */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(160deg, rgba(10,15,30,0.55) 0%, rgba(15,23,41,0.62) 50%, rgba(13,26,58,0.58) 100%)',
        zIndex: 1
      }} />

      {/* Glow orbs on top of overlay */}
      <div style={{ position: 'absolute', top: '20%', left: '20%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(99,102,241,0.1)', filter: 'blur(70px)', pointerEvents: 'none', zIndex: 1 }} />
      <div style={{ position: 'absolute', bottom: '15%', right: '15%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(245,158,11,0.08)', filter: 'blur(70px)', pointerEvents: 'none', zIndex: 1 }} />


      <div className="animate-fade-up" style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>
        {/* Top badge */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 12px 32px rgba(99,102,241,0.5)' }}>
            <ShieldCheck size={34} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-white)' }}>Admin Portal</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Sign in to manage certificates</p>
        </div>

        {/* Card */}
        <div className="glass-card" style={{ padding: '2.5rem', boxShadow: '0 24px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.08)', borderRadius: 24 }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <input id="username" type="text" className="form-input form-input-dark" value={username} onChange={e => setUsername(e.target.value)} required placeholder="admin" style={{ borderRadius: 12 }} />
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

        <p style={{ textAlign: 'center', color: 'var(--text-dimmed)', fontSize: '0.78rem', marginTop: '1.5rem' }}>
          🔒 Secured with JWT authentication
        </p>
      </div>
    </div>
  );
};

export default Login;
