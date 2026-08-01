import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, QrCode, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import QrModal from './QrModal';

const BookCard = ({ book }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please login to save books to your wishlist', 'error');
      return;
    }
    try {
      const res = await api.post(`/books/${book.id}/wishlist`);
      setIsWishlisted(res.data);
      showToast(res.message, 'success');
    } catch (err) {
      showToast('Failed to update wishlist', 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="badge-status badge-available">🟢 Available</span>;
      case 'FEW_LEFT':
        return <span className="badge-status badge-few">🟡 Few Left ({book.availableCopies})</span>;
      default:
        return <span className="badge-status badge-out">🔴 Out of Stock</span>;
    }
  };

  return (
    <>
      <div className="glass-card glass-card-hover h-100 p-3 d-flex flex-column justify-content-between position-relative overflow-hidden">
        
        {/* Availability Badge Top Left */}
        <div className="position-absolute top-0 start-0 m-3 z-2">
          {getStatusBadge(book.availabilityStatus)}
        </div>

        {/* Wishlist Button Top Right */}
        <button
          onClick={handleWishlistToggle}
          className="position-absolute top-0 end-0 m-3 border-0 bg-body rounded-circle p-2 shadow-sm z-2 cursor-pointer transition-all"
          title="Toggle Wishlist"
        >
          <Heart size={18} className={isWishlisted ? 'text-danger fill-danger' : 'text-muted'} />
        </button>

        {/* Book Cover Image */}
        <Link to={`/books/${book.id}`} className="text-decoration-none text-main">
          <div className="rounded-3 overflow-hidden mb-3 bg-secondary-subtle d-flex align-items-center justify-content-center" style={{ height: '220px' }}>
            <img
              src={book.coverImage || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80'}
              alt={book.title}
              className="w-100 h-100 object-fit-cover transition-all"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80';
              }}
            />
          </div>

          {/* Book Meta */}
          <div>
            <span className="badge bg-primary-light text-primary mb-2 fw-medium">{book.categoryName || 'General'}</span>
            <h5 className="fw-bold text-truncate mb-1">{book.title}</h5>
            <p className="text-muted small mb-2 text-truncate">By {book.authorName}</p>

            {/* Rating Stars */}
            <div className="d-flex align-items-center gap-1 mb-3">
              <Star size={16} className="text-warning fill-warning" />
              <span className="fw-bold small">{book.averageRating || 5.0}</span>
              <span className="text-muted small">({book.totalReviews || 12})</span>
            </div>
          </div>
        </Link>

        {/* Actions Footer */}
        <div className="d-flex align-items-center justify-content-between pt-2 border-top border-secondary-subtle mt-auto">
          <button
            onClick={() => setShowQrModal(true)}
            className="btn btn-glass btn-sm d-flex align-items-center gap-1"
            title="Scan QR Code / Barcode"
          >
            <QrCode size={16} className="text-primary" />
            <span className="small fw-semibold">QR Pass</span>
          </button>

          <Link to={`/books/${book.id}`} className="btn btn-primary-gradient btn-sm fw-semibold">
            View Details
          </Link>
        </div>
      </div>

      {showQrModal && <QrModal book={book} onClose={() => setShowQrModal(false)} />}
    </>
  );
};

export default BookCard;
