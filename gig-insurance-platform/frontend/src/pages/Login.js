import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { workerAPI, adminAPI } from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ identifier: '', password: '', role: 'worker' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const isAdmin = form.role === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isAdmin) {
        const res = await adminAPI.login({ username: form.identifier, password: form.password });
        localStorage.setItem('adminToken', res.data.token);
        localStorage.removeItem('workerToken');
        navigate('/admin/dashboard');
      } else {
        const res = await workerAPI.login({ phone: form.identifier, password: form.password });
        localStorage.setItem('workerToken', res.data.token);
        localStorage.setItem('workerId', res.data.worker._id);
        localStorage.setItem('workerData', JSON.stringify(res.data.worker));
        localStorage.removeItem('adminToken');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      {/* Background orbs */}
      <div style={{ position: 'fixed', top: '10%', left: '5%', width: '600px', height: '600px', background: `radial-gradient(circle, ${isAdmin ? 'rgba(220,38,38,0.08)' : 'rgba(124,58,237,0.09)'} 0%, transparent 70%)`, pointerEvents: 'none', transition: 'background 0.4s' }} />
      <div style={{ position: 'fixed', bottom: '5%', right: '5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 10 }} className="fade-in-up">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '72px', height: '72px', borderRadius: '20px',
            background: isAdmin ? 'linear-gradient(135deg, #dc2626, #7c3aed)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
            boxShadow: isAdmin ? '0 0 50px rgba(220,38,38,0.45)' : '0 0 50px rgba(124,58,237,0.5)',
            marginBottom: '1.25rem', transition: 'all 0.4s'
          }}>
            <svg width="36" height="36" fill="none" stroke="white" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 style={{
            fontSize: '2.4rem', fontWeight: 900, marginBottom: '0.25rem',
            background: isAdmin ? 'linear-gradient(135deg, #f87171, #a78bfa)' : 'linear-gradient(135deg, #a78bfa, #818cf8, #60a5fa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            transition: 'all 0.4s'
          }}>InsureGig</h1>
          <p style={{ color: '#6b7280', fontSize: '0.8rem', letterSpacing: '0.05em' }}>
            {isAdmin ? 'Admin Control Center · GuideWire' : 'AI-Powered Parametric Insurance'}
          </p>
        </div>

        <div className="glass" style={{ borderRadius: '24px', padding: '2rem' }}>
          {/* Role toggle */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '4px', marginBottom: '1.75rem', border: '1px solid rgba(255,255,255,0.06)' }}>
            {['worker', 'admin'].map(role => (
              <button key={role} type="button" onClick={() => { setForm(f => ({ ...f, role, identifier: '', password: '' })); setError(''); }}
                style={{
                  flex: 1, padding: '9px', borderRadius: '9px', border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.25s',
                  background: form.role === role
                    ? (role === 'admin' ? 'linear-gradient(135deg, #dc2626, #7c3aed)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)')
                    : 'transparent',
                  color: form.role === role ? 'white' : '#6b7280',
                  boxShadow: form.role === role ? '0 2px 12px rgba(124,58,237,0.3)' : 'none'
                }}>
                {role === 'worker' ? '🚴 Worker' : '🛡 Admin'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Identifier field */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', color: '#9ca3af', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                {isAdmin ? 'Username' : 'Phone Number'}
              </label>
              <input
                type={isAdmin ? 'text' : 'tel'}
                placeholder={isAdmin ? 'admin123' : '9876543210'}
                required
                value={form.identifier}
                onChange={e => setForm(f => ({ ...f, identifier: e.target.value }))}
                className="input-dark"
                onFocus={e => { e.target.style.borderColor = isAdmin ? 'rgba(220,38,38,0.5)' : 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = `0 0 0 3px ${isAdmin ? 'rgba(220,38,38,0.12)' : 'rgba(124,58,237,0.15)'}`; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Password field */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', color: '#9ca3af', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter password"
                  required
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-dark"
                  style={{ paddingRight: '48px' }}
                  onFocus={e => { e.target.style.borderColor = isAdmin ? 'rgba(220,38,38,0.5)' : 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = `0 0 0 3px ${isAdmin ? 'rgba(220,38,38,0.12)' : 'rgba(124,58,237,0.15)'}`; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }}
                />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 0 }}>
                  {showPass
                    ? <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    : <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  }
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', marginBottom: '1.25rem' }}>
                <svg width="16" height="16" fill="none" stroke="#f87171" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p style={{ color: '#f87171', fontSize: '0.8rem', margin: 0 }}>{error}</p>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px',
              background: isAdmin ? 'linear-gradient(135deg, #dc2626, #7c3aed)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              border: 'none', borderRadius: '12px', color: 'white', fontWeight: 700, fontSize: '0.95rem',
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              boxShadow: isAdmin ? '0 0 30px rgba(220,38,38,0.3)' : '0 0 30px rgba(124,58,237,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.3s'
            }}>
              {loading
                ? <><div className="spin" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />Signing in...</>
                : isAdmin ? '🔐 Access Admin Panel' : '🚀 Sign In'
              }
            </button>
          </form>

          {!isAdmin && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
              <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                New worker?{' '}
                <Link to="/register" style={{ color: '#a78bfa', fontWeight: 600, textDecoration: 'none' }}>Register here</Link>
              </p>
            </div>
          )}
        </div>

        <p style={{ textAlign: 'center', color: '#374151', fontSize: '0.7rem', marginTop: '1.5rem' }}>
          GuideWire Hackathon · InsureGig v2.0
        </p>
      </div>
    </div>
  );
}
