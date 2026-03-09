import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="glass-card sticky top-0 z-50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold gradient-text">InsureGig</h1>
          </div>
          <div className="flex space-x-2">
            <Link to="/" className={`px-6 py-2 rounded-lg transition-all ${
              location.pathname === '/' 
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg' 
                : 'text-gray-300 hover:text-white hover:bg-white/10'
            }`}>Register</Link>
            <Link to="/dashboard" className={`px-6 py-2 rounded-lg transition-all ${
              location.pathname === '/dashboard' 
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg' 
                : 'text-gray-300 hover:text-white hover:bg-white/10'
            }`}>Dashboard</Link>
            <Link to="/admin" className={`px-6 py-2 rounded-lg transition-all ${
              location.pathname === '/admin' 
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg' 
                : 'text-gray-300 hover:text-white hover:bg-white/10'
            }`}>Admin</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="App min-h-screen">
        <Navigation />
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
