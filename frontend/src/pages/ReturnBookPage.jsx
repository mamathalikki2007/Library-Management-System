import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, CheckCircle2, DollarSign, RefreshCw } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const ReturnBookPage = () => {
  const { showToast } = useToast();
  const [activeRecords, setActiveRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveBorrows();
  }, []);

  const fetchActiveBorrows = async () => {
    setLoading(true);
    try {
      const res = await api.get('/borrows/all');
      if (res.success) {
        setActiveRecords(res.data.filter(r => r.status === 'ISSUED' || r.status === 'RENEWED'));
      }
    } catch (err) {
      showToast('Error fetching active borrow records', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (recordId) => {
    try {
      const res = await api.post(`/borrows/return/${recordId}`);
      if (res.success) {
        showToast(res.message, 'success');
        fetchActiveBorrows();
      }
    } catch (err) {
      showToast(err.message || 'Return failed', 'error');
    }
  };

  return (
    <div className="container-fluid py-4 px-lg-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <Sidebar />
        </div>

        <div className="col-lg-9">
          <div className="glass-card p-4">
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <ArrowDownLeft className="text-warning" size={26} /> Book Return & Fine Desk
            </h3>
            <p className="text-muted small mb-4">Process returns, auto-calculate overdue fines ($0.50/day), and update inventory stock</p>

            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : activeRecords.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle glass-card">
                  <thead className="table-light">
                    <tr>
                      <th>Record ID</th>
                      <th>Student</th>
                      <th>Book Title</th>
                      <th>Issue Date</th>
                      <th>Due Date</th>
                      <th>Calculated Fine</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeRecords.map((r) => {
                      const isOverdue = new Date(r.dueDate) < new Date();
                      return (
                        <tr key={r.id}>
                          <td className="fw-bold">#REC-{r.id}</td>
                          <td>
                            <div className="fw-semibold text-main">{r.userName}</div>
                            <div className="text-muted small">{r.userEmail}</div>
                          </td>
                          <td>
                            <div className="fw-semibold text-main text-truncate" style={{ maxWidth: '200px' }}>{r.bookTitle}</div>
                            <div className="text-muted small">ISBN: {r.bookIsbn}</div>
                          </td>
                          <td>{r.issueDate}</td>
                          <td className={isOverdue ? 'text-danger fw-bold' : ''}>{r.dueDate}</td>
                          <td>
                            {r.fineAmount > 0 ? (
                              <span className="badge bg-danger-subtle text-danger fw-bold">${r.fineAmount}</span>
                            ) : (
                              <span className="text-muted small">$0.00</span>
                            )}
                          </td>
                          <td>
                            <button
                              onClick={() => handleReturn(r.id)}
                              className="btn btn-primary-gradient btn-sm fw-semibold d-inline-flex align-items-center gap-1"
                            >
                              <CheckCircle2 size={14} /> Process Return
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-muted">No active unreturned books at this time.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnBookPage;
