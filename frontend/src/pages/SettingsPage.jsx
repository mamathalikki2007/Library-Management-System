import React from 'react';
import { Moon, Sun, Bell, Shield, KeyRound } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="container py-4" style={{ maxWidth: '750px' }}>
      <h2 className="fw-bold mb-4">Application Preferences & Settings</h2>

      <div className="glass-card p-4 mb-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          {theme === 'dark' ? <Moon className="text-primary" size={20} /> : <Sun className="text-warning" size={20} />}
          Theme Display Language
        </h5>
        <div className="d-flex align-items-center justify-content-between p-3 bg-body rounded-3">
          <div>
            <div className="fw-bold text-main">Dark / Light Interface Mode</div>
            <div className="text-muted small">Current active theme: <span className="text-primary fw-semibold">{theme.toUpperCase()}</span></div>
          </div>
          <button onClick={toggleTheme} className="btn btn-primary-gradient px-3 py-2 fw-semibold">
            Switch to {theme === 'dark' ? 'Light Mode ☀️' : 'Dark Mode 🌙'}
          </button>
        </div>
      </div>

      <div className="glass-card p-4">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <Bell className="text-primary" size={20} /> Email Notifications & Due Reminders
        </h5>
        <div className="form-check form-switch mb-3">
          <input className="form-check-input" type="checkbox" id="dueSoon" defaultChecked />
          <label className="form-check-label fw-semibold" htmlFor="dueSoon">Email Due-Date Reminders (2 days before due date)</label>
        </div>
        <div className="form-check form-switch mb-3">
          <input className="form-check-input" type="checkbox" id="overdueAlert" defaultChecked />
          <label className="form-check-label fw-semibold" htmlFor="overdueAlert">Overdue Fine Alerts & Payment Receipts</label>
        </div>
        <div className="form-check form-switch">
          <input className="form-check-input" type="checkbox" id="announcements" defaultChecked />
          <label className="form-check-label fw-semibold" htmlFor="announcements">New Library Announcements Broadcast</label>
        </div>
      </div>

    </div>
  );
};

export default SettingsPage;
