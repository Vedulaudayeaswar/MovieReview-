import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { FiSearch, FiSliders } from "react-icons/fi";
import { getMovies, getGenres } from "../api";
import MovieCard from "../components/MovieCard";

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    genre: searchParams.get("genre") || "",
    year: searchParams.get("year") || "",
    sort: searchParams.get("sort") || "created_at",
    order: searchParams.get("order") || "desc",
    page: parseInt(searchParams.get("page")) || 1,
  });

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.genre) params.genre = filters.genre;
      if (filters.year) params.year = filters.year;
      params.sort = filters.sort;
      params.order = filters.order;
      params.page = filters.page;
      params.limit = 12;

      const res = await getMovies(params);
      setMovies(res.data.movies);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    getGenres()
      .then((res) => setGenres(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchMovies();
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== "created_at" && v !== "desc" && v !== 1) params[k] = v;
    });
    setSearchParams(params, { replace: true });
  }, [filters, fetchMovies, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key !== "page" ? 1 : value,
    }));
  };

  const years = [];
  for (let y = 2026; y >= 1970; y--) years.push(y);

  return (
    <div className="browse-page">
      <div className="section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1
            className="section-title"
            style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}
          >
            Browse Movies
          </h1>
          <p className="section-subtitle" style={{ marginBottom: "2rem" }}>
            Discover your next favorite film from our curated collection
          </p>

          {/* Search & Filters */}
          <div className="filter-bar">
            <div className="filter-search">
              <FiSearch size={16} style={{ color: "var(--text-muted)" }} />
              <input
                type="text"
                placeholder="Search by title, director, or cast..."
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
              />
            </div>
            <select
              className="filter-select"
              value={filters.sort + "_" + filters.order}
              onChange={(e) => {
                const [sort, order] = e.target.value.split("_");
                setFilters((prev) => ({ ...prev, sort, order, page: 1 }));
              }}
            >
              <option value="created_at_desc">Latest Added</option>
              <option value="release_year_desc">Newest First</option>
              <option value="release_year_asc">Oldest First</option>
              <option value="average_rating_desc">Top Rated</option>
              <option value="title_asc">A — Z</option>
              <option value="title_desc">Z — A</option>
            </select>
            <select
              className="filter-select"
              value={filters.year}
              onChange={(e) => updateFilter("year", e.target.value)}
            >
              <option value="">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Genre Chips */}
          {genres.length > 0 && (
            <div className="filter-chips">
              <button
                className={`filter-chip ${!filters.genre ? "active" : ""}`}
                onClick={() => updateFilter("genre", "")}
              >
                All Genres
              </button>
              {genres.map((g) => (
                <button
                  key={g}
                  className={`filter-chip ${filters.genre === g ? "active" : ""}`}
                  onClick={() =>
                    updateFilter("genre", filters.genre === g ? "" : g)
                  }
                >
                  {g}
                </button>
              ))}
            </div>
          )}

          {/* Results */}
          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
            </div>
          ) : movies.length === 0 ? (
            <div className="empty-state">
              <FiSearch size={48} />
              <h3>No movies found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.9rem",
                  marginBottom: "1.5rem",
                }}
              >
                Showing {movies.length} of {pagination.total} movies
              </p>
              <div className="movie-grid">
                {movies.map((movie, i) => (
                  <MovieCard key={movie.id} movie={movie} index={i} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilter("page", pagination.page - 1)}
                  >
                    Previous
                  </button>
                  {Array.from(
                    { length: Math.min(pagination.totalPages, 7) },
                    (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 7) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 4) {
                        pageNum = i + 1;
                      } else if (pagination.page >= pagination.totalPages - 3) {
                        pageNum = pagination.totalPages - 6 + i;
                      } else {
                        pageNum = pagination.page - 3 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          className={`pagination-btn ${pagination.page === pageNum ? "active" : ""}`}
                          onClick={() => updateFilter("page", pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    },
                  )}
                  <button
                    className="pagination-btn"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => updateFilter("page", pagination.page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
