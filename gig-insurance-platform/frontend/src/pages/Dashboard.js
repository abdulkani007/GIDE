import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { workerAPI, policyAPI, claimAPI } from '../services/api';

const NAV = [
  { id: 'overview', label: 'Overview', icon: '⬡' },
  { id: 'policy', label: 'My Policy', icon: '🛡' },
  { id: 'claims', label: 'Claims', icon: '📋' },
  { id: 'profile', label: 'Profile', icon: '👤' }
];

const StatusBadge = ({ status }) => (
  <span className={`badge-${status?.toLowerCase()}`} style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
    {status}
  </span>
);

const StatCard = ({ label, value, sub, color = '#a78bfa', icon }) => (
  <div className="glass stat-card" style={{ borderRadius: '16px', padding: '1.25rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
      <span style={{ fontSize: '1.4rem' }}>{icon}</span>
      <span style={{ fontSize: '0.7rem', color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{sub}</span>
    </div>
    <p style={{ color: '#9ca3af', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{label}</p>
    <p style={{ color: 'white', fontSize: '1.6rem', fontWeight: 800 }}>{value}</p>
  </div>
);

export default function Dashboard() {
  const [worker, setWorker] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [claims, setClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const workerId = localStorage.getItem('workerId');
    if (!workerId) { navigate('/login'); return; }
    try {
      const [wRes, cRes] = await Promise.all([
        workerAPI.getProfile(workerId),
        claimAPI.getWorkerClaims(workerId)
      ]);
      setWorker(wRes.data);
      setClaims(cRes.data);
      const pRes = await policyAPI.getActive(workerId).catch(() => null);
      setPolicy(pRes?.data || null);
    } catch { navigate('/login'); }
  };

  const activatePolicy = async () => {
    setLoading(true);
    try {
      await policyAPI.activate(worker._id);
      setMsg({ text: '✅ Weekly coverage activated!', type: 'success' });
      loadData();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to activate', type: 'error' });
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (!worker) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spin" style={{ width: '48px', height: '48px', border: '3px solid rgba(124,58,237,0.3)', borderTopColor: '#7c3aed', borderRadius: '50%', margin: '0 auto 1rem' }} />
        <p style={{ color: '#6b7280' }}>Loading your dashboard...</p>
      </div>
    </div>
  );

  const totalPaid = claims.filter(c => c.status === 'paid').reduce((s, c) => s + c.payoutAmount, 0);
  const riskColor = worker.riskScore > 65 ? '#f87171' : worker.riskScore > 40 ? '#fbbf24' : '#34d399';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <div className="sidebar" style={{ width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column', padding: '1.5rem 1rem', position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" fill="none" stroke="white" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <span className="gradient-text" style={{ fontWeight: 800, fontSize: '1.1rem' }}>InsureGig</span>
        </div>

        <nav style={{ flex: 1 }}>
          {NAV.map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '10px', border: 'none', cursor: 'pointer', marginBottom: '4px', fontSize: '0.875rem', fontWeight: 500, transition: 'all 0.2s',
                background: activeTab === item.id ? 'rgba(124,58,237,0.2)' : 'transparent',
                color: activeTab === item.id ? '#a78bfa' : '#6b7280',
                borderLeft: activeTab === item.id ? '2px solid #7c3aed' : '2px solid transparent'
              }}>
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem' }}>
          <div style={{ padding: '10px 12px', marginBottom: '8px' }}>
            <p style={{ color: 'white', fontWeight: 600, fontSize: '0.85rem', marginBottom: '2px' }}>{worker.name}</p>
            <p style={{ color: '#6b7280', fontSize: '0.75rem' }}>{worker.deliveryPlatform} · {worker.city}</p>
          </div>
          <button onClick={logout}
            style={{ width: '100%', padding: '9px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '10px', color: '#f87171', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ color: 'white', fontWeight: 800, fontSize: '1.75rem', marginBottom: '0.25rem' }}>
              {activeTab === 'overview' && 'Overview'}
              {activeTab === 'policy' && 'My Policy'}
              {activeTab === 'claims' && 'Claims History'}
              {activeTab === 'profile' && 'My Profile'}
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>Welcome back, {worker.name.split(' ')[0]}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', background: policy ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', border: `1px solid ${policy ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`, borderRadius: '20px' }}>
            <div className="pulse-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', background: policy ? '#34d399' : '#fbbf24' }} />
            <span style={{ color: policy ? '#34d399' : '#fbbf24', fontSize: '0.8rem', fontWeight: 600 }}>
              {policy ? 'Coverage Active' : 'No Coverage'}
            </span>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="fade-in-up">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <StatCard label="Risk Score" value={worker.riskScore?.toFixed(1)} sub={worker.riskScore > 65 ? 'HIGH' : worker.riskScore > 40 ? 'MEDIUM' : 'LOW'} color={riskColor} icon="🎯" />
              <StatCard label="Weekly Premium" value={policy ? `₹${policy.weeklyPremium}` : '—'} sub="Current" color="#a78bfa" icon="💳" />
              <StatCard label="Coverage Limit" value={policy ? `₹${policy.coverageLimit}` : '—'} sub="Max Payout" color="#60a5fa" icon="🛡" />
              <StatCard label="Total Received" value={`₹${totalPaid}`} sub="All Time" color="#34d399" icon="💰" />
            </div>

            {/* Risk meter */}
            <div className="glass" style={{ borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ color: 'white', fontWeight: 700 }}>AI Risk Assessment</h3>
                <span style={{ color: riskColor, fontWeight: 700, fontSize: '1.1rem' }}>{worker.riskScore?.toFixed(1)} / 100</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${worker.riskScore}%`, background: `linear-gradient(90deg, #34d399, ${riskColor})`, borderRadius: '4px', transition: 'width 1s ease' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span style={{ color: '#34d399', fontSize: '0.7rem' }}>LOW RISK</span>
                <span style={{ color: '#fbbf24', fontSize: '0.7rem' }}>MEDIUM</span>
                <span style={{ color: '#f87171', fontSize: '0.7rem' }}>HIGH RISK</span>
              </div>
            </div>

            {/* Recent claims */}
            <div className="glass" style={{ borderRadius: '16px', padding: '1.5rem' }}>
              <h3 style={{ color: 'white', fontWeight: 700, marginBottom: '1rem' }}>Recent Claims</h3>
              {claims.length === 0 ? (
                <p style={{ color: '#4b5563', textAlign: 'center', padding: '2rem 0' }}>No claims yet. Claims are auto-generated during disruptions.</p>
              ) : (
                claims.slice(0, 5).map(c => (
                  <div key={c._id} className="table-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 8px', borderRadius: '8px' }}>
                    <div>
                      <p style={{ color: 'white', fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize' }}>{c.disruptionType}</p>
                      <p style={{ color: '#6b7280', fontSize: '0.75rem' }}>{new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ color: '#a78bfa', fontWeight: 700 }}>₹{c.payoutAmount}</p>
                      <StatusBadge status={c.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* POLICY TAB */}
        {activeTab === 'policy' && (
          <div className="fade-in-up">
            {policy ? (
              <div className="glass" style={{ borderRadius: '20px', padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" fill="none" stroke="#34d399" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  </div>
                  <div>
                    <h2 style={{ color: 'white', fontWeight: 700, fontSize: '1.2rem' }}>Active Weekly Policy</h2>
                    <StatusBadge status="active" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  {[
                    { label: 'Weekly Premium', value: `₹${policy.weeklyPremium}` },
                    { label: 'Coverage Limit', value: `₹${policy.coverageLimit}` },
                    { label: 'Risk Score', value: policy.riskScore?.toFixed(1) },
                    { label: 'Status', value: policy.status?.toUpperCase() }
                  ].map(({ label, value }) => (
                    <div key={label} style={{ padding: '1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '12px' }}>
                      <p style={{ color: '#6b7280', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{label}</p>
                      <p style={{ color: 'white', fontWeight: 700, fontSize: '1.1rem' }}>{value}</p>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ padding: '1rem', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '12px' }}>
                    <p style={{ color: '#9ca3af', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Start Date</p>
                    <p style={{ color: 'white', fontWeight: 600 }}>{new Date(policy.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <div style={{ padding: '1rem', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: '12px' }}>
                    <p style={{ color: '#9ca3af', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Expires On</p>
                    <p style={{ color: 'white', fontWeight: 600 }}>{new Date(policy.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '12px' }}>
                  <p style={{ color: '#34d399', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>✅ Auto-Trigger Coverage Active</p>
                  <p style={{ color: '#6b7280', fontSize: '0.8rem' }}>Claims are automatically generated when: Rainfall &gt; 70mm · AQI &gt; 300 · Flood Alert</p>
                </div>
              </div>
            ) : (
              <div className="glass" style={{ borderRadius: '20px', padding: '3rem', textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '20px', background: 'rgba(124,58,237,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                  <svg width="40" height="40" fill="none" stroke="#a78bfa" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <h2 style={{ color: 'white', fontWeight: 700, fontSize: '1.3rem', marginBottom: '0.5rem' }}>No Active Coverage</h2>
                <p style={{ color: '#6b7280', marginBottom: '0.5rem' }}>Estimated premium based on your risk score:</p>
                <p style={{ color: '#a78bfa', fontWeight: 800, fontSize: '2rem', marginBottom: '1.5rem' }}>
                  ₹{Math.round(30 + (worker.riskScore / 100) * 20)} / week
                </p>
                <p style={{ color: '#4b5563', fontSize: '0.8rem', marginBottom: '2rem' }}>Coverage limit: ₹{worker.averageDailyIncome * 7} · Duration: 7 days</p>

                {msg.text && (
                  <div style={{ padding: '12px', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.85rem',
                    background: msg.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                    color: msg.type === 'success' ? '#34d399' : '#f87171',
                    border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`
                  }}>{msg.text}</div>
                )}

                <button onClick={activatePolicy} disabled={loading}
                  style={{ padding: '14px 40px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 0 35px rgba(124,58,237,0.4)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  {loading ? <><div className="spin" style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />Activating...</> : '⚡ Activate Weekly Coverage'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* CLAIMS TAB */}
        {activeTab === 'claims' && (
          <div className="fade-in-up">
            <div className="glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              {claims.length === 0 ? (
                <div style={{ padding: '4rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</p>
                  <p style={{ color: '#4b5563' }}>No claims yet. Claims are auto-generated during weather disruptions.</p>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      {['Date', 'Disruption', 'Trigger Value', 'Lost Hours', 'Payout', 'Fraud', 'Status'].map(h => (
                        <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: '#6b7280', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {claims.map(c => (
                      <tr key={c._id} className="table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '14px 16px', color: '#9ca3af', fontSize: '0.85rem' }}>{new Date(c.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: '14px 16px', color: 'white', fontWeight: 600, textTransform: 'capitalize', fontSize: '0.875rem' }}>{c.disruptionType}</td>
                        <td style={{ padding: '14px 16px', color: '#9ca3af', fontSize: '0.85rem' }}>{c.triggerValue}</td>
                        <td style={{ padding: '14px 16px', color: '#9ca3af', fontSize: '0.85rem' }}>{c.lostHours}h</td>
                        <td style={{ padding: '14px 16px', color: '#a78bfa', fontWeight: 700 }}>₹{c.payoutAmount}</td>
                        <td style={{ padding: '14px 16px' }}><StatusBadge status={c.fraudFlag || 'SAFE'} /></td>
                        <td style={{ padding: '14px 16px' }}><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="fade-in-up">
            <div className="glass" style={{ borderRadius: '20px', padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '18px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, color: 'white' }}>
                  {worker.name.charAt(0)}
                </div>
                <div>
                  <h2 style={{ color: 'white', fontWeight: 700, fontSize: '1.2rem' }}>{worker.name}</h2>
                  <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>{worker.email}</p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Phone', value: worker.phone },
                  { label: 'City', value: worker.city },
                  { label: 'Platform', value: worker.deliveryPlatform },
                  { label: 'Working Zone', value: worker.workingZone },
                  { label: 'Daily Income', value: `₹${worker.averageDailyIncome}` },
                  { label: 'UPI ID', value: worker.upiId },
                  { label: 'Risk Score', value: `${worker.riskScore?.toFixed(1)} / 100` },
                  { label: 'Member Since', value: new Date(worker.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) }
                ].map(({ label, value }) => (
                  <div key={label} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p style={{ color: '#6b7280', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>{label}</p>
                    <p style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
