import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Download, ChevronLeft, ShieldCheck, CheckCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import CertificateTemplate from '../components/CertificateTemplate';

const CertificateView = () => {
  const { id } = useParams();
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:5000/api/certificates/${id}`)
      .then(({ data }) => setCertificate(data))
      .catch(() => setError('Certificate not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 2, useCORS: true, logging: false, backgroundColor: '#FAF6EA' });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(img, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`Certificate_${certificate.studentName.replace(/\s+/g, '_')}_${certificate.certificateId}.pdf`);
    } finally { setDownloading(false); }
  };

  if (loading) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'calc(100vh - 68px)', background:'linear-gradient(160deg, #0A0F1E, #0F1729)', flexDirection:'column', gap:'1rem' }}>
      <div style={{ width:48, height:48, border:'3px solid rgba(99,102,241,0.3)', borderTopColor:'var(--primary)', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <p style={{ color:'var(--text-muted)' }}>Loading certificate…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (error || !certificate) return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', minHeight:'calc(100vh - 68px)', background:'linear-gradient(160deg, #0A0F1E, #0F1729)', flexDirection:'column', gap:'1.5rem', padding:'2rem' }}>
      <div style={{ fontSize:'4rem' }}>🔍</div>
      <h2 style={{ fontSize:'1.75rem', fontWeight:800, color:'var(--text-white)' }}>Certificate Not Found</h2>
      <p style={{ color:'var(--text-muted)' }}>{error}</p>
      <button onClick={() => navigate('/')} className="btn btn-primary">← Back to Search</button>
    </div>
  );

  return (
    <div style={{ background:'#F0F2FF', minHeight:'calc(100vh - 68px)', padding:'2.5rem 0' }}>
      <div className="container" style={{ maxWidth:900 }}>
        {/* Top bar */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.75rem', flexWrap:'wrap', gap:'1rem' }}>
          <button onClick={() => navigate('/')} className="btn btn-light-outline">
            <ChevronLeft size={18} /> Back to Search
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
            <div className="badge badge-success" style={{ padding:'0.4rem 0.9rem', fontSize:'0.8rem' }}>
              <ShieldCheck size={14} /> Verified
            </div>
            <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
              <Download size={17} /> {downloading ? 'Preparing…' : 'Download PDF'}
            </button>
          </div>
        </div>

        {/* Certificate */}
        <div className="animate-fade-up" ref={certRef}>
          <CertificateTemplate cert={certificate} />
        </div>

        {/* Details card */}
        <div className="light-card" style={{ marginTop:'1.5rem', borderRadius:16 }}>
          <div className="card-body">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:'1.5rem' }}>
              {[
                ['Certificate ID', certificate.certificateId],
                ['Student Name', certificate.studentName],
                ['Domain', certificate.internshipDomain],
                ['Start Date', new Date(certificate.startDate).toLocaleDateString('en-GB',{ day:'2-digit', month:'long', year:'numeric' })],
                ['End Date', new Date(certificate.endDate).toLocaleDateString('en-GB',{ day:'2-digit', month:'long', year:'numeric' })],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize:'0.7rem', fontWeight:700, color:'var(--muted-text)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.35rem' }}>{label}</div>
                  <div style={{ fontWeight:700, color:'var(--dark-text)', fontSize:'0.95rem' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateView;
