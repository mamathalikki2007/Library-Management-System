import React, { useState } from 'react';
import { User, Mail, Phone, Building, ShieldCheck, Lock, Save, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password change state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await api.put('/users/profile', { name, phone, department, profileImage });
      if (res.success) {
        showToast('Profile updated successfully!', 'success');
        updateUserProfile({ name, phone, department, profileImage });
      }
    } catch (err) {
      showToast(err.message || 'Profile update failed', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangingPass(true);
    try {
      const res = await api.put('/users/change-password', { oldPassword, newPassword });
      if (res.success) {
        showToast('Password changed successfully!', 'success');
        setOldPassword('');
        setNewPassword('');
      }
    } catch (err) {
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '800px' }}>
      <h2 className="fw-bold mb-4">Account Profile & Settings</h2>

      <div className="row g-4">
        {/* Left Column: Avatar & Basic Info */}
        <div className="col-md-4 text-center">
          <div className="glass-card p-4">
            <div className="position-relative d-inline-block mb-3">
              <img
                src={profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                alt="Avatar"
                className="rounded-circle object-fit-cover shadow-md"
                width="120"
                height="120"
              />
            </div>
            <h5 className="fw-bold mb-1">{user?.name}</h5>
            <p className="text-muted small mb-2">{user?.email}</p>
            <span className="badge bg-primary-light text-primary px-3 py-1 rounded-pill fw-semibold">
              {user?.roles?.[0] || 'ROLE_STUDENT'}
            </span>
          </div>
        </div>

        {/* Right Column: Edit Forms */}
        <div className="col-md-8">
          
          {/* Edit Profile Form */}
          <div className="glass-card p-4 mb-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <User size={20} className="text-primary" /> Personal Information
            </h5>
            <form onSubmit={handleProfileSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <input type="text" className="form-control bg-body" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Phone Number</label>
                <input type="text" className="form-control bg-body" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Department / Faculty</label>
                <input type="text" className="form-control bg-body" value={department} onChange={(e) => setDepartment(e.target.value)} />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Profile Avatar Image URL</label>
                <input type="url" className="form-control bg-body" placeholder="https://..." value={profileImage} onChange={(e) => setProfileImage(e.target.value)} />
              </div>

              <button type="submit" disabled={updatingProfile} className="btn btn-primary-gradient fw-semibold d-inline-flex align-items-center gap-2">
                <Save size={16} /> Save Changes
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="glass-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Lock size={20} className="text-warning" /> Security & Password
            </h5>
            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Current Password</label>
                <input type="password" className="form-control bg-body" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">New Password</label>
                <input type="password" className="form-control bg-body" minLength="6" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>

              <button type="submit" disabled={changingPass} className="btn btn-glass fw-semibold">
                Update Password
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
