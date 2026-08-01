import React from 'react';
import { Download, FileText, DollarSign, Calendar, Filter } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const ReportsPage = () => {
  const { showToast } = useToast();

  const downloadReport = (endpoint, filename) => {
    const token = localStorage.getItem('lms_token');
    fetch(`/api/v1/reports/${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`Report downloaded: ${filename}`, 'success');
    })
    .catch(() => showToast('Failed to download report', 'error'));
  };

  return (
    <div className="container-fluid py-4 px-lg-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <Sidebar />
        </div>

        <div className="col-lg-9">
          <div className="glass-card p-4 mb-4">
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <FileText className="text-primary" size={26} /> Monthly & Exportable Library Reports
            </h3>
            <p className="text-muted small mb-4">Generate and download official CSV/Excel audit reports for accounting and circulation records</p>

            <div className="row g-4">
              
              {/* Borrowing History Report Card */}
              <div className="col-md-6">
                <div className="glass-card p-4 h-100 border-start border-4 border-primary">
                  <div className="p-3 rounded-3 bg-primary-light text-primary d-inline-block mb-3">
                    <Calendar size={24} />
                  </div>
                  <h5 className="fw-bold mb-2">Borrowing & Circulation Report</h5>
                  <p className="text-muted small mb-4">Export complete borrowing history including student emails, issue dates, return status, and reading progress percentage.</p>
                  <button
                    onClick={() => downloadReport('borrows/csv', 'borrow_history_report.csv')}
                    className="btn btn-primary-gradient w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  >
                    <Download size={16} /> Download CSV / Excel Report
                  </button>
                </div>
              </div>

              {/* Fine Statement Report Card */}
              <div className="col-md-6">
                <div className="glass-card p-4 h-100 border-start border-4 border-warning">
                  <div className="p-3 rounded-3 bg-warning-subtle text-warning d-inline-block mb-3">
                    <DollarSign size={24} />
                  </div>
                  <h5 className="fw-bold mb-2">Overdue Fines & Revenue Statement</h5>
                  <p className="text-muted small mb-4">Export itemized fine statements detailing student accounts, per-day rate calculations, paid balances, and timestamps.</p>
                  <button
                    onClick={() => downloadReport('fines/csv', 'fines_statement_report.csv')}
                    className="btn btn-primary-gradient w-100 fw-semibold d-flex align-items-center justify-content-center gap-2"
                  >
                    <Download size={16} /> Download Fines Audit Statement
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
