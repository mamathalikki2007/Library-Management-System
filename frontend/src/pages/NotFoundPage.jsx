import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="container py-5 text-center">
      <div className="glass-card p-5 mx-auto style={{ maxWidth: '540px' }}">
        <div className="display-1 fw-extrabold text-primary mb-3">404</div>
        <h3 className="fw-bold mb-2">Page Not Found</h3>
        <p className="text-muted mb-4">The shelf or page volume you are looking for has been moved or does not exist.</p>
        <Link to="/" className="btn btn-primary-gradient px-4 py-2 d-inline-flex align-items-center gap-2 fw-semibold">
          <ArrowLeft size={16} /> Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
