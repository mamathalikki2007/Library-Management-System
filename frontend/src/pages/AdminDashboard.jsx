import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ArrowUpRight, AlertTriangle, DollarSign, Activity, TrendingUp, ShieldAlert } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, logsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/audit-logs')
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (logsRes.success) setAuditLogs(logsRes.data || []);
    } catch (err) {
      showToast('Error loading dashboard analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted">Loading live dashboard analytics...</p>
      </div>
    );
  }

  // Chart Data Configurations
  const trendChartData = {
    labels: Object.keys(stats.monthlyBorrowTrends || { Jan: 10, Feb: 15, Mar: 22, Apr: 30 }),
    datasets: [
      {
        label: 'Monthly Circulation Volume',
        data: Object.values(stats.monthlyBorrowTrends || { Jan: 10, Feb: 15, Mar: 22, Apr: 30 }),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.15)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const categoryChartData = {
    labels: Object.keys(stats.categoryDistribution || { Software: 5, AI: 3, Business: 2 }),
    datasets: [
      {
        data: Object.values(stats.categoryDistribution || { Software: 5, AI: 3, Business: 2 }),
        backgroundColor: ['#4f46e5', '#0d9488', '#f59e0b', '#ec4899', '#8b5cf6']
      }
    ]
  };

  return (
    <div className="container-fluid py-4 px-lg-4">
      <div className="row g-4">
        
        {/* Left Sidebar */}
        <div className="col-lg-3">
          <Sidebar />
        </div>

        {/* Main Dashboard Content */}
        <div className="col-lg-9">
          
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h2 className="fw-bold mb-1">Executive Admin Dashboard</h2>
              <p className="text-muted small mb-0">Real-time metrics, borrowing statistics, fine balances & audit trail</p>
            </div>
            <Link to="/issue-book" className="btn btn-primary-gradient d-flex align-items-center gap-2">
              <ArrowUpRight size={18} /> Issue New Book Pass
            </Link>
          </div>

          {/* Quick Metrics KPI Cards */}
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-md-3">
              <div className="glass-card p-3 d-flex align-items-center gap-3">
                <div className="p-3 rounded-3 bg-primary-light text-primary"><BookOpen size={24} /></div>
                <div>
                  <div className="text-muted small fw-semibold">Total Catalog</div>
                  <div className="h4 fw-bold mb-0">{stats.totalBooks}</div>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-md-3">
              <div className="glass-card p-3 d-flex align-items-center gap-3">
                <div className="p-3 rounded-3 bg-success-subtle text-success"><ArrowUpRight size={24} /></div>
                <div>
                  <div className="text-muted small fw-semibold">Active Loans</div>
                  <div className="h4 fw-bold mb-0">{stats.activeLoans}</div>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-md-3">
              <div className="glass-card p-3 d-flex align-items-center gap-3">
                <div className="p-3 rounded-3 bg-danger-subtle text-danger"><AlertTriangle size={24} /></div>
                <div>
                  <div className="text-muted small fw-semibold">Overdue Loans</div>
                  <div className="h4 fw-bold mb-0">{stats.overdueLoans}</div>
                </div>
              </div>
            </div>

            <div className="col-sm-6 col-md-3">
              <div className="glass-card p-3 d-flex align-items-center gap-3">
                <div className="p-3 rounded-3 bg-warning-subtle text-warning"><DollarSign size={24} /></div>
                <div>
                  <div className="text-muted small fw-semibold">Fines Collected</div>
                  <div className="h4 fw-bold mb-0">${stats.totalFinesCollected}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="glass-card p-4 h-100">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <TrendingUp className="text-primary" size={20} /> Borrow & Circulation Trends
                </h5>
                <div style={{ height: '260px' }}>
                  <Line data={trendChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="glass-card p-4 h-100 text-center">
                <h5 className="fw-bold mb-3">Category Breakdown</h5>
                <div style={{ height: '220px' }}>
                  <Doughnut data={categoryChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
              </div>
            </div>
          </div>

          {/* Low Stock Alerts & Recent Audit Activity Stream */}
          <div className="row g-4">
            {/* Low Stock Warning */}
            <div className="col-lg-6">
              <div className="glass-card p-4 h-100">
                <h5 className="fw-bold mb-3 text-warning d-flex align-items-center gap-2">
                  <ShieldAlert size={20} /> Low Inventory Alerts (&le;2 Copies)
                </h5>
                {stats.lowStockBooks.length > 0 ? (
                  <div className="d-flex flex-column gap-2">
                    {stats.lowStockBooks.map(b => (
                      <div key={b.id} className="d-flex align-items-center justify-content-between p-2 rounded-2 bg-body">
                        <div>
                          <div className="fw-bold text-main small">{b.title}</div>
                          <div className="text-muted small">ISBN: {b.isbn}</div>
                        </div>
                        <span className="badge bg-warning-subtle text-warning fw-bold">{b.availableCopies} left</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mb-0">All catalog books are adequately stocked.</p>
                )}
              </div>
            </div>

            {/* Audit Logs Stream */}
            <div className="col-lg-6">
              <div className="glass-card p-4 h-100">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <Activity className="text-primary" size={20} /> Audit Activity Trail
                </h5>
                <div className="d-flex flex-column gap-2 overflow-y-auto" style={{ maxHeight: '220px' }}>
                  {auditLogs.slice(0, 5).map(log => (
                    <div key={log.id} className="p-2 bg-body rounded-2 border-start border-3 border-primary">
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="fw-bold small text-primary">{log.action}</span>
                        <span className="text-muted small" style={{ fontSize: '0.7rem' }}>{new Date(log.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-muted small text-truncate">{log.details}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
