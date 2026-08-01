import React, { useState } from 'react';
import { Mail, KeyRound, Lock, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const ForgotPasswordModal = ({ onClose }) => {
  const { showToast } = useToast();

  const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [simulatedOtpMsg, setSimulatedOtpMsg] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      showToast(res.message, 'success');
      setSimulatedOtpMsg(res.message);
      setStep(2);
    } catch (err) {
      showToast(err.message || 'Failed to send OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { email, otp, newPassword });
      showToast(res.message, 'success');
      onClose();
    } catch (err) {
      showToast(err.message || 'Reset failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content glass-card p-4 border-0">
          
          <div className="d-flex align-items-center justify-content-between pb-3 border-bottom border-secondary-subtle">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <KeyRound className="text-primary" size={20} /> Forgot Password
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body py-4">
            {step === 1 ? (
              <form onSubmit={handleSendOtp}>
                <p className="text-muted small mb-3">Enter your registered email address. We will issue an instant verification OTP code.</p>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">Registered Email</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Mail size={18} /></span>
                    <input
                      type="email"
                      className="form-control border-start-0 ps-0"
                      placeholder="student@library.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary-gradient w-100 mt-2 fw-semibold">
                  {loading ? 'Sending OTP...' : 'Send Verification OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                {simulatedOtpMsg && (
                  <div className="alert alert-info py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} /> {simulatedOtpMsg}
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label fw-semibold small">6-Digit OTP Code</label>
                  <input
                    type="text"
                    className="form-control text-center tracking-widest fw-bold text-primary"
                    placeholder="123456"
                    maxLength="6"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">New Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Lock size={18} /></span>
                    <input
                      type="password"
                      className="form-control border-start-0 ps-0"
                      placeholder="At least 6 characters"
                      required
                      minLength="6"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary-gradient w-100 mt-2 fw-semibold">
                  {loading ? 'Resetting Password...' : 'Reset Password & Login'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
