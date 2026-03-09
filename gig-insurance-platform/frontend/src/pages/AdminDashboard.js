import React, { useState, useEffect } from 'react';
import { adminAPI, claimAPI } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const statsRes = await adminAPI.getDashboard();
      setStats(statsRes.data);

      const claimsRes = await claimAPI.getAll();
      setClaims(claimsRes.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const processPayout = async (claimId) => {
    setLoading(true);
    try {
      await claimAPI.processPayout(claimId);
      alert('Payout processed successfully!');
      loadData();
    } catch (error) {
      alert('Error processing payout');
    } finally {
      setLoading(false);
    }
  };

  if (!stats) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="glass-card p-8 rounded-2xl">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
        <p className="text-gray-400 mt-4">Loading...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-gray-400 text-lg">Monitor and manage the platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-card p-6 rounded-2xl group hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-blue-400 text-sm font-semibold">Total</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Workers</h3>
            <p className="text-4xl font-bold text-white">{stats.totalWorkers}</p>
          </div>
          
          <div className="glass-card p-6 rounded-2xl group hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-green-400 text-sm font-semibold">Active</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Policies</h3>
            <p className="text-4xl font-bold text-white">{stats.activePolicies}</p>
          </div>
          
          <div className="glass-card p-6 rounded-2xl group hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-purple-400 text-sm font-semibold">Collected</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Premiums</h3>
            <p className="text-4xl font-bold text-white">₹{stats.totalPremiumsCollected}</p>
          </div>
          
          <div className="glass-card p-6 rounded-2xl group hover:scale-105 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-orange-400 text-sm font-semibold">Paid</span>
            </div>
            <h3 className="text-gray-400 text-sm mb-1">Claims</h3>
            <p className="text-4xl font-bold text-white">₹{stats.totalClaimsPaid}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Fraud Alerts</h2>
              <span className="px-4 py-2 bg-red-500/20 rounded-lg border border-red-500/30 text-red-400 font-bold text-xl">
                {stats.fraudAlerts}
              </span>
            </div>
            <p className="text-gray-400">Suspicious claims detected</p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-2xl font-bold text-white mb-4">Recent Disruptions</h2>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {stats.recentDisruptions.slice(0, 5).map(d => (
                <div key={d._id} className="p-3 bg-white/5 rounded-lg flex justify-between items-center">
                  <div>
                    <span className="text-white font-semibold">{d.city}</span>
                    <span className="text-gray-400 text-sm ml-2">- {d.disruptionType}</span>
                  </div>
                  <span className="text-purple-400 font-bold">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card p-8 rounded-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">All Claims</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-4 text-left text-gray-400 font-semibold">Worker</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">City</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">Type</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">Payout</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">Fraud Score</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">Status</th>
                  <th className="p-4 text-left text-gray-400 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.map(claim => (
                  <tr key={claim._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-white font-semibold">{claim.workerId?.name}</td>
                    <td className="p-4 text-gray-300">{claim.workerId?.city}</td>
                    <td className="p-4 text-gray-300 capitalize">{claim.disruptionType}</td>
                    <td className="p-4 text-white font-bold">₹{claim.payoutAmount}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full font-bold ${
                        claim.fraudScore > 70 ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
                        claim.fraudScore > 30 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                        'bg-green-500/20 text-green-400 border border-green-500/30'
                      }`}>
                        {claim.fraudScore}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold uppercase ${
                        claim.status === 'paid' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                        claim.status === 'approved' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                        claim.status === 'rejected' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}>
                        {claim.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {claim.status === 'approved' && (
                        <button onClick={() => processPayout(claim._id)} disabled={loading}
                          className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg text-sm font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all transform hover:scale-105 disabled:opacity-50">
                          {loading ? 'Processing...' : 'Process Payout'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
