import axios from "axios";

const API = axios.create({
  baseURL: "/api",
  timeout: 10000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

// Auth
export const login = (data) => API.post("/auth/login", data);
export const register = (data) => API.post("/auth/register", data);
export const getMe = () => API.get("/auth/me");

// Movies
export const getMovies = (params) => API.get("/movies", { params });
export const getMovie = (id) => API.get(`/movies/${id}`);
export const createMovie = (data) => API.post("/movies", data);
export const updateMovie = (id, data) => API.put(`/movies/${id}`, data);
export const deleteMovie = (id) => API.delete(`/movies/${id}`);
export const getGenres = () => API.get("/movies/genres");

// Reviews
export const getReviews = (movieId, params) =>
  API.get(`/movies/${movieId}/reviews`, { params });
export const createReview = (movieId, data) =>
  API.post(`/movies/${movieId}/reviews`, data);
export const updateReview = (id, data) => API.put(`/reviews/${id}`, data);
export const deleteReview = (id) => API.delete(`/reviews/${id}`);
export const toggleLike = (id) => API.post(`/reviews/${id}/like`);

// Users
export const getUser = (id) => API.get(`/users/${id}`);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const getWatchlist = (id, params) =>
  API.get(`/users/${id}/watchlist`, { params });
export const addToWatchlist = (userId, movieId) =>
  API.post(`/users/${userId}/watchlist`, { movie_id: movieId });
export const removeFromWatchlist = (userId, movieId) =>
  API.delete(`/users/${userId}/watchlist/${movieId}`);

export default API;
