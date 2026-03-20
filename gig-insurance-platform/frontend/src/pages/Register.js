import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { workerAPI } from '../services/api';

const CITIES = ['Mumbai', 'Bangalore', 'Delhi', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune'];
const ZONES = ['North', 'South', 'East', 'West', 'Central'];
const PLATFORMS = ['Swiggy', 'Zomato', 'Dunzo', 'Blinkit', 'Zepto'];

export default function Register() {
  const [form, setForm] = useState({
    name: '', phone: '', email: '', password: '',
    city: '', deliveryPlatform: '', workingZone: '',
    averageDailyIncome: '', upiId: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await workerAPI.register({ ...form, averageDailyIncome: Number(form.averageDailyIncome) });
      localStorage.setItem('workerToken', res.data.token);
      localStorage.setItem('workerId', res.data.worker._id);
      localStorage.setItem('workerData', JSON.stringify(res.data.worker));
      setMessage({ text: '✅ Registration successful! Redirecting...', type: 'success' });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setMessage({ text: err.response?.data?.error || 'Registration failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px',
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px', color: 'white', fontSize: '0.9rem', outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box'
  };
  const selectStyle = { ...inputStyle, appearance: 'none' };
  const labelStyle = { display: 'block', color: '#9ca3af', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.4rem' };

  const Field = ({ label, children }) => (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '2rem 1rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
      <div style={{ position: 'fixed', top: '10%', right: '5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(124,58,237,0.09) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: '640px', position: 'relative', zIndex: 10 }} className="fade-in-up">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '16px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', boxShadow: '0 0 40px rgba(124,58,237,0.45)', marginBottom: '1rem' }}>
            <svg width="28" height="28" fill="none" stroke="white" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h1 className="gradient-text" style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '0.25rem' }}>Join InsureGig</h1>
          <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Protect your income with AI-powered parametric insurance</p>
        </div>

        <div className="glass" style={{ borderRadius: '24px', padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <Field label="Full Name">
                <input style={inputStyle} placeholder="Rajesh Kumar" value={form.name} onChange={e => set('name', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
              <Field label="Phone Number">
                <input style={inputStyle} type="tel" placeholder="9876543210" value={form.phone} onChange={e => set('phone', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <Field label="Email Address">
                <input style={inputStyle} type="email" placeholder="rajesh@example.com" value={form.email} onChange={e => set('email', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <Field label="Password">
                <input style={inputStyle} type="password" placeholder="Create a strong password" value={form.password} onChange={e => set('password', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <Field label="City">
                <select style={selectStyle} value={form.city} onChange={e => set('city', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                  <option value="" style={{ background: '#0f0f23' }}>Select City</option>
                  {CITIES.map(c => <option key={c} value={c} style={{ background: '#0f0f23' }}>{c}</option>)}
                </select>
              </Field>
              <Field label="Working Zone">
                <select style={selectStyle} value={form.workingZone} onChange={e => set('workingZone', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                  <option value="" style={{ background: '#0f0f23' }}>Select Zone</option>
                  {ZONES.map(z => <option key={z} value={z} style={{ background: '#0f0f23' }}>{z}</option>)}
                </select>
              </Field>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <Field label="Delivery Platform">
                <select style={selectStyle} value={form.deliveryPlatform} onChange={e => set('deliveryPlatform', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}>
                  <option value="" style={{ background: '#0f0f23' }}>Select Platform</option>
                  {PLATFORMS.map(p => <option key={p} value={p} style={{ background: '#0f0f23' }}>{p}</option>)}
                </select>
              </Field>
              <Field label="Avg Daily Income (₹)">
                <input style={inputStyle} type="number" placeholder="800" min="100" max="5000" value={form.averageDailyIncome} onChange={e => set('averageDailyIncome', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <Field label="UPI ID">
                <input style={inputStyle} placeholder="rajesh@paytm" value={form.upiId} onChange={e => set('upiId', e.target.value)} required
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,58,237,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,58,237,0.15)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; }} />
              </Field>
            </div>

            {message.text && (
              <div style={{ padding: '12px 16px', borderRadius: '12px', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 500,
                background: message.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                border: `1px solid ${message.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                color: message.type === 'success' ? '#34d399' : '#f87171'
              }}>
                {message.text}
              </div>
            )}

            <button type="submit" disabled={loading}
              style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 700, fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 0 35px rgba(124,58,237,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              {loading ? <><div className="spin" style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />Registering...</> : 'Register & Get Coverage'}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
            <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
              Already registered?{' '}
              <Link to="/login" style={{ color: '#a78bfa', fontWeight: 600, textDecoration: 'none' }}>Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
