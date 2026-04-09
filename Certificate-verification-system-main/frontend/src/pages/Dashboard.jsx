import { useState, useRef, useEffect, useContext } from 'react';
import axios from 'axios';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertCircle, Eye, Pencil, Trash2, Download, X, Users, Database, BookOpen, GraduationCap, UserX, ImagePlus, RotateCcw, ChevronRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import CertificateTemplate, { bustTemplateCache } from '../components/CertificateTemplate';

/* ─── design tokens ──────────────────────────────────────── */
const D = {
  bg:       '#0C0C0E',
  surface:  '#141417',
  card:     '#1A1A1F',
  border:   '#2A2A32',
  orange:   '#F97316',
  orangeDim:'#7C3910',
  text:     '#FFFFFF',
  muted:    '#8B8B9A',
  dimmed:   '#5A5A6A',
};

const darkCard = {
  background: D.card,
  border: `1px solid ${D.border}`,
  borderRadius: 18,
  overflow: 'hidden',
};

const orangeGlow = { boxShadow: `0 0 24px rgba(249,115,22,0.25)` };

/* ─── mini inline components ─────────────────────────────── */
const Tag = ({ children, color = D.orange }) => (
  <span style={{ background: `${color}18`, color, border: `1px solid ${color}30`, borderRadius: 99, fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.65rem', letterSpacing: '0.04em' }}>
    {children}
  </span>
);

const DarkModal = ({ onClose, children, maxWidth = 560 }) => (
  <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
    <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth, background: D.card, border: `1px solid ${D.border}`, borderRadius: 22, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,0.7)' }}>
      {children}
    </div>
  </div>
);

const ModalHead = ({ title, sub, onClose, accent = D.orange }) => (
  <div style={{ padding: '1.5rem 2rem', background: `linear-gradient(135deg, ${D.surface} 0%, #1E1015 100%)`, borderBottom: `1px solid ${D.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <h3 style={{ color: D.text, fontWeight: 800, fontSize: '1.05rem', margin: 0 }}>{title}</h3>
      {sub && <p style={{ color: D.muted, fontSize: '0.78rem', marginTop: '0.2rem', fontFamily: 'monospace' }}>{sub}</p>}
    </div>
    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 10, padding: '0.4rem', cursor: 'pointer', display: 'flex' }}>
      <X size={18} color={D.muted} />
    </button>
  </div>
);

/* ─── main component ─────────────────────────────────────── */
const Dashboard = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState('certificates');
  const [users, setUsers] = useState([]);
  const [deleteUserModal, setDeleteUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const [templateFile, setTemplateFile] = useState(null);
  const [templateUploading, setTemplateUploading] = useState(false);
  const fileInputRef = useRef();
  const templateInputRef = useRef();
  const certRef = useRef();
  const { user } = useContext(AuthContext);
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  const fetchCerts = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/certificates', authHeader); setCertificates(data); } catch (e) { console.error(e); }
  };
  const fetchUsers = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/users', authHeader); setUsers(data); } catch (e) { console.error(e); }
  };
  const fetchTemplate = async () => {
    try { const { data } = await axios.get('http://localhost:5000/api/settings/template'); setCurrentTemplate(data.templateUrl); } catch (e) { console.error(e); }
  };
  useEffect(() => { fetchCerts(); fetchUsers(); fetchTemplate(); }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (f && (f.name.endsWith('.xlsx') || f.name.endsWith('.xls'))) { setFile(f); setMessage({ type: '', text: '' }); }
    else { setFile(null); setMessage({ type: 'error', text: 'Please select .xlsx or .xls' }); }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append('file', file);
    try {
      const { data } = await axios.post('http://localhost:5000/api/certificates/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` }
      });
      setMessage({ type: 'success', text: data.message }); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; fetchCerts();
    } catch (e) { setMessage({ type: 'error', text: e.response?.data?.message || 'Upload failed' }); }
    finally { setUploading(false); }
  };

  const openView = (c) => { setSelectedCert(c); setViewModal(true); };
  const openEdit = (c) => { setSelectedCert(c); setEditForm({ certificateId: c.certificateId, studentName: c.studentName, internshipDomain: c.internshipDomain, startDate: c.startDate?.split('T')[0], endDate: c.endDate?.split('T')[0] }); setEditModal(true); };
  const openDelete = (c) => { setSelectedCert(c); setDeleteModal(true); };

  const handleEdit = async () => {
    try { await axios.put(`http://localhost:5000/api/certificates/${selectedCert.certificateId}`, editForm, authHeader); setMessage({ type: 'success', text: 'Certificate updated.' }); setEditModal(false); fetchCerts(); }
    catch (e) { setMessage({ type: 'error', text: 'Update failed' }); }
  };
  const handleDelete = async () => {
    try { await axios.delete(`http://localhost:5000/api/certificates/${selectedCert.certificateId}`, authHeader); setMessage({ type: 'success', text: 'Certificate deleted.' }); setDeleteModal(false); fetchCerts(); }
    catch (e) { setMessage({ type: 'error', text: 'Delete failed' }); }
  };
  const handleDeleteUser = async () => {
    try { await axios.delete(`http://localhost:5000/api/users/${selectedUser._id}`, authHeader); setMessage({ type: 'success', text: 'User deleted.' }); setDeleteUserModal(false); fetchUsers(); }
    catch (e) { setMessage({ type: 'error', text: 'Delete failed' }); }
  };

  const handleTemplateUpload = async () => {
    if (!templateFile) return;
    setTemplateUploading(true);
    const fd = new FormData(); fd.append('template', templateFile);
    try {
      const { data } = await axios.post('http://localhost:5000/api/settings/template', fd, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` } });
      setCurrentTemplate(data.templateUrl); bustTemplateCache();
      setMessage({ type: 'success', text: 'Template applied!' }); setTemplateFile(null); if (templateInputRef.current) templateInputRef.current.value = '';
    } catch (e) { setMessage({ type: 'error', text: 'Upload failed' }); }
    finally { setTemplateUploading(false); }
  };
  const handleTemplateReset = async () => {
    try { await axios.delete('http://localhost:5000/api/settings/template', authHeader); setCurrentTemplate(null); bustTemplateCache(); setMessage({ type: 'success', text: 'Reset to default.' }); }
    catch (e) { setMessage({ type: 'error', text: 'Reset failed' }); }
  };

  const downloadPDF = async (ref, cert) => {
    setDownloading(true);
    try {
      const canvas = await html2canvas(ref, { scale: 2, useCORS: true, logging: false });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
      pdf.addImage(img, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`Certificate_${cert.studentName.replace(/\s+/g, '_')}_${cert.certificateId}.pdf`);
    } finally { setDownloading(false); }
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  const stats = [
    { label: 'Certificates', value: certificates.length, icon: '🎓', color: D.orange },
    { label: 'Registered Users', value: users.length, icon: '👥', color: '#818CF8' },
    { label: 'Domains', value: new Set(certificates.map(c => c.internshipDomain)).size, icon: '📚', color: '#34D399' },
    { label: 'DB Status', value: 'Online', icon: '🟢', color: '#34D399', isText: true },
  ];

  const tabs = [
    ['certificates', '📋 Certificates', certificates.length],
    ['users', '👥 Users', users.length],
    ['template', '🖼️ Template', null],
  ];

  /* ── input style for dark forms ─── */
  const darkInput = { background: '#0C0C0E', border: `1px solid ${D.border}`, borderRadius: 10, padding: '0.65rem 1rem', color: D.text, fontSize: '0.9rem', width: '100%', outline: 'none', fontFamily: 'inherit' };

  return (
    <div style={{ background: D.bg, minHeight: 'calc(100vh - 68px)', padding: '2.5rem 0', fontFamily: 'Inter, sans-serif' }}>
      <div className="container">

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: `${D.orange}18`, border: `1px solid ${D.orange}35`, borderRadius: 99, padding: '0.28rem 0.85rem', marginBottom: '0.75rem' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: D.orange, display: 'inline-block' }} />
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: D.orange, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Admin Console</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 900, color: D.text, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              Certificate<br />
              <span style={{ color: D.orange }}>Management</span>
            </h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: D.muted, fontSize: '0.8rem' }}>Last refreshed</p>
            <p style={{ color: D.text, fontWeight: 600, fontSize: '0.9rem' }}>{new Date().toLocaleTimeString()}</p>
          </div>
        </div>

        {/* ── STATS ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {stats.map(s => (
            <div key={s.label} style={{ ...darkCard, padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${s.color}, transparent)` }} />
              <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{s.icon}</div>
              <div style={{ fontSize: s.isText ? '1.1rem' : '2rem', fontWeight: 900, color: D.text, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: D.muted, marginTop: '0.35rem', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── ALERT ── */}
        {message.text && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.9rem 1.25rem', background: message.type === 'success' ? 'rgba(52,211,153,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${message.type === 'success' ? 'rgba(52,211,153,0.25)' : 'rgba(239,68,68,0.25)'}`, borderRadius: 12, marginBottom: '1.5rem', color: message.type === 'success' ? '#34D399' : '#EF4444', fontSize: '0.875rem', fontWeight: 600 }}>
            {message.type === 'success' ? <CheckCircle size={17} /> : <AlertCircle size={17} />}
            {message.text}
            <button onClick={() => setMessage({ type:'', text:'' })} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', opacity: 0.6 }}><X size={15} /></button>
          </div>
        )}

        {/* ── TABS ── */}
        <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.75rem', background: D.card, padding: '0.35rem', borderRadius: 14, border: `1px solid ${D.border}`, width: 'fit-content' }}>
          {tabs.map(([key, label, count]) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              borderRadius: 10, border: 'none', cursor: 'pointer', padding: '0.55rem 1.15rem',
              background: activeTab === key ? D.orange : 'transparent',
              color: activeTab === key ? '#000' : D.muted,
              fontWeight: 700, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.45rem',
              transition: 'all 0.2s',
              boxShadow: activeTab === key ? `0 4px 16px rgba(249,115,22,0.4)` : 'none'
            }}>
              {label}
              {count !== null && (
                <span style={{ background: activeTab === key ? 'rgba(0,0,0,0.2)' : `${D.border}`, color: activeTab === key ? '#000' : D.muted, borderRadius: 99, padding: '0.05rem 0.45rem', fontSize: '0.68rem', fontWeight: 800 }}>{count}</span>
              )}
            </button>
          ))}
        </div>

        {/* ══════════ TAB: CERTIFICATES ══════════ */}
        {activeTab === 'certificates' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              {/* Upload card */}
              <div style={darkCard}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: `1px solid ${D.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ color: D.text, fontWeight: 800, fontSize: '1rem', margin: 0 }}>Upload Excel Data</h2>
                  <Tag>XLSX / XLS</Tag>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <p style={{ fontSize: '0.8rem', color: D.muted, marginBottom: '1.25rem', lineHeight: 1.7 }}>
                    Required columns: <span style={{ color: D.orange, fontWeight: 700 }}>CertificateID, StudentName, InternshipDomain, StartDate, EndDate</span>
                  </p>
                  <input type="file" ref={fileInputRef} onChange={handleFile} style={{ display: 'none' }} accept=".xlsx,.xls" />
                  <div
                    onClick={() => fileInputRef.current.click()}
                    style={{ border: `2px dashed ${file ? D.orange : D.border}`, borderRadius: 14, padding: '1.75rem', textAlign: 'center', cursor: 'pointer', background: file ? `${D.orange}08` : '#0C0C0E', transition: 'all 0.2s', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{file ? '📄' : '⬆️'}</div>
                    <p style={{ fontWeight: 700, color: file ? D.orange : D.text, marginBottom: '0.2rem', fontSize: '0.9rem' }}>{file ? file.name : 'Click to Browse'}</p>
                    <p style={{ fontSize: '0.75rem', color: D.muted }}>{file ? 'Ready to upload' : 'Supports .xlsx / .xls'}</p>
                  </div>
                  {file && (
                    <div style={{ display: 'flex', gap: '0.65rem' }}>
                      <button onClick={() => { setFile(null); fileInputRef.current.value=''; }} style={{ flex:1, padding:'0.65rem', background:'transparent', border:`1px solid ${D.border}`, borderRadius:10, color:D.muted, cursor:'pointer', fontWeight:600, fontSize:'0.85rem' }}>Cancel</button>
                      <button onClick={handleUpload} disabled={uploading} style={{ flex:2, padding:'0.65rem', background:D.orange, border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:800, fontSize:'0.85rem', ...orangeGlow }}>
                        {uploading ? 'Uploading…' : '⬆️ Upload'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* How it works */}
              <div style={{ ...darkCard, padding: '1.5rem', background: 'linear-gradient(145deg, #141417, #0F0A05)' }}>
                <p style={{ fontWeight: 800, color: D.orange, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1.5rem' }}>📋 How It Works</p>
                {[['01','Prepare Excel with required columns.'], ['02','Upload file using the panel.'], ['03','Certificates stored in MongoDB.'], ['04','Students search by ID & download.']].map(([n,t]) => (
                  <div key={n} style={{ display:'flex', gap:'1rem', marginBottom:'1.1rem', alignItems:'flex-start' }}>
                    <span style={{ fontWeight:900, color:D.orange, fontSize:'0.72rem', minWidth:26, opacity:0.7 }}>{n}</span>
                    <p style={{ fontSize:'0.85rem', color:D.muted, lineHeight:1.6 }}>{t}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certificates table */}
            <div style={darkCard}>
              <div style={{ padding:'1.25rem 1.5rem', borderBottom:`1px solid ${D.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h2 style={{ color:D.text, fontWeight:800, fontSize:'1rem', margin:0 }}>All Certificates</h2>
                <Tag>{certificates.length} records</Tag>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom:`1px solid ${D.border}` }}>
                      {['Certificate ID','Student Name','Domain','Start','End','Actions'].map(h => (
                        <th key={h} style={{ padding:'0.85rem 1.25rem', textAlign:'left', fontSize:'0.7rem', fontWeight:700, color:D.dimmed, textTransform:'uppercase', letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {certificates.length === 0
                      ? <tr><td colSpan="6" style={{ padding:'3rem', textAlign:'center', color:D.muted }}>No certificates yet.</td></tr>
                      : certificates.map((cert, i) => (
                        <tr key={cert._id} style={{ borderBottom:`1px solid ${D.border}`, background: i%2===0 ? 'transparent' : 'rgba(255,255,255,0.015)', transition:'background 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.background='rgba(249,115,22,0.04)'}
                          onMouseLeave={e => e.currentTarget.style.background = i%2===0 ? 'transparent' : 'rgba(255,255,255,0.015)'}
                        >
                          <td style={{ padding:'0.85rem 1.25rem' }}><code style={{ background:`${D.orange}15`, color:D.orange, padding:'0.2rem 0.6rem', borderRadius:6, fontSize:'0.78rem', fontWeight:700 }}>{cert.certificateId}</code></td>
                          <td style={{ padding:'0.85rem 1.25rem', color:D.text, fontWeight:600, fontSize:'0.875rem' }}>{cert.studentName}</td>
                          <td style={{ padding:'0.85rem 1.25rem' }}><Tag color="#818CF8">{cert.internshipDomain}</Tag></td>
                          <td style={{ padding:'0.85rem 1.25rem', color:D.muted, fontSize:'0.82rem' }}>{fmtDate(cert.startDate)}</td>
                          <td style={{ padding:'0.85rem 1.25rem', color:D.muted, fontSize:'0.82rem' }}>{fmtDate(cert.endDate)}</td>
                          <td style={{ padding:'0.85rem 1.25rem' }}>
                            <div style={{ display:'flex', gap:'0.4rem' }}>
                              {[
                                { icon:<Eye size={13}/>, label:'View', action:()=>openView(cert), bg:'#818CF8' },
                                { icon:<Pencil size={13}/>, label:'Edit', action:()=>openEdit(cert), bg:'#34D399' },
                                { icon:<Trash2 size={13}/>, label:'Del', action:()=>openDelete(cert), bg:'#EF4444' },
                                { icon:<Download size={13}/>, label:'PDF', action:()=>openView(cert), bg:D.orange },
                              ].map(b => (
                                <button key={b.label} title={b.label} onClick={b.action}
                                  style={{ background:`${b.bg}18`, border:`1px solid ${b.bg}35`, color:b.bg, borderRadius:8, padding:'0.35rem 0.5rem', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.25rem', fontSize:'0.72rem', fontWeight:700 }}>
                                  {b.icon}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ══════════ TAB: USERS ══════════ */}
        {activeTab === 'users' && (
          <div style={darkCard}>
            <div style={{ padding:'1.25rem 1.5rem', borderBottom:`1px solid ${D.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h2 style={{ color:D.text, fontWeight:800, fontSize:'1rem', margin:0 }}>Registered Student Accounts</h2>
              <Tag color="#818CF8">{users.length} accounts</Tag>
            </div>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead><tr style={{ borderBottom:`1px solid ${D.border}` }}>
                  {['Name','Email','Linked Certificate','Joined','Actions'].map(h => (
                    <th key={h} style={{ padding:'0.85rem 1.25rem', textAlign:'left', fontSize:'0.7rem', fontWeight:700, color:D.dimmed, textTransform:'uppercase', letterSpacing:'0.08em' }}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {users.length === 0
                    ? <tr><td colSpan="5" style={{ padding:'3rem', textAlign:'center', color:D.muted }}>No student accounts yet.</td></tr>
                    : users.map((u, i) => (
                      <tr key={u._id} style={{ borderBottom:`1px solid ${D.border}`, background: i%2===0?'transparent':'rgba(255,255,255,0.015)' }}
                        onMouseEnter={e=>e.currentTarget.style.background='rgba(129,140,248,0.04)'}
                        onMouseLeave={e=>e.currentTarget.style.background=i%2===0?'transparent':'rgba(255,255,255,0.015)'}
                      >
                        <td style={{ padding:'0.85rem 1.25rem', color:D.text, fontWeight:600, fontSize:'0.875rem' }}>{u.name}</td>
                        <td style={{ padding:'0.85rem 1.25rem', color:D.muted, fontSize:'0.82rem' }}>{u.email}</td>
                        <td style={{ padding:'0.85rem 1.25rem' }}>{u.certificateId ? <code style={{ background:`${D.orange}15`, color:D.orange, padding:'0.2rem 0.6rem', borderRadius:6, fontSize:'0.78rem', fontWeight:700 }}>{u.certificateId}</code> : <span style={{ color:D.dimmed, fontSize:'0.8rem' }}>— Not linked</span>}</td>
                        <td style={{ padding:'0.85rem 1.25rem', color:D.muted, fontSize:'0.82rem' }}>{fmtDate(u.createdAt)}</td>
                        <td style={{ padding:'0.85rem 1.25rem' }}>
                          <button onClick={()=>{ setSelectedUser(u); setDeleteUserModal(true); }} style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', color:'#EF4444', borderRadius:8, padding:'0.35rem 0.7rem', cursor:'pointer', display:'flex', alignItems:'center', gap:'0.35rem', fontSize:'0.75rem', fontWeight:700 }}>
                            <UserX size={13}/> Delete
                          </button>
                        </td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══════════ TAB: TEMPLATE ══════════ */}
        {activeTab === 'template' && (
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
            <div style={darkCard}>
              <div style={{ padding:'1.25rem 1.5rem', borderBottom:`1px solid ${D.border}` }}>
                <h2 style={{ color:D.text, fontWeight:800, fontSize:'1rem', margin:0 }}>Upload Certificate Template</h2>
              </div>
              <div style={{ padding:'1.5rem' }}>
                <p style={{ fontSize:'0.82rem', color:D.muted, marginBottom:'1.25rem', lineHeight:1.7 }}>
                  Upload a <span style={{ color:D.orange, fontWeight:700 }}>JPG / PNG / WEBP</span> image as the certificate background. Student data will be overlaid automatically. Leave blank to use the default design.
                </p>
                <input type="file" ref={templateInputRef} accept=".jpg,.jpeg,.png,.webp" style={{ display:'none' }} onChange={e=>{ const f=e.target.files[0]; if(f) setTemplateFile(f); }} />
                <div onClick={()=>templateInputRef.current.click()}
                  style={{ border:`2px dashed ${templateFile?D.orange:D.border}`, borderRadius:14, padding:'2rem', textAlign:'center', cursor:'pointer', background:templateFile?`${D.orange}08`:'#0C0C0E', marginBottom:'1.25rem' }}>
                  <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}><ImagePlus size={28} color={templateFile?D.orange:D.dimmed} /></div>
                  <p style={{ fontWeight:700, color:templateFile?D.orange:D.text, marginBottom:'0.2rem', fontSize:'0.9rem' }}>{templateFile?templateFile.name:'Click to Upload Template'}</p>
                  <p style={{ fontSize:'0.75rem', color:D.muted }}>{templateFile?`${(templateFile.size/1024/1024).toFixed(2)} MB`:'Supports JPG, PNG, WEBP — Max 10MB'}</p>
                </div>
                <div style={{ display:'flex', gap:'0.65rem', marginBottom:'1.25rem' }}>
                  {templateFile && <button onClick={handleTemplateUpload} disabled={templateUploading} style={{ flex:2, padding:'0.7rem', background:D.orange, border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:800, fontSize:'0.85rem', ...orangeGlow }}>{templateUploading?'Uploading…':'⬆️ Apply Template'}</button>}
                  {currentTemplate && <button onClick={handleTemplateReset} style={{ flex:1, padding:'0.7rem', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:10, color:'#EF4444', cursor:'pointer', fontWeight:700, fontSize:'0.82rem', display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem' }}><RotateCcw size={14}/>Reset</button>}
                </div>
                <div style={{ padding:'1rem', background:'#0C0C0E', borderRadius:10, border:`1px solid ${D.border}` }}>
                  <p style={{ fontSize:'0.7rem', fontWeight:700, color:D.dimmed, marginBottom:'0.5rem', textTransform:'uppercase', letterSpacing:'0.08em' }}>Active Template</p>
                  <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background:currentTemplate?'#34D399':D.orange, display:'inline-block', boxShadow:`0 0 8px ${currentTemplate?'#34D399':D.orange}` }} />
                    <span style={{ fontSize:'0.875rem', fontWeight:600, color:D.text }}>{currentTemplate?'Custom template active':'Default design'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={darkCard}>
              <div style={{ padding:'1.25rem 1.5rem', borderBottom:`1px solid ${D.border}`, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <h2 style={{ color:D.text, fontWeight:800, fontSize:'1rem', margin:0 }}>Live Preview</h2>
                <Tag>Sample Data</Tag>
              </div>
              <div style={{ padding:'1rem', background:'#EDE9DE' }}>
                <CertificateTemplate overrideTemplateUrl={currentTemplate} cert={{ studentName:'Priya Sharma', internshipDomain:'Web Development', startDate:'2024-06-01', endDate:'2024-08-31', certificateId:'CERT-2024-001' }} />
              </div>
              <div style={{ padding:'0.75rem 1.5rem', textAlign:'center', borderTop:`1px solid ${D.border}` }}>
                <p style={{ fontSize:'0.76rem', color:D.muted }}>✨ Preview updates when you apply a new template</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══ MODALS ══ */}

      {/* VIEW */}
      {viewModal && selectedCert && (
        <DarkModal onClose={()=>setViewModal(false)} maxWidth={900}>
          <ModalHead title="Certificate Preview" sub={`ID: ${selectedCert.certificateId}`} onClose={()=>setViewModal(false)} />
          <div style={{ padding:'1.5rem', background:'#EDE9DE' }}>
            <div ref={certRef}><CertificateTemplate cert={selectedCert} /></div>
          </div>
          <div style={{ padding:'1rem 1.5rem', borderTop:`1px solid ${D.border}`, display:'flex', justifyContent:'flex-end' }}>
            <button onClick={async()=>{ if(certRef.current) await downloadPDF(certRef.current, selectedCert); }} disabled={downloading}
              style={{ padding:'0.65rem 1.5rem', background:D.orange, border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:800, display:'flex', alignItems:'center', gap:'0.5rem', ...orangeGlow }}>
              <Download size={16}/> {downloading?'Generating…':'Download PDF'}
            </button>
          </div>
        </DarkModal>
      )}

      {/* EDIT */}
      {editModal && (
        <DarkModal onClose={()=>setEditModal(false)}>
          <ModalHead title="✏️ Edit Certificate" onClose={()=>setEditModal(false)} />
          <div style={{ padding:'1.5rem', display:'grid', gap:'1rem' }}>
            {[['certificateId','Certificate ID','text'],['studentName','Student Name','text'],['internshipDomain','Domain','text'],['startDate','Start Date','date'],['endDate','End Date','date']].map(([field,label,type])=>(
              <div key={field}>
                <label style={{ display:'block', fontSize:'0.75rem', fontWeight:700, color:D.muted, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'0.4rem' }}>{label}</label>
                <input type={type} value={editForm[field]||''} onChange={e=>setEditForm(f=>({...f,[field]:e.target.value}))} style={darkInput} />
              </div>
            ))}
          </div>
          <div style={{ padding:'1rem 1.5rem', borderTop:`1px solid ${D.border}`, display:'flex', gap:'0.65rem', justifyContent:'flex-end' }}>
            <button onClick={()=>setEditModal(false)} style={{ padding:'0.6rem 1.25rem', background:'transparent', border:`1px solid ${D.border}`, borderRadius:10, color:D.muted, cursor:'pointer', fontWeight:600 }}>Cancel</button>
            <button onClick={handleEdit} style={{ padding:'0.6rem 1.5rem', background:D.orange, border:'none', borderRadius:10, color:'#000', cursor:'pointer', fontWeight:800, ...orangeGlow }}>Save Changes</button>
          </div>
        </DarkModal>
      )}

      {/* DELETE CERT */}
      {deleteModal && selectedCert && (
        <DarkModal onClose={()=>setDeleteModal(false)} maxWidth={420}>
          <ModalHead title="⚠️ Confirm Delete" onClose={()=>setDeleteModal(false)} />
          <div style={{ padding:'2.5rem 2rem', textAlign:'center' }}>
            <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>🗑️</div>
            <p style={{ color:D.muted, marginBottom:'0.5rem', fontSize:'0.9rem' }}>Delete certificate for</p>
            <p style={{ fontWeight:900, fontSize:'1.2rem', color:D.text }}>{selectedCert.studentName}</p>
            <p style={{ fontSize:'0.8rem', color:D.dimmed, marginTop:'0.5rem' }}>This action cannot be undone.</p>
          </div>
          <div style={{ padding:'1rem 1.5rem', borderTop:`1px solid ${D.border}`, display:'flex', gap:'0.65rem', justifyContent:'flex-end' }}>
            <button onClick={()=>setDeleteModal(false)} style={{ padding:'0.6rem 1.25rem', background:'transparent', border:`1px solid ${D.border}`, borderRadius:10, color:D.muted, cursor:'pointer', fontWeight:600 }}>Cancel</button>
            <button onClick={handleDelete} style={{ padding:'0.6rem 1.5rem', background:'#EF4444', border:'none', borderRadius:10, color:'#fff', cursor:'pointer', fontWeight:800, boxShadow:'0 0 20px rgba(239,68,68,0.3)' }}>Yes, Delete</button>
          </div>
        </DarkModal>
      )}

      {/* DELETE USER */}
      {deleteUserModal && selectedUser && (
        <DarkModal onClose={()=>setDeleteUserModal(false)} maxWidth={420}>
          <ModalHead title="⚠️ Delete Account" onClose={()=>setDeleteUserModal(false)} />
          <div style={{ padding:'2.5rem 2rem', textAlign:'center' }}>
            <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>👤</div>
            <p style={{ color:D.muted, marginBottom:'0.5rem', fontSize:'0.9rem' }}>Delete account for</p>
            <p style={{ fontWeight:900, fontSize:'1.2rem', color:D.text }}>{selectedUser.name}</p>
            <p style={{ fontSize:'0.8rem', color:D.dimmed, marginTop:'0.35rem' }}>{selectedUser.email}</p>
          </div>
          <div style={{ padding:'1rem 1.5rem', borderTop:`1px solid ${D.border}`, display:'flex', gap:'0.65rem', justifyContent:'flex-end' }}>
            <button onClick={()=>setDeleteUserModal(false)} style={{ padding:'0.6rem 1.25rem', background:'transparent', border:`1px solid ${D.border}`, borderRadius:10, color:D.muted, cursor:'pointer', fontWeight:600 }}>Cancel</button>
            <button onClick={handleDeleteUser} style={{ padding:'0.6rem 1.5rem', background:'#EF4444', border:'none', borderRadius:10, color:'#fff', cursor:'pointer', fontWeight:800, boxShadow:'0 0 20px rgba(239,68,68,0.3)' }}>Delete Account</button>
          </div>
        </DarkModal>
      )}
    </div>
  );
};

export default Dashboard;
