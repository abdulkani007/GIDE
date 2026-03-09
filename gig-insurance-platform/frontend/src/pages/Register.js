import React, { useState } from 'react';
import { workerAPI } from '../services/api';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', city: '', deliveryPlatform: '',
    workingZone: '', averageDailyIncome: '', upiId: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await workerAPI.register(formData);
      setMessage('Registration successful! Redirecting...');
      localStorage.setItem('workerId', response.data.worker._id);
      setTimeout(() => window.location.href = '/dashboard', 2000);
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.error || 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen py-12 px-4 relative">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold gradient-text mb-3">Join InsureGig</h1>
          <p className="text-gray-400 text-lg">Protect your income with AI-powered insurance</p>
        </div>
        
        <div className="glass-card rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input name="name" placeholder="Full Name" onChange={handleChange} required
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
              <input name="phone" placeholder="Phone Number" onChange={handleChange} required
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
            </div>
            
            <input name="email" type="email" placeholder="Email Address" onChange={handleChange} required
              className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <select name="city" onChange={handleChange} required 
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all">
                <option value="" className="bg-gray-900">Select City</option>
                <option value="Mumbai" className="bg-gray-900">Mumbai</option>
                <option value="Bangalore" className="bg-gray-900">Bangalore</option>
                <option value="Delhi" className="bg-gray-900">Delhi</option>
                <option value="Chennai" className="bg-gray-900">Chennai</option>
                <option value="Kolkata" className="bg-gray-900">Kolkata</option>
                <option value="Hyderabad" className="bg-gray-900">Hyderabad</option>
                <option value="Pune" className="bg-gray-900">Pune</option>
              </select>
              
              <select name="workingZone" onChange={handleChange} required 
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all">
                <option value="" className="bg-gray-900">Working Zone</option>
                <option value="North" className="bg-gray-900">North</option>
                <option value="South" className="bg-gray-900">South</option>
                <option value="East" className="bg-gray-900">East</option>
                <option value="West" className="bg-gray-900">West</option>
                <option value="Central" className="bg-gray-900">Central</option>
              </select>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input name="deliveryPlatform" placeholder="Platform (Swiggy, Zomato)"
                onChange={handleChange} required 
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
              <input name="averageDailyIncome" type="number" placeholder="Daily Income (₹)"
                onChange={handleChange} required 
                className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
            </div>
            
            <input name="upiId" placeholder="UPI ID" onChange={handleChange} required
              className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all" />
            
            <button type="submit" disabled={loading}
              className="w-full p-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all transform hover:scale-[1.02] disabled:opacity-50">
              {loading ? 'Registering...' : 'Register Now'}
            </button>
          </form>
          
          {message && (
            <div className={`mt-6 p-4 rounded-xl text-center font-semibold ${
              message.includes('successful') ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
