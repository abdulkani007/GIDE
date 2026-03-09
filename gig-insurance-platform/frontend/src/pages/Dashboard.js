import React, { useState, useEffect } from 'react';
import { workerAPI, policyAPI, claimAPI } from '../services/api';

const Dashboard = () => {
  const [worker, setWorker] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [claims, setClaims] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const workerId = localStorage.getItem('workerId');
    if (!workerId) {
      window.location.href = '/';
      return;
    }

    try {
      const workerRes = await workerAPI.getProfile(workerId);
      setWorker(workerRes.data);

      const policyRes = await policyAPI.getActive(workerId).catch(() => null);
      setPolicy(policyRes?.data || null);

      const claimsRes = await claimAPI.getWorkerClaims(workerId);
      setClaims(claimsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const activatePolicy = async () => {
    setLoading(true);
    try {
      await policyAPI.activate(worker._id);
      setMessage('Policy activated successfully!');
      loadData();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.error || 'Failed to activate policy'));
    } finally {
      setLoading(false);
    }
  };

  if (!worker) return (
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
          <h1 className="text-5xl font-bold gradient-text mb-2">Welcome, {worker.name}</h1>
          <p className="text-gray-400 text-lg">Manage your insurance coverage</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card p-8 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Profile</h2>
              <div className="px-4 py-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                <span className="text-purple-400 font-semibold">Risk Score: {worker.riskScore?.toFixed(1)}</span>
              </div>
            </div>
            <div className="space-y-3 text-gray-300">
              <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-gray-400">City</span>
                <span className="font-semibold text-white">{worker.city}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-gray-400">Platform</span>
                <span className="font-semibold text-white">{worker.deliveryPlatform}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-gray-400">Zone</span>
                <span className="font-semibold text-white">{worker.workingZone}</span>
              </div>
              <div className="flex justify-between p-3 bg-white/5 rounded-lg">
                <span className="text-gray-400">Daily Income</span>
                <span className="font-semibold text-white">₹{worker.averageDailyIncome}</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 rounded-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">Active Policy</h2>
            {policy ? (
              <div className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-green-400 font-semibold text-lg">Active Coverage</span>
                    <span className="px-3 py-1 bg-green-500/30 rounded-full text-green-300 text-sm uppercase">{policy.status}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Weekly Premium</p>
                      <p className="text-2xl font-bold text-white">₹{policy.weeklyPremium}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Coverage Limit</p>
                      <p className="text-2xl font-bold text-white">₹{policy.coverageLimit}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-gray-400">Start Date</p>
                    <p className="text-white font-semibold">{new Date(policy.startDate).toLocaleDateString()}</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-gray-400">End Date</p>
                    <p className="text-white font-semibold">{new Date(policy.endDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-10 h-10 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <p className="text-gray-400 mb-6">No active policy</p>
                <button onClick={activatePolicy} disabled={loading}
                  className="px-8 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-2xl hover:shadow-purple-500/50 transition-all transform hover:scale-105 disabled:opacity-50">
                  {loading ? 'Activating...' : 'Activate Weekly Coverage'}
                </button>
              </div>
            )}
            {message && (
              <div className={`mt-4 p-4 rounded-xl text-center font-semibold ${
                message.includes('successful') ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}>
                {message}
              </div>
            )}
          </div>
        </div>

        <div className="glass-card p-8 rounded-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Claims History</h2>
          {claims.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-400">No claims yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="p-4 text-left text-gray-400 font-semibold">Date</th>
                    <th className="p-4 text-left text-gray-400 font-semibold">Type</th>
                    <th className="p-4 text-left text-gray-400 font-semibold">Lost Hours</th>
                    <th className="p-4 text-left text-gray-400 font-semibold">Payout</th>
                    <th className="p-4 text-left text-gray-400 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map(claim => (
                    <tr key={claim._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4 text-gray-300">{new Date(claim.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 text-white font-semibold capitalize">{claim.disruptionType}</td>
                      <td className="p-4 text-gray-300">{claim.lostHours}h</td>
                      <td className="p-4 text-white font-bold">₹{claim.payoutAmount}</td>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
