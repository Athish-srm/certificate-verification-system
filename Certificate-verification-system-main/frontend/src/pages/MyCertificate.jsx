import { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Download, Award, LogOut, Search, ChevronRight } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { AuthContext } from '../context/AuthContext';
import CertificateTemplate from '../components/CertificateTemplate';

const MyCertificate = () => {
  const [profile, setProfile] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef();
  const { student, logoutStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!student) { navigate('/student-login'); return; }
    fetchProfile();
  }, [student]);

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/users/profile', {
        headers: { Authorization: `Bearer ${student.token}` }
      });
      setProfile(data.user);
      setCertificate(data.certificate);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLink = async (e) => {
    e.preventDefault();
    setLinking(true); setLinkError('');
    try {
      await axios.put('http://localhost:5000/api/users/profile', { certificateId: searchId }, {
        headers: { Authorization: `Bearer ${student.token}` }
      });
      await fetchProfile();
      setSearchId('');
    } catch (err) {
      setLinkError(err.response?.data?.message || 'Certificate ID not found');
    } finally { setLinking(false); }
  };

  const handleDownload = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true, logging: false });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(img, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`Certificate_${certificate.studentName.replace(/\s+/g, '_')}_${certificate.certificateId}.pdf`);
    } finally { setDownloading(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 68px)', background: '#F0F2FF', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ width: 40, height: 40, border: '3px solid #E0E7FF', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ background: '#F0F2FF', minHeight: 'calc(100vh - 68px)', padding: '2.5rem 0' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 99, padding: '0.3rem 0.85rem', marginBottom: '0.6rem' }}>
              <Award size={13} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Student Portal</span>
            </div>
            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#0F172A' }}>Welcome, {profile?.name} 👋</h1>
            <p style={{ color: 'var(--muted-text)', marginTop: '0.25rem' }}>{profile?.email}</p>
          </div>
          <button onClick={() => { logoutStudent(); navigate('/'); }} className="btn btn-light-outline">
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {certificate ? (
          <>
            {/* Download bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ fontWeight: 700, color: '#0F172A', marginBottom: '0.2rem' }}>Your Certificate</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted-text)' }}>ID: <code style={{ background: '#EEF2FF', color: 'var(--primary)', padding: '0.15rem 0.5rem', borderRadius: 6 }}>{certificate.certificateId}</code></p>
              </div>
              <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
                <Download size={16} /> {downloading ? 'Preparing…' : 'Download PDF'}
              </button>
            </div>

            {/* Certificate */}
            <div ref={certRef}>
              <CertificateTemplate cert={certificate} />
            </div>

            {/* Info grid */}
            <div className="light-card" style={{ marginTop: '1.5rem' }}>
              <div className="card-body">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                  {[
                    ['Student', certificate.studentName],
                    ['Domain', certificate.internshipDomain],
                    ['Start Date', new Date(certificate.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })],
                    ['End Date', new Date(certificate.endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted-text)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>{label}</div>
                      <div style={{ fontWeight: 700, color: 'var(--dark-text)' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* No certificate linked yet */
          <div className="light-card">
            <div className="card-body" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎓</div>
              <h2 style={{ fontWeight: 800, color: '#0F172A', marginBottom: '0.75rem' }}>No Certificate Linked</h2>
              <p style={{ color: 'var(--muted-text)', marginBottom: '2rem', maxWidth: 400, margin: '0 auto 2rem' }}>
                Enter your Certificate ID below to link and view your internship certificate.
              </p>
              <form onSubmit={handleLink} style={{ maxWidth: 420, margin: '0 auto', display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. CERT-2023-001"
                  value={searchId}
                  onChange={e => setSearchId(e.target.value)}
                  required
                  style={{ flex: 1 }}
                />
                <button type="submit" className="btn btn-primary" disabled={linking}>
                  {linking ? '…' : <><Search size={15} /> Link</>}
                </button>
              </form>
              {linkError && <div className="alert alert-error-light" style={{ marginTop: '1rem', maxWidth: 420, margin: '1rem auto 0' }}>{linkError}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCertificate;
