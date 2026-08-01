import React, { useEffect, useState } from 'react';
import { Layers, Plus, Trash2, UserCheck, BookOpen, Building } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const AdminPanelPage = () => {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('categories'); // categories, authors, publishers
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [descOrBio, setDescOrBio] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [catRes, authRes, pubRes] = await Promise.all([
        api.get('/categories'),
        api.get('/authors'),
        api.get('/publishers')
      ]);

      if (catRes.success) setCategories(catRes.data || []);
      if (authRes.success) setAuthors(authRes.data || []);
      if (pubRes.success) setPublishers(pubRes.data || []);
    } catch (err) {
      showToast('Error loading management data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      let endpoint = activeTab;
      let body = { name };
      if (activeTab === 'categories') body.description = descOrBio;
      if (activeTab === 'authors') body.biography = descOrBio;
      if (activeTab === 'publishers') body.address = descOrBio;

      const res = await api.post(`/${endpoint}`, body);
      if (res.success) {
        showToast(`Created new ${activeTab.slice(0, -1)}!`, 'success');
        setName('');
        setDescOrBio('');
        fetchAllData();
      }
    } catch (err) {
      showToast('Creation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/${activeTab}/${id}`);
      if (res.success) {
        showToast(`Deleted item`, 'success');
        fetchAllData();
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
          <div className="glass-card p-4">
            
            {/* Header Tabs */}
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
              <div>
                <h3 className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <Layers className="text-primary" size={26} /> Admin Taxonomy & Entity Panel
                </h3>
                <p className="text-muted small mb-0">Manage Book Categories, Authors, and Publishing Houses</p>
              </div>

              <div className="btn-group glass-card p-1">
                <button
                  onClick={() => setActiveTab('categories')}
                  className={`btn btn-sm ${activeTab === 'categories' ? 'btn-primary-gradient' : 'btn-glass'}`}
                >
                  Categories ({categories.length})
                </button>
                <button
                  onClick={() => setActiveTab('authors')}
                  className={`btn btn-sm ${activeTab === 'authors' ? 'btn-primary-gradient' : 'btn-glass'}`}
                >
                  Authors ({authors.length})
                </button>
                <button
                  onClick={() => setActiveTab('publishers')}
                  className={`btn btn-sm ${activeTab === 'publishers' ? 'btn-primary-gradient' : 'btn-glass'}`}
                >
                  Publishers ({publishers.length})
                </button>
              </div>
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleCreate} className="mb-4 p-3 bg-body rounded-3">
              <h6 className="fw-bold mb-3">Add New {activeTab.slice(0, -1).toUpperCase()}</h6>
              <div className="row g-3">
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Name / Title"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder={activeTab === 'publishers' ? 'Address' : 'Description / Biography'}
                    value={descOrBio}
                    onChange={(e) => setDescOrBio(e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <button type="submit" className="btn btn-primary-gradient w-100 fw-semibold">
                    <Plus size={16} /> Save
                  </button>
                </div>
              </div>
            </form>

            {/* Data Table */}
            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle glass-card">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>{activeTab === 'publishers' ? 'Address' : 'Description / Bio'}</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(activeTab === 'categories' ? categories : activeTab === 'authors' ? authors : publishers).map((item) => (
                      <tr key={item.id}>
                        <td className="fw-bold">#{item.id}</td>
                        <td className="fw-semibold text-main">{item.name}</td>
                        <td className="text-muted small">{item.description || item.biography || item.address || 'N/A'}</td>
                        <td>
                          <button onClick={() => handleDelete(item.id)} className="btn btn-glass btn-sm text-danger" title="Delete">
                            <Trash2 size={16} />
                          </button>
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

export default AdminPanelPage;
