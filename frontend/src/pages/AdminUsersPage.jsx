import React, { useEffect, useState } from 'react';
import { Users, CheckCircle, XCircle, Shield } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const AdminUsersPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      if (res.success) setUsers(res.data || []);
    } catch (err) {
      showToast('Error loading users list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const res = await api.patch(`/users/${userId}/status`, { status: newStatus });
      if (res.success) {
        showToast(`User status updated to ${newStatus}`, 'success');
        fetchUsers();
      }
    } catch (err) {
      showToast('Failed to update user status', 'error');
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
              <Users className="text-primary" size={26} /> Student & User Accounts
            </h3>
            <p className="text-muted small mb-4">View registrations, department details, student ID cards, and manage approval status</p>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle glass-card">
                  <thead className="table-light">
                    <tr>
                      <th>User</th>
                      <th>Department & Student ID</th>
                      <th>Roles</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img src={u.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'} className="rounded-circle object-fit-cover" width="36" height="36" alt="" />
                            <div>
                              <div className="fw-bold text-main">{u.name}</div>
                              <div className="text-muted small">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="small fw-semibold">{u.department || 'N/A'}</div>
                          <div className="text-muted small">ID: {u.studentIdCard || 'N/A'}</div>
                        </td>
                        <td>
                          {u.roles?.map(r => (
                            <span key={r} className="badge bg-primary-light text-primary me-1">{r.replace('ROLE_', '')}</span>
                          ))}
                        </td>
                        <td>
                          <span className={`badge ${u.status === 'APPROVED' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} fw-bold`}>
                            {u.status}
                          </span>
                        </td>
                        <td>
                          {u.status !== 'APPROVED' ? (
                            <button onClick={() => handleStatusChange(u.id, 'APPROVED')} className="btn btn-sm btn-success fw-semibold me-1">
                              <CheckCircle size={14} /> Approve
                            </button>
                          ) : (
                            <button onClick={() => handleStatusChange(u.id, 'REJECTED')} className="btn btn-sm btn-glass text-danger fw-semibold">
                              <XCircle size={14} /> Revoke Access
                            </button>
                          )}
                        </td>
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

export default AdminUsersPage;
