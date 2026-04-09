import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Zap, ShieldCheck, Award, Download } from 'lucide-react';
import axios from 'axios';

const FEATURES = [
  { icon: <ShieldCheck size={20} />, title: 'Instant Verification', desc: 'Verify any certificate in seconds using a unique ID.' },
  { icon: <Award size={20} />, title: 'Auto-Generated', desc: 'Premium certificates auto-populated with student data.' },
  { icon: <Download size={20} />, title: 'PDF Download', desc: 'Download print-ready certificates in high quality.' },
];

const Home = () => {
  const [certId, setCertId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!certId.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(`http://localhost:5000/api/certificates/${certId.trim()}`);
      if (data) navigate(`/certificate/${certId.trim()}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Certificate not found. Please check the ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: 'linear-gradient(160deg, #0A0F1E 0%, #0F1729 45%, #0D1A3A 75%, #0A0F1E 100%)', position: 'relative', overflow: 'hidden' }}>
      {/* Background glow orbs */}
      <div style={{ position: 'absolute', top: '10%', left: '15%', width: 400, height: 400, borderRadius: '50%', background: 'rgba(99,102,241,0.12)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: 350, height: 350, borderRadius: '50%', background: 'rgba(245,158,11,0.08)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      {/* Grid overlay */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '5rem 1.5rem 4rem' }}>
          <div className="animate-fade-up" style={{ marginBottom: '2rem' }}>
            <span className="feature-pill">
              <span className="feature-pill-dot" />
              Certificate Verification System
            </span>
          </div>

          <h1 className="animate-fade-up delay-1" style={{ fontFamily: 'var(--font-body)', fontWeight: 900, fontSize: 'clamp(2.2rem,5.5vw,4.2rem)', lineHeight: 1.1, marginBottom: '1.5rem' }}>
            Verify Your{' '}
            <span style={{
              background: 'linear-gradient(135deg, #818CF8 0%, #6366F1 40%, #A5B4FC 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
            }}>
              Internship
            </span>
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #FCD34D 0%, #F59E0B 50%, #E8C648 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
            }}>
              Certificate
            </span>
          </h1>

          <p className="animate-fade-up delay-2" style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.55)', maxWidth: 520, margin: '0 auto 3rem', lineHeight: 1.7 }}>
            Enter your unique Certificate ID to instantly view, verify, and download your official internship certificate in PDF format.
          </p>

          {/* Search card */}
          <div className="animate-fade-up delay-3" style={{ maxWidth: 560, margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: '2rem', boxShadow: '0 20px 60px rgba(99,102,241,0.15), 0 0 0 1px rgba(255,255,255,0.08)', borderRadius: 24 }}>
              <form onSubmit={handleSearch}>
                <div className="form-group" style={{ textAlign: 'left' }}>
                  <label className="form-label" htmlFor="certId" style={{ color: 'rgba(255,255,255,0.5)' }}>Certificate ID</label>
                  <input
                    id="certId"
                    type="text"
                    className="form-input form-input-dark"
                    placeholder="e.g. CERT-2023-001"
                    value={certId}
                    onChange={e => setCertId(e.target.value)}
                    style={{ fontSize: '1rem', padding: '0.95rem 1.25rem', borderRadius: 12 }}
                    required
                  />
                </div>

                {error && (
                  <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                    <span>✗</span> {error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ borderRadius: 12, fontSize: '1rem' }} disabled={loading}>
                  {loading ? 'Searching…' : <><Search size={20} /> Verify Certificate</>}
                </button>
              </form>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1.75rem', flexWrap: 'wrap' }}>
              {['Instant Verification', 'PDF Export', 'Secure & Encrypted'].map(f => (
                <div key={f} style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ color: '#34D399' }}>✓</span> {f}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Features */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '1.25rem', padding: '2rem 0 5rem' }}>
          {FEATURES.map((f, i) => (
            <div key={f.title} className={`glass-card animate-fade-up delay-${i + 2}`} style={{ padding: '2rem' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: '1rem', boxShadow: '0 8px 20px rgba(99,102,241,0.4)' }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem', color: 'var(--text-white)' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
