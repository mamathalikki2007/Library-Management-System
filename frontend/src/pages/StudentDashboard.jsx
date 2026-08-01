import React, { useEffect, useState } from 'react';
import { BookOpen, Clock, AlertTriangle, CheckCircle, RefreshCw, Heart, Sparkles, Sliders } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [borrows, setBorrows] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      const [borrowRes, wishRes] = await Promise.all([
        api.get('/borrows/my-history'),
        api.get('/books/wishlist')
      ]);
      if (borrowRes.success) setBorrows(borrowRes.data || []);
      if (wishRes.success) setWishlist(wishRes.data || []);
    } catch (err) {
      showToast('Error loading student dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProgressChange = async (recordId, newProgress) => {
    try {
      const res = await api.patch(`/borrows/${recordId}/progress`, { progress: newProgress });
      if (res.success) {
        showToast('Reading progress updated!', 'success');
        fetchStudentData();
      }
    } catch (err) {
      showToast('Failed to update progress', 'error');
    }
  };

  const handleRenew = async (recordId) => {
    try {
      const res = await api.post(`/borrows/renew/${recordId}`);
      if (res.success) {
        showToast(res.message, 'success');
        fetchStudentData();
      }
    } catch (err) {
      showToast(err.message || 'Renewal failed', 'error');
    }
  };

  const activeLoans = borrows.filter(b => b.status === 'ISSUED' || b.status === 'RENEWED');
  const pastLoans = borrows.filter(b => b.status === 'RETURNED');

  return (
    <div className="container py-4">
      
      {/* Student Welcome Header */}
      <div className="glass-card p-4 mb-4 bg-primary bg-gradient text-white border-0">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <span className="badge bg-white text-primary fw-bold mb-2">Student Portal</span>
            <h2 className="fw-bold mb-1">Welcome back, {user?.name}!</h2>
            <p className="mb-0 text-white-50">Department: {user?.department || 'Computer Science'} | ID: {user?.studentIdCard || 'CS-2025'}</p>
          </div>
          <div className="d-none d-md-block text-end">
            <div className="h3 fw-bold mb-0">{activeLoans.length}</div>
            <div className="small text-white-50">Active Book Loans</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left: Active Loans & Reading Progress Tracker */}
        <div className="col-lg-8">
          <div className="glass-card p-4 mb-4">
            <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <BookOpen className="text-primary" size={22} /> Active Borrowed Books ({activeLoans.length})
            </h4>

            {activeLoans.length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {activeLoans.map((item) => {
                  const isOverdue = new Date(item.dueDate) < new Date();
                  return (
                    <div key={item.id} className={`p-3 bg-body rounded-3 border-start border-4 ${isOverdue ? 'border-danger' : 'border-primary'}`}>
                      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                        
                        <div className="d-flex align-items-center gap-3">
                          <img src={item.bookCoverImage} alt={item.bookTitle} className="rounded-2 object-fit-cover" width="60" height="80" />
                          <div>
                            <h6 className="fw-bold mb-1">{item.bookTitle}</h6>
                            <p className="text-muted small mb-1">Issued: {item.issueDate} | <span className={isOverdue ? 'text-danger fw-bold' : 'text-primary fw-semibold'}>Due: {item.dueDate}</span></p>
                            {isOverdue && (
                              <span className="badge bg-danger-subtle text-danger fw-bold">
                                <AlertTriangle size={12} className="me-1" /> Overdue Fine: ${item.fineAmount}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Reading Progress Tracker Slider */}
                        <div className="d-flex flex-column gap-2 style={{ minWidth: '180px' }}">
                          <div className="d-flex align-items-center justify-content-between small">
                            <span className="text-muted fw-semibold">Reading Progress</span>
                            <span className="fw-bold text-primary">{item.readingProgress}%</span>
                          </div>
                          <input
                            type="range"
                            className="form-range"
                            min="0"
                            max="100"
                            value={item.readingProgress}
                            onChange={(e) => handleProgressChange(item.id, parseInt(e.target.value))}
                          />
                          <button onClick={() => handleRenew(item.id)} className="btn btn-glass btn-sm fw-semibold d-inline-flex align-items-center justify-content-center gap-1">
                            <RefreshCw size={14} /> Renew 7 Days
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted mb-0 py-3 text-center">You currently have no active book loans. Visit the catalog to borrow books!</p>
            )}
          </div>

          {/* Borrowing Timeline / History */}
          <div className="glass-card p-4">
            <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Clock className="text-muted" size={22} /> Loan History Timeline
            </h4>
            {pastLoans.length > 0 ? (
              <div className="timeline ps-3 border-start border-2 border-secondary-subtle">
                {pastLoans.map((history) => (
                  <div key={history.id} className="mb-3 position-relative ps-3">
                    <span className="position-absolute start-0 top-0 translate-middle-x p-1 rounded-circle bg-success text-white"></span>
                    <h6 className="fw-bold mb-0">{history.bookTitle}</h6>
                    <p className="text-muted small mb-0">Returned on {history.returnDate} | Issued: {history.issueDate}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted mb-0">No past borrowing history recorded yet.</p>
            )}
          </div>
        </div>

        {/* Right: Wishlist & Quick Stats */}
        <div className="col-lg-4">
          <div className="glass-card p-4 mb-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Heart className="text-danger" size={20} /> My Wishlist ({wishlist.length})
            </h5>
            {wishlist.length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {wishlist.slice(0, 4).map((w) => (
                  <div key={w.id} className="d-flex align-items-center gap-2 p-2 rounded-2 bg-body">
                    <img src={w.coverImage} alt={w.title} className="rounded object-fit-cover" width="40" height="50" />
                    <div className="overflow-hidden">
                      <div className="fw-semibold small text-truncate">{w.title}</div>
                      <div className="text-muted small text-truncate">{w.authorName}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">Your wishlist is empty.</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default StudentDashboard;
