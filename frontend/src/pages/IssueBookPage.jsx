import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search, CheckCircle, QrCode } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const IssueBookPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      const [userRes, bookRes] = await Promise.all([
        api.get('/users'),
        api.get('/books/public/search?size=100')
      ]);
      if (userRes.success) {
        setStudents(userRes.data.filter(u => u.roles.includes('ROLE_STUDENT')));
      }
      if (bookRes.success) {
        setBooks(bookRes.data.content.filter(b => b.availableCopies > 0));
      }
    } catch (err) {
      showToast('Error loading issue form data', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedBookId) {
      showToast('Please select both a student and a book', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/borrows/issue', {
        userId: parseInt(selectedStudentId),
        bookId: parseInt(selectedBookId),
        days: parseInt(days)
      });
      if (res.success) {
        showToast('Book successfully issued to student!', 'success');
        navigate('/admin-dashboard');
      }
    } catch (err) {
      showToast(err.message || 'Issue failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4 px-lg-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <Sidebar />
        </div>

        <div className="col-lg-9">
          <div className="glass-card p-4 style={{ maxWidth: '680px' }}">
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <ArrowUpRight className="text-success" size={26} /> Issue Book Circulation Desk
            </h3>
            <p className="text-muted small mb-4">Assign catalog volumes to approved student accounts with automated due-date scheduling</p>

            <form onSubmit={handleSubmit}>
              
              {/* Select Student */}
              <div className="mb-4">
                <label className="form-label fw-bold small">Select Student Account</label>
                <select
                  className="form-select bg-body border-0 shadow-sm py-2"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Approved Student --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email}) - {s.department || 'CS'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Book */}
              <div className="mb-4">
                <label className="form-label fw-bold small">Select Book Volume (Available Stock)</label>
                <select
                  className="form-select bg-body border-0 shadow-sm py-2"
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Book Volume --</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.title} (ISBN: {b.isbn}) - [{b.availableCopies} available]
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration */}
              <div className="mb-4">
                <label className="form-label fw-bold small">Loan Duration (Days)</label>
                <input
                  type="number"
                  className="form-control bg-body border-0 shadow-sm"
                  min="1"
                  max="60"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  required
                />
                <div className="form-text small">Default loan period is 14 days.</div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary-gradient w-100 py-3 fw-semibold d-flex align-items-center justify-content-center gap-2">
                {loading ? 'Processing Issue...' : <><CheckCircle size={18} /> Confirm Book Loan Issue</>}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueBookPage;
