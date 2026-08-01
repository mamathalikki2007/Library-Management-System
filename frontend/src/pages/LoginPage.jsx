import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, KeyRound, BookOpen, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ForgotPasswordModal from '../components/ForgotPasswordModal';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    if (result.success) {
      showToast('Login successful! Welcome to AuraLib.', 'success');
      if (result.user?.roles?.includes('ROLE_ADMIN')) {
        navigate('/admin-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } else {
      showToast(result.message || 'Login failed', 'error');
    }
    setLoading(false);
  };

  const fillDemoAdmin = () => {
    setEmail('admin@library.com');
    setPassword('Admin@123');
  };

  const fillDemoStudent = () => {
    setEmail('student@library.com');
    setPassword('Student@123');
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="glass-card p-4 p-md-5">
            
            <div className="text-center mb-4">
              <div className="p-3 rounded-circle bg-primary bg-gradient text-white d-inline-flex mb-3 shadow-md">
                <BookOpen size={28} />
              </div>
              <h3 className="fw-bold tracking-tight mb-1">Welcome Back</h3>
              <p className="text-muted small">Sign in to your AuraLib Library Account</p>
            </div>

            {/* Quick Demo Login Credentials Bar */}
            <div className="p-3 bg-body rounded-3 mb-4 border border-secondary-subtle">
              <div className="small fw-bold text-muted mb-2 text-center">🚀 Quick Demo Credentials (1-Click Fill)</div>
              <div className="d-flex gap-2">
                <button type="button" onClick={fillDemoAdmin} className="btn btn-glass btn-sm w-50 fw-semibold text-primary">
                  🔑 Admin Demo
                </button>
                <button type="button" onClick={fillDemoStudent} className="btn btn-glass btn-sm w-50 fw-semibold text-success">
                  🎓 Student Demo
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold small">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-body border-end-0"><Mail size={18} /></span>
                  <input
                    type="email"
                    className="form-control border-start-0 ps-0"
                    placeholder="name@library.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label fw-semibold small mb-0">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="btn btn-link p-0 small text-decoration-none"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="input-group">
                  <span className="input-group-text bg-body border-end-0"><Lock size={18} /></span>
                  <input
                    type="password"
                    className="form-control border-start-0 ps-0"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary-gradient w-100 py-3 mt-3 fw-bold d-flex align-items-center justify-content-center gap-2">
                {loading ? 'Authenticating...' : <><LogIn size={18} /> Sign In</>}
              </button>
            </form>

            <div className="text-center mt-4 pt-3 border-top border-secondary-subtle">
              <p className="text-muted small mb-0">
                Don't have an account? <Link to="/register" className="fw-bold text-primary text-decoration-none">Register as Student</Link>
              </p>
            </div>

          </div>
        </div>
      </div>

      {showForgotModal && <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />}
    </div>
  );
};

export default LoginPage;
