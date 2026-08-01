import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, Sparkles } from 'lucide-react';
import api from '../services/api';
import BookCard from '../components/BookCard';
import SkeletonCard from '../components/SkeletonCard';

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState('grid');

  const categories = [
    { id: '', name: 'All Categories' },
    { id: '1', name: 'Software Engineering' },
    { id: '2', name: 'Data Science & AI' },
    { id: '3', name: 'Business & Innovation' },
    { id: '4', name: 'Physics & Cosmology' }
  ];

  useEffect(() => {
    fetchBooks();
  }, [query, selectedCategory, page]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/books/public/search', {
        params: {
          query: query || null,
          categoryId: selectedCategory || null,
          page: page,
          size: 12
        }
      });
      if (res.success && res.data) {
        setBooks(res.data.content || []);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (catId) => {
    setSelectedCategory(catId);
    setPage(0);
  };

  return (
    <div className="container py-4">
      
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Book Catalog</h2>
          <p className="text-muted small mb-0">Browse through thousands of textbooks, journals, and digital research works</p>
        </div>

        {/* View Mode Toggle */}
        <div className="d-flex align-items-center gap-2">
          <button
            className={`btn btn-sm ${viewMode === 'grid' ? 'btn-primary-gradient' : 'btn-glass'}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            <Grid size={18} />
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary-gradient' : 'btn-glass'}`}
            onClick={() => setViewMode('list')}
            title="List View"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Unified Search & Category Filter Pills */}
      <div className="glass-card p-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-6">
            <div className="position-relative">
              <Search className="position-absolute start-0 top-50 translate-middle-y ms-3 text-muted" size={18} />
              <input
                type="text"
                className="form-control ps-5 border-0 bg-body rounded-3"
                placeholder="Smart Search across Title, Author, ISBN, Publisher..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
              />
            </div>
          </div>

          <div className="col-lg-6">
            <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1">
              <Filter size={18} className="text-muted flex-shrink-0" />
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`btn btn-sm rounded-pill flex-shrink-0 px-3 fw-semibold transition-all ${
                    selectedCategory === cat.id ? 'btn-primary-gradient' : 'btn-glass'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="row g-4">
          {Array(8).fill(0).map((_, i) => (
            <div className="col-md-3" key={i}><SkeletonCard /></div>
          ))}
        </div>
      ) : books.length > 0 ? (
        <div className={viewMode === 'grid' ? "row g-4" : "d-flex flex-column gap-3"}>
          {books.map((book) => (
            <div className={viewMode === 'grid' ? "col-md-3" : "w-100"} key={book.id}>
              <BookCard book={book} />
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card p-5 text-center my-4">
          <Sparkles size={36} className="text-muted mb-2" />
          <h5 className="fw-bold">No books found matching your query</h5>
          <p className="text-muted small">Try searching with a different ISBN, author name, or clearing filters.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <button
            disabled={page === 0}
            onClick={() => setPage(prev => prev - 1)}
            className="btn btn-glass btn-sm px-3"
          >
            Previous
          </button>
          <span className="align-self-center small fw-semibold px-2">Page {page + 1} of {totalPages}</span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(prev => prev + 1)}
            className="btn btn-glass btn-sm px-3"
          >
            Next
          </button>
        </div>
      )}

    </div>
  );
};

export default CatalogPage;
