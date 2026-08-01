import React, { useEffect, useState } from 'react';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import BookCard from '../components/BookCard';

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    setLoading(true);
    try {
      const [wishRes, favRes] = await Promise.all([
        api.get('/books/wishlist'),
        api.get('/books/favorites')
      ]);
      if (wishRes.success) setWishlist(wishRes.data || []);
      if (favRes.success) setFavorites(favRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <Heart className="text-danger" size={24} /> Wishlist & Favorites
          </h2>
          <p className="text-muted small mb-0">Saved books and personal reading bookmarks</p>
        </div>
        <Link to="/catalog" className="btn btn-glass d-flex align-items-center gap-2">
          Explore Catalog <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
        </div>
      ) : wishlist.length > 0 ? (
        <div className="row g-4">
          {wishlist.map((book) => (
            <div className="col-md-3" key={book.id}>
              <BookCard book={book} />
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-5 text-center my-4">
          <Heart size={36} className="text-muted mb-2" />
          <h5 className="fw-bold">Your Wishlist is Empty</h5>
          <p className="text-muted small">Heart books in the catalog to save them to your personal reading list.</p>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
