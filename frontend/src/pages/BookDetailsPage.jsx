import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, QrCode, Barcode, Heart, BookOpen, Send, CheckCircle, ArrowLeft, Brain } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import QrModal from '../components/QrModal';

const BookDetailsPage = () => {
  const { id } = useParams();
  const { user, isStudent } = useAuth();
  const { showToast } = useToast();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    setLoading(true);
    try {
      const [bookRes, revRes, recRes] = await Promise.all([
        api.get(`/books/public/${id}`),
        api.get(`/books/public/${id}/reviews`),
        api.get('/books/recommendations?limit=4')
      ]);

      if (bookRes.success) setBook(bookRes.data);
      if (revRes.success) setReviews(revRes.data || []);
      if (recRes.success) setRecommendations(recRes.data || []);
    } catch (err) {
      showToast('Error loading book details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to submit a review', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.post(`/books/${id}/reviews`, { rating, comment });
      if (res.success) {
        showToast('Review submitted successfully!', 'success');
        setComment('');
        fetchBookDetails();
      }
    } catch (err) {
      showToast(err.message || 'Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !book) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted">Loading book profile...</p>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <Link to="/catalog" className="btn btn-glass btn-sm mb-4 d-inline-flex align-items-center gap-2">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="row g-4">
        {/* Left Column: Book Cover & QR Code Tag */}
        <div className="col-lg-4">
          <div className="glass-card p-4 text-center">
            <img
              src={book.coverImage || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80'}
              alt={book.title}
              className="img-fluid rounded-3 shadow-md mb-4 object-fit-cover"
              style={{ maxHeight: '380px' }}
            />

            <div className="d-grid gap-2">
              <button onClick={() => setShowQrModal(true)} className="btn btn-primary-gradient d-flex align-items-center justify-content-center gap-2">
                <QrCode size={18} /> View Digital QR & Barcode Pass
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Book Metadata & Stock Status */}
        <div className="col-lg-8">
          <div className="glass-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="badge bg-primary-light text-primary px-3 py-2 rounded-pill fw-semibold">{book.categoryName}</span>
              {book.availabilityStatus === 'AVAILABLE' && <span className="badge-status badge-available">🟢 Available</span>}
              {book.availabilityStatus === 'FEW_LEFT' && <span className="badge-status badge-few">🟡 Few Left ({book.availableCopies} left)</span>}
              {book.availabilityStatus === 'OUT_OF_STOCK' && <span className="badge-status badge-out">🔴 Out of Stock</span>}
            </div>

            <h2 className="fw-bold mb-2">{book.title}</h2>
            <p className="text-muted lead mb-3">By <span className="fw-semibold text-main">{book.authorName}</span> | Publisher: {book.publisherName}</p>

            {/* Ratings Summary */}
            <div className="d-flex align-items-center gap-2 mb-4">
              <div className="d-flex align-items-center gap-1 text-warning">
                {Array(5).fill(0).map((_, i) => (
                  <Star key={i} size={18} className={i < Math.round(book.averageRating) ? 'fill-warning' : 'text-muted'} />
                ))}
              </div>
              <span className="fw-bold">{book.averageRating} / 5.0</span>
              <span className="text-muted small">({reviews.length} reviews)</span>
            </div>

            {/* Details Table Grid */}
            <div className="row g-3 p-3 bg-body rounded-3 mb-4 border border-secondary-subtle">
              <div className="col-6 col-sm-3">
                <div className="text-muted small">ISBN-13</div>
                <div className="fw-bold text-main">{book.isbn}</div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">Shelf Number</div>
                <div className="fw-bold text-primary">{book.shelfNumber || 'SHELF-A1-04'}</div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">Total Copies</div>
                <div className="fw-bold text-main">{book.totalCopies}</div>
              </div>
              <div className="col-6 col-sm-3">
                <div className="text-muted small">Language</div>
                <div className="fw-bold text-main">{book.language}</div>
              </div>
            </div>

            <h5 className="fw-bold mb-2">Description</h5>
            <p className="text-muted mb-4">{book.description || 'No description available for this volume.'}</p>
          </div>
        </div>
      </div>

      {/* Reviews & Moderated Ratings Section */}
      <section className="mt-5">
        <div className="glass-card p-4 mb-4">
          <h4 className="fw-bold mb-4">Student Reviews & Community Ratings</h4>

          {/* Submit Review Form */}
          {user && (
            <form onSubmit={handleReviewSubmit} className="mb-4 p-3 bg-body rounded-3 border border-secondary-subtle">
              <h6 className="fw-bold mb-2">Write a Review</h6>
              <div className="mb-3 d-flex align-items-center gap-2">
                <span className="small fw-semibold">Your Rating:</span>
                {[1, 2, 3, 4, 5].map((num) => (
                  <Star
                    key={num}
                    size={22}
                    className={`cursor-pointer ${num <= rating ? 'text-warning fill-warning' : 'text-muted'}`}
                    onClick={() => setRating(num)}
                  />
                ))}
              </div>
              <div className="mb-3">
                <textarea
                  className="form-control bg-transparent border-secondary-subtle"
                  rows="3"
                  placeholder="Share your thoughts about this book..."
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                ></textarea>
              </div>
              <button type="submit" disabled={submittingReview} className="btn btn-primary-gradient btn-sm fw-semibold d-inline-flex align-items-center gap-2">
                <Send size={14} /> Submit Review
              </button>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length > 0 ? (
            <div className="d-flex flex-column gap-3">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-3 bg-body rounded-3 border-start border-3 border-primary">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <span className="fw-bold text-main">{rev.userName}</span>
                    <div className="d-flex align-items-center gap-1 text-warning">
                      {Array(rev.rating).fill(0).map((_, i) => (
                        <Star key={i} size={14} className="fill-warning" />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted small mb-0">{rev.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted mb-0">No reviews submitted yet. Be the first to review!</p>
          )}
        </div>
      </section>

      {/* AI Personalized Recommendations Carousel */}
      {recommendations.length > 0 && (
        <section className="mt-5">
          <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <Brain className="text-warning" size={24} /> AI Recommended Next Reads
          </h4>
          <div className="row g-4">
            {recommendations.slice(0, 4).map((rec) => (
              <div className="col-md-3" key={rec.id}>
                <div className="glass-card p-3 h-100">
                  <img src={rec.coverImage} alt={rec.title} className="rounded-3 w-100 mb-2 object-fit-cover" style={{ height: '140px' }} />
                  <h6 className="fw-bold text-truncate mb-1">{rec.title}</h6>
                  <p className="text-muted small mb-2 text-truncate">{rec.authorName}</p>
                  <Link to={`/books/${rec.id}`} className="btn btn-glass btn-sm w-100 fw-semibold">View Book</Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {showQrModal && <QrModal book={book} onClose={() => setShowQrModal(false)} />}
    </div>
  );
};

export default BookDetailsPage;
