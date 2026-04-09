import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Award } from 'lucide-react';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', certificateId: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { registerStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    setLoading(true);
    setError('');
    const res = await registerStudent(form.name, form.email, form.password, form.certificateId);
    if (res.success) navigate('/my-certificate');
    else setError(res.message);
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 68px)',
      background: 'linear-gradient(160deg, #0A0F1E 0%, #0F1729 45%, #0D1A3A 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1.5rem', position: 'relative', overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: '15%', right: '15%', width: 350, height: 350, borderRadius: '50%', background: 'rgba(99,102,241,0.08)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', left: '10%', width: 280, height: 280, borderRadius: '50%', background: 'rgba(245,158,11,0.07)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      <div className="animate-fade-up" style={{ width: '100%', maxWidth: '480px', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, #10B981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', boxShadow: '0 12px 32px rgba(16,185,129,0.4)' }}>
            <UserPlus size={34} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.4rem', color: 'var(--text-white)' }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Register to access your certificate</p>
        </div>

        <div className="glass-card" style={{ padding: '2.5rem', borderRadius: 24, boxShadow: '0 24px 60px rgba(0,0,0,0.4)' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="name">Full Name</label>
                <input id="name" name="name" type="text" className="form-input form-input-dark" placeholder="Alice Johnson" value={form.name} onChange={handleChange} required style={{ borderRadius: 12 }} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="email">Email Address</label>
                <input id="email" name="email" type="email" className="form-input form-input-dark" placeholder="alice@example.com" value={form.email} onChange={handleChange} required style={{ borderRadius: 12 }} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <input id="password" name="password" type="password" className="form-input form-input-dark" placeholder="••••••••" value={form.password} onChange={handleChange} required style={{ borderRadius: 12 }} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                <input id="confirmPassword" name="confirmPassword" type="password" className="form-input form-input-dark" placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} required style={{ borderRadius: 12 }} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label" htmlFor="certificateId">
                  Certificate ID <span style={{ opacity: 0.5, fontWeight: 400, textTransform: 'none' }}>(optional)</span>
                </label>
                <input id="certificateId" name="certificateId" type="text" className="form-input form-input-dark" placeholder="e.g. CERT-2023-001" value={form.certificateId} onChange={handleChange} style={{ borderRadius: 12 }} />
              </div>
            </div>

            {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}><span>✗</span> {error}</div>}

            <button type="submit" className="btn btn-full btn-lg" style={{ background: 'linear-gradient(135deg, #10B981, #059669)', color: 'white', borderRadius: 12, boxShadow: '0 8px 24px rgba(16,185,129,0.4)', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Creating Account…' : <><UserPlus size={18} /> Create Account</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '1.5rem' }}>
          Already have an account?{' '}
          <Link to="/student-login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
