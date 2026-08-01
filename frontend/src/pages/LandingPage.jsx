import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, QrCode, Brain, ShieldCheck, ArrowRight, BookOpen, Star, Zap, Award } from 'lucide-react';
import api from '../services/api';
import BookCard from '../components/BookCard';
import SkeletonCard from '../components/SkeletonCard';

const LandingPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLandingData();
  }, []);

  const fetchLandingData = async () => {
    setLoading(true);
    try {
      const [trendRes, annRes] = await Promise.all([
        api.get('/books/public/trending'),
        api.get('/announcements/public')
      ]);
      if (trendRes.success) setTrendingBooks(trendRes.data || []);
      if (annRes.success) setAnnouncements(annRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/catalog?query=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="container py-4">
      
      {/* Announcements Banner */}
      {announcements.length > 0 && (
        <div className="glass-card p-3 mb-4 border-start border-4 border-primary d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-primary text-white p-2 rounded-2"><Sparkles size={16} /></span>
            <div>
              <span className="fw-bold me-2 text-main">{announcements[0].title}:</span>
              <span className="text-muted small">{announcements[0].content}</span>
            </div>
          </div>
          <span className="text-muted small d-none d-md-inline">{new Date(announcements[0].createdAt).toLocaleDateString()}</span>
        </div>
      )}

      {/* Hero Banner Section */}
      <section className="glass-card p-5 mb-5 position-relative overflow-hidden">
        <div className="row align-items-center">
          <div className="col-lg-7">
            <span className="badge bg-primary-light text-primary px-3 py-2 rounded-pill fw-semibold mb-3">
              <Sparkles size={14} className="me-1" /> Next-Gen SaaS Library Platform
            </span>
            <h1 className="display-4 fw-extrabold tracking-tight mb-3">
              Discover, Borrow & Track Books with <span className="text-primary">AI Intelligence</span>
            </h1>
            <p className="lead text-muted mb-4 pe-lg-4">
              Seamless circulation, automated fine calculation, digital QR shelf tagging, and personalized recommendation engines designed for modern academic excellence.
            </p>

            {/* Smart Unified Search Bar */}
            <form onSubmit={handleSearchSubmit} className="glass-card p-2 d-flex align-items-center gap-2 mb-4 shadow-sm" style={{ maxWidth: '580px' }}>
              <Search className="ms-2 text-muted" size={20} />
              <input
                type="text"
                className="form-control border-0 bg-transparent text-main shadow-none"
                placeholder="Search by Title, Author, ISBN, Category..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary-gradient px-4 py-2 d-flex align-items-center gap-2 fw-semibold">
                Search <ArrowRight size={16} />
              </button>
            </form>

            <div className="d-flex align-items-center gap-4 text-muted small">
              <span className="d-flex align-items-center gap-1"><ShieldCheck size={16} className="text-success" /> JWT Security</span>
              <span className="d-flex align-items-center gap-1"><QrCode size={16} className="text-primary" /> Server QR Pass</span>
              <span className="d-flex align-items-center gap-1"><Brain size={16} className="text-warning" /> AI Recommendations</span>
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block text-center position-relative">
            <img
              src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=700&q=80"
              alt="Library Hero"
              className="img-fluid rounded-4 shadow-lg object-fit-cover"
              style={{ maxHeight: '380px' }}
            />
          </div>
        </div>
      </section>

      {/* Signature Features Showcase Grid */}
      <section className="mb-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-2">Engineered for Perfection</h2>
          <p className="text-muted">Signature SaaS features differentiating modern library management</p>
        </div>

        <div className="row g-4">
          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <div className="p-3 rounded-3 bg-primary-light text-primary d-inline-block mb-3">
                <QrCode size={24} />
              </div>
              <h5 className="fw-bold mb-2">QR Code & Barcode Pass</h5>
              <p className="text-muted small mb-0">Every book generates a scannable server-side QR & Code128 barcode for instant physical shelf tagging and quick mobile checkouts.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <div className="p-3 rounded-3 bg-warning-subtle text-warning d-inline-block mb-3">
                <Brain size={24} />
              </div>
              <h5 className="fw-bold mb-2">AI-Style Recommendation Engine</h5>
              <p className="text-muted small mb-0">Hybrid collaborative filtering and category affinity scoring tailor personalized book suggestions based on borrowing history.</p>
            </div>
          </div>

          <div className="col-md-4">
            <div className="glass-card p-4 h-100">
              <div className="p-3 rounded-3 bg-success-subtle text-success d-inline-block mb-3">
                <Zap size={24} />
              </div>
              <h5 className="fw-bold mb-2">Automatic Fine & Reading Tracker</h5>
              <p className="text-muted small mb-0">Real-time per-day overdue fine calculations, loan renewals, and page percentage reading progress trackers for students.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Books Carousel / Grid */}
      <section className="mb-5">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <Star className="text-warning fill-warning" size={24} /> Trending & Top Borrowed
            </h2>
            <p className="text-muted small mb-0">Popular books trending across departments this week</p>
          </div>
          <Link to="/catalog" className="btn btn-glass d-flex align-items-center gap-2">
            Explore Full Catalog <ArrowRight size={16} />
          </Link>
        </div>

        <div className="row g-4">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div className="col-md-3" key={i}><SkeletonCard /></div>
            ))
          ) : trendingBooks.length > 0 ? (
            trendingBooks.slice(0, 4).map((book) => (
              <div className="col-md-3" key={book.id}>
                <BookCard book={book} />
              </div>
            ))
          ) : (
            <div className="col-12 text-center py-4 text-muted">No trending books available yet</div>
          )}
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
