import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, QrCode } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import { useToast } from '../context/ToastContext';

const AdminBooksPage = () => {
  const { showToast } = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [isbn, setIsbn] = useState('');
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [publisherName, setPublisherName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [totalCopies, setTotalCopies] = useState(3);
  const [shelfNumber, setShelfNumber] = useState('A1-01');
  const [coverImage, setCoverImage] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/books/public/search?size=100');
      if (res.success) setBooks(res.data.content || []);
    } catch (err) {
      showToast('Error loading books inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBook = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/books', {
        isbn,
        title,
        authorName,
        publisherName,
        categoryName,
        totalCopies: parseInt(totalCopies),
        shelfNumber,
        coverImage,
        description
      });
      if (res.success) {
        showToast('Book created successfully!', 'success');
        setShowModal(false);
        fetchBooks();
      }
    } catch (err) {
      showToast(err.message || 'Creation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        const res = await api.delete(`/books/${id}`);
        if (res.success) {
          showToast('Book deleted', 'success');
          fetchBooks();
        }
      } catch (err) {
        showToast('Delete failed', 'error');
      }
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
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h3 className="fw-bold mb-1">Book Inventory Management</h3>
                <p className="text-muted small mb-0">Add, edit, track copies, and print digital barcodes for shelf tagging</p>
              </div>
              <button onClick={() => setShowModal(true)} className="btn btn-primary-gradient d-flex align-items-center gap-2">
                <Plus size={18} /> Add New Book
              </button>
            </div>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle glass-card">
                  <thead className="table-light">
                    <tr>
                      <th>Title & ISBN</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Copies (Total/Avail)</th>
                      <th>Shelf</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <div className="fw-bold text-main">{b.title}</div>
                          <div className="text-muted small">ISBN: {b.isbn}</div>
                        </td>
                        <td className="small">{b.authorName}</td>
                        <td><span className="badge bg-primary-light text-primary">{b.categoryName}</span></td>
                        <td className="fw-bold text-center">{b.totalCopies} / <span className="text-success">{b.availableCopies}</span></td>
                        <td><code className="bg-body p-1 rounded small">{b.shelfNumber || 'A1'}</code></td>
                        <td>
                          <button onClick={() => handleDelete(b.id)} className="btn btn-sm btn-glass text-danger ms-1" title="Delete">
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

      {/* Add Book Modal */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content glass-card p-4 border-0">
              <div className="d-flex align-items-center justify-content-between pb-3 border-bottom border-secondary-subtle">
                <h5 className="modal-title fw-bold">Add New Catalog Book</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>

              <form onSubmit={handleCreateBook} className="py-3">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">ISBN-13</label>
                    <input type="text" className="form-control bg-body" placeholder="978-0132350884" required value={isbn} onChange={(e) => setIsbn(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Book Title</label>
                    <input type="text" className="form-control bg-body" placeholder="Clean Architecture" required value={title} onChange={(e) => setTitle(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Author Name</label>
                    <input type="text" className="form-control bg-body" placeholder="Robert C. Martin" required value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Publisher</label>
                    <input type="text" className="form-control bg-body" placeholder="Prentice Hall" value={publisherName} onChange={(e) => setPublisherName(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Category</label>
                    <input type="text" className="form-control bg-body" placeholder="Software Engineering" value={categoryName} onChange={(e) => setCategoryName(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Total Copies</label>
                    <input type="number" className="form-control bg-body" min="1" value={totalCopies} onChange={(e) => setTotalCopies(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Shelf Tag Number</label>
                    <input type="text" className="form-control bg-body" placeholder="SHELF-A1-04" value={shelfNumber} onChange={(e) => setShelfNumber(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Cover Image URL</label>
                    <input type="url" className="form-control bg-body" placeholder="https://..." value={coverImage} onChange={(e) => setCoverImage(e.target.value)} />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-bold">Description</label>
                    <textarea className="form-control bg-body" rows="3" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-top border-secondary-subtle d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-glass" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary-gradient fw-semibold">Save Book to Inventory</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBooksPage;
