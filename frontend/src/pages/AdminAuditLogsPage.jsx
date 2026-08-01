import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const AdminAuditLogsPage = () => {
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dashboard/audit-logs');
      if (res.success) setLogs(res.data || []);
    } catch (err) {
      showToast('Error loading audit logs', 'error');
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
          <div className="glass-card p-4">
            <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <Activity className="text-primary" size={26} /> Security Audit Activity Logs
            </h3>
            <p className="text-muted small mb-4">Complete immutable trail of user authentication, book issue/returns, and admin operations</p>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle glass-card">
                  <thead className="table-light">
                    <tr>
                      <th>Timestamp</th>
                      <th>User / Email</th>
                      <th>Action</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td className="small text-muted">{new Date(log.createdAt).toLocaleString()}</td>
                        <td className="fw-semibold small">{log.userEmail || 'SYSTEM'}</td>
                        <td><span className="badge bg-primary-light text-primary">{log.action}</span></td>
                        <td className="small">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuditLogsPage;
