import { useState, useEffect } from 'react';
import axios from 'axios';

// Fetches and caches the current template URL so all instances share it
let cachedTemplate = undefined; // undefined = not fetched yet, null = none
let fetchPromise = null;

const getTemplate = async () => {
  if (cachedTemplate !== undefined) return cachedTemplate;
  if (fetchPromise) return fetchPromise;
  fetchPromise = axios.get('http://localhost:5000/api/settings/template')
    .then(({ data }) => { cachedTemplate = data.templateUrl; return cachedTemplate; })
    .catch(() => { cachedTemplate = null; return null; });
  return fetchPromise;
};

// Called externally to bust the cache when admin uploads/removes a template
export const bustTemplateCache = () => { cachedTemplate = undefined; fetchPromise = null; };

const CertificateTemplate = ({ cert, overrideTemplateUrl }) => {
  const [templateUrl, setTemplateUrl] = useState(overrideTemplateUrl !== undefined ? overrideTemplateUrl : cachedTemplate);

  useEffect(() => {
    if (overrideTemplateUrl !== undefined) { setTemplateUrl(overrideTemplateUrl); return; }
    getTemplate().then(url => setTemplateUrl(url));
  }, [overrideTemplateUrl]);

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '';

  const start = formatDate(cert?.startDate);
  const end   = formatDate(cert?.endDate);
  const months = cert?.startDate && cert?.endDate
    ? Math.round((new Date(cert.endDate) - new Date(cert.startDate)) / (1000 * 60 * 60 * 24 * 30.44))
    : null;

  // ─── CUSTOM TEMPLATE MODE ────────────────────────────────────────────────
  if (templateUrl) {
    return (
      <div style={{ position: 'relative', width: '100%', maxWidth: 780, margin: '0 auto', borderRadius: 12, overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.2)' }}>
        {/* Background template image */}
        <img
          src={`http://localhost:5000${templateUrl}`}
          alt="Certificate Template"
          style={{ width: '100%', display: 'block' }}
          crossOrigin="anonymous"
        />

        {/* Student data overlay — absolutely positioned over the image */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8% 10%',
          textAlign: 'center',
          pointerEvents: 'none'
        }}>
          <p style={{
            fontFamily: "'Great Vibes', cursive",
            fontSize: 'clamp(2rem, 6vw, 4rem)',
            color: '#1B2A4A',
            lineHeight: 1.1,
            marginBottom: '0.5rem',
            textShadow: '0 1px 2px rgba(255,255,255,0.6)'
          }}>
            {cert?.studentName}
          </p>

          <div style={{ width: 140, height: 1.5, background: 'rgba(184,150,12,0.5)', margin: '0.5rem auto' }} />

          <p style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontStyle: 'italic',
            fontSize: 'clamp(0.85rem, 1.8vw, 1rem)',
            color: '#4a5a6a',
            marginBottom: '0.25rem'
          }}>
            has successfully completed an internship in
          </p>

          <p style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: 'clamp(1.2rem, 3vw, 1.8rem)',
            color: '#B8960C',
            marginBottom: '0.75rem'
          }}>
            {cert?.internshipDomain}
          </p>

          {months !== null && (
            <>
              <p style={{ fontSize: 'clamp(0.75rem, 1.5vw, 0.9rem)', fontWeight: 600, color: '#1B2A4A' }}>
                Duration: {start} – {end}
              </p>
              <p style={{ fontSize: 'clamp(0.65rem, 1.2vw, 0.78rem)', color: '#6B7280' }}>
                {months} Month{months !== 1 ? 's' : ''} Internship Program
              </p>
            </>
          )}

          <p style={{
            fontFamily: 'Courier New, monospace',
            fontSize: 'clamp(0.6rem, 1.1vw, 0.75rem)',
            fontWeight: 700,
            color: '#1B2A4A',
            marginTop: '0.75rem',
            letterSpacing: '0.05em'
          }}>
            ID: {cert?.certificateId}
          </p>
        </div>
      </div>
    );
  }

  // ─── DEFAULT TEMPLATE MODE ───────────────────────────────────────────────
  return (
    <div className="cert-wrapper">
      <div className="cert-paper">
        <div className="cert-inner-border" />

        <p className="cert-subtitle">Certificate of Completion</p>
        <div className="cert-divider" />

        <div className="cert-logo-circle">C</div>
        <p className="cert-institute">CertifyPro Institute</p>

        <p className="cert-intro">This is to certify that</p>
        <h2 className="cert-name">{cert?.studentName}</h2>
        <div className="cert-name-divider" />

        <p className="cert-body-text">has successfully completed an internship in</p>
        <p className="cert-domain">{cert?.internshipDomain}</p>

        {months !== null && (
          <>
            <p className="cert-duration">Duration: {start} – {end}</p>
            <p className="cert-program">{months} Month{months !== 1 ? 's' : ''} Internship Program</p>
          </>
        )}

        <div className="cert-footer-row">
          <div className="cert-sig-block">
            <div className="cert-sig-line">J. Anderson</div>
            <div className="cert-sig-label">Program Director</div>
          </div>
          <div className="cert-id-block">
            <div className="cert-id-label">Certificate ID</div>
            <div className="cert-id-val">{cert?.certificateId}</div>
          </div>
          <div className="cert-sig-block">
            <div className="cert-sig-line">M. Williams</div>
            <div className="cert-sig-label">HR Director</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplate;
