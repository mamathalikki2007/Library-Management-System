import React, { useEffect, useState } from 'react';
import { Bell, Plus, Trash2, Send } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const AdminAnnouncementsPage = () => {
  const { showToast } = useToast();
  const [announcements, setAnnouncements] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements/public');
      if (res.success) setAnnouncements(res.data || []);
    } catch (err) {
      showToast('Error loading announcements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/announcements', { title, content, priority });
      if (res.success) {
        showToast('Announcement broadcasted to all students!', 'success');
        setTitle('');
        setContent('');
        fetchAnnouncements();
      }
    } catch (err) {
      showToast('Publish failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/announcements/${id}`);
      if (res.success) {
        showToast('Announcement deleted', 'success');
        fetchAnnouncements();
      }
    } catch (err) {
      showToast('Delete failed', 'error');
    }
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
              <Bell className="text-primary" size={26} /> Broadcast Library Announcements
            </h3>
            <p className="text-muted small mb-4">Author dismissible announcements displayed across student dashboards and catalog headers</p>

            <form onSubmit={handlePublish} className="mb-4 p-3 bg-body rounded-3">
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label small fw-bold">Announcement Title</label>
                  <input type="text" className="form-control" placeholder="Extended Reading Hours..." required value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-bold">Priority Level</label>
                  <select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="NORMAL">NORMAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-bold">Content Message</label>
                  <textarea className="form-control" rows="3" required value={content} onChange={(e) => setContent(e.target.value)}></textarea>
                </div>
              </div>
              <button type="submit" className="btn btn-primary-gradient mt-3 fw-semibold d-inline-flex align-items-center gap-2">
                <Send size={16} /> Broadcast Announcement
              </button>
            </form>
          </div>

          <div className="glass-card p-4">
            <h5 className="fw-bold mb-3">Published Announcements</h5>
            {announcements.length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {announcements.map((a) => (
                  <div key={a.id} className="p-3 bg-body rounded-3 border-start border-4 border-primary d-flex align-items-center justify-content-between">
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="fw-bold text-main">{a.title}</span>
                        <span className={`badge ${a.priority === 'URGENT' ? 'bg-danger' : 'bg-primary'} text-white`}>{a.priority}</span>
                      </div>
                      <p className="text-muted small mb-0">{a.content}</p>
                    </div>
                    <button onClick={() => handleDelete(a.id)} className="btn btn-glass btn-sm text-danger" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">No active announcements.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnnouncementsPage;
