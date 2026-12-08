
const API_URL = "http://localhost:5000";

// Get the logged-in user's token
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// Handle API responses
const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Login user
export const loginUser = async (email, password) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse(response);
};

// Register a new user
export const registerUser = async (name, email, password) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  return handleResponse(response);
};

// Get trending movies
export const getTrendingMovies = async () => {
  const response = await fetch(`${API_URL}/movies/trending`);
  const data = await handleResponse(response);

  return data.movies;
};

// Save a movie to the user's account
export const saveMovie = async (tmdbId) => {
  const response = await fetch(`${API_URL}/movies/save`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ tmdbId }),
  });

  return handleResponse(response);
};

// Get all saved movies
export const getSavedMovies = async () => {
  const response = await fetch(`${API_URL}/movies`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// Get favorite movies
export const getFavoriteMovies = async () => {
  const response = await fetch(`${API_URL}/movies/favorites`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// Get watchlist movies
export const getWatchlistMovies = async () => {
  const response = await fetch(`${API_URL}/movies/watchlist`, {
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// Add or remove a movie from favorites
export const updateFavorite = async (tmdbId, isFavorite) => {
  const response = await fetch(
    `${API_URL}/movies/${tmdbId}/favorite`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ isFavorite }),
    }
  );

  return handleResponse(response);
};

// Add or remove a movie from watchlist
export const updateWatchlist = async (tmdbId, isWatchlisted) => {
  const response = await fetch(
    `${API_URL}/movies/${tmdbId}/watchlist`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ isWatchlisted }),
    }
  );

  return handleResponse(response);
};

// Get personalized recommendations
export const getPersonalizedRecommendations = async () => {
  const response = await fetch(
    `${API_URL}/movies/personalized-recommendations`,
    {
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(response);
};

// Search movies
export const searchMovies = async (title) => {
  const response = await fetch(
    `${API_URL}/movies/search?title=${encodeURIComponent(title)}`
  );

  return handleResponse(response);
};

// Get Worth Your Watch movies
export const getHiddenGems = async (page = 1, language = "") => {
  const params = new URLSearchParams({
    page: String(page),
  });

  if (language) {
    params.append("language", language);
  }

  const response = await fetch(
    `${API_URL}/movies/hidden-gems?${params.toString()}`
  );

  return handleResponse(response);
};
