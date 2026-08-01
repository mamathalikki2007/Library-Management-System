import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, Building, UserCheck, BookOpen } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [studentIdCard, setStudentIdCard] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name,
        email,
        password,
        phone,
        department,
        studentIdCard
      });
      if (res.success) {
        showToast('Registration successful! You can now log in.', 'success');
        navigate('/login');
      }
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="glass-card p-4 p-md-5">
            
            <div className="text-center mb-4">
              <div className="p-3 rounded-circle bg-primary bg-gradient text-white d-inline-flex mb-3 shadow-md">
                <BookOpen size={28} />
              </div>
              <h3 className="fw-bold tracking-tight mb-1">Student Registration</h3>
              <p className="text-muted small">Create your digital library account for instant borrowing access</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><User size={18} /></span>
                    <input type="text" className="form-control border-start-0 ps-0" placeholder="Sophia Martinez" required value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Mail size={18} /></span>
                    <input type="email" className="form-control border-start-0 ps-0" placeholder="sophia@university.edu" required value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Password</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Lock size={18} /></span>
                    <input type="password" className="form-control border-start-0 ps-0" placeholder="••••••••" required minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Phone Number</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Phone size={18} /></span>
                    <input type="text" className="form-control border-start-0 ps-0" placeholder="+1 555-0144" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Department / Program</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><Building size={18} /></span>
                    <input type="text" className="form-control border-start-0 ps-0" placeholder="Computer Science" value={department} onChange={(e) => setDepartment(e.target.value)} />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Student ID Card #</label>
                  <div className="input-group">
                    <span className="input-group-text bg-body border-end-0"><UserCheck size={18} /></span>
                    <input type="text" className="form-control border-start-0 ps-0" placeholder="CS-2025-0891" value={studentIdCard} onChange={(e) => setStudentIdCard(e.target.value)} />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary-gradient w-100 py-3 mt-4 fw-bold d-flex align-items-center justify-content-center gap-2">
                {loading ? 'Creating Account...' : 'Complete Student Registration'}
              </button>
            </form>

            <div className="text-center mt-4 pt-3 border-top border-secondary-subtle">
              <p className="text-muted small mb-0">
                Already registered? <Link to="/login" className="fw-bold text-primary text-decoration-none">Sign In Here</Link>
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
