import React from 'react';
import { BookOpen, ShieldCheck, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="glass-nav py-4 mt-5">
      <div className="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-muted" style={{ fontSize: '0.875rem' }}>
        <div className="d-flex align-items-center gap-2">
          <div className="p-1 rounded-2 bg-primary text-white d-flex align-items-center justify-content-center" style={{ width: '24px', height: '24px' }}>
            <BookOpen size={14} />
          </div>
          <span className="fw-semibold text-main">AuraLib LMS &copy; 2026</span>
          <span className="badge bg-success-subtle text-success ms-2">🟢 System Operational</span>
        </div>
        
        <div className="d-flex align-items-center gap-4">
          <span>Production Ready Spring Boot 3 + React SPA</span>
          <span className="d-flex align-items-center gap-1"><ShieldCheck size={16} className="text-primary" /> JWT Encrypted</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
