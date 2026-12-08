import { useEffect, useRef, useState } from "react";
import "./App.css";
import Login from "./Login";
import Register from "./Register";

import {
  saveMovie,
  getSavedMovies,
  getFavoriteMovies,
  getWatchlistMovies,
  updateFavorite,
  updateWatchlist,
  getPersonalizedRecommendations,
  searchMovies,
  getHiddenGems,
} from "./api";

const API_URL = "http://localhost:5000";

const genres = [
  "All",
  "Action",
  "Comedy",
  "Drama",
  "Sci-Fi",
  "Thriller",
  "Romance",
];

function App() {
  // AUTHENTICATION

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [showRegister, setShowRegister] = useState(false);

  // MOVIE DATA

  const [trendingMovies, setTrendingMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);

  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingUpcoming, setLoadingUpcoming] = useState(true);

  const [trendingError, setTrendingError] = useState("");
  const [upcomingError, setUpcomingError] = useState("");

  // NAVIGATION

  const [activePage, setActivePage] = useState("home");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState("All");

  // SEARCH

  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const searchRequestId = useRef(0);

  // USER COLLECTIONS

  const [savedMovies, setSavedMovies] = useState([]);
  const [favoriteMovies, setFavoriteMovies] = useState([]);
  const [watchlistMovies, setWatchlistMovies] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  // RECOMMENDATIONS

  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsBasedOn, setRecommendationsBasedOn] =
    useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(false);
  const [recommendationsError, setRecommendationsError] = useState("");

  // WORTH YOUR WATCH

  const [hiddenGems, setHiddenGems] = useState([]);
  const [hiddenGemsLanguage, setHiddenGemsLanguage] = useState("");
  const [hiddenGemsPage, setHiddenGemsPage] = useState(1);
  const [hiddenGemsHasNextPage, setHiddenGemsHasNextPage] =
    useState(false);
  const [hiddenGemsLoading, setHiddenGemsLoading] = useState(false);
  const [hiddenGemsError, setHiddenGemsError] = useState("");

  // MOVIE CREDITS

  const [movieCredits, setMovieCredits] = useState([]);
  const [movieCrew, setMovieCrew] = useState([]);
  const [loadingCredits, setLoadingCredits] = useState(false);

  // SEE ALL CONTROLS

  const [showAllCast, setShowAllCast] = useState(false);
  const [showAllCrew, setShowAllCrew] = useState(false);

  const movieDetailsCache = useRef(new Map());

  // MESSAGES

  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // FETCH MOVIE DETAILS

  const fetchMovieDetails = async (tmdbId) => {
    if (!tmdbId) return null;

    const id = String(tmdbId);

    if (movieDetailsCache.current.has(id)) {
      return movieDetailsCache.current.get(id);
    }

    const request = (async () => {
      const response = await fetch(`${API_URL}/movies/tmdb/${id}`);

      if (!response.ok) {
        throw new Error("Could not load movie details.");
      }

      return response.json();
    })();

    movieDetailsCache.current.set(id, request);

    try {
      return await request;
    } catch (error) {
      movieDetailsCache.current.delete(id);
      throw error;
    }
  };

  // ENRICH MOVIE INFORMATION

  const enrichMovie = async (movie) => {
    if (!movie.tmdbId) return movie;

    try {
      const details = await fetchMovieDetails(movie.tmdbId);

      const spokenLanguages = (details.spoken_languages || [])
        .map((language) => language.english_name || language.name)
        .filter(Boolean);

      const originalLanguage =
        (details.spoken_languages || []).find(
          (language) =>
            language.iso_639_1 === details.original_language
        )?.english_name ||
        details.original_language ||
        "Not available";

      return {
        ...movie,
        year:
          movie.year ||
          (movie.releaseDate
            ? movie.releaseDate.slice(0, 4)
            : "Unknown"),
        genre:
          details.genres?.length > 0
            ? details.genres.map((genre) => genre.name)
            : movie.genre || [],
        backdrop: details.backdrop_path || movie.backdrop || "",
        overview: details.overview || movie.overview || "",
        originalLanguage,
        spokenLanguages,
      };
    } catch (error) {
      console.error("Movie enrichment error:", error);

      return {
        ...movie,
        year:
          movie.year ||
          (movie.releaseDate
            ? movie.releaseDate.slice(0, 4)
            : "Unknown"),
        genre: movie.genre || [],
        originalLanguage: "Not available",
        spokenLanguages: [],
      };
    }
  };

  const enrichMoviesWithGenres = async (movies) => {
    return Promise.all(movies.map((movie) => enrichMovie(movie)));
  };

  // IMAGE URLS

  const getPosterUrl = (poster) => {
    if (!poster) return "";
    if (poster.startsWith("http")) return poster;

    return `https://image.tmdb.org/t/p/w500/${poster}`;
  };

  const getBackdropUrl = (backdrop) => {
    if (!backdrop) return "";
    if (backdrop.startsWith("http")) return backdrop;

    return `https://image.tmdb.org/t/p/original/${backdrop}`;
  };

  // LOGOUT

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setShowRegister(false);

    setSavedMovies([]);
    setFavoriteMovies([]);
    setWatchlistMovies([]);

    setRecommendations([]);
    setRecommendationsBasedOn([]);

    setSearchResults([]);
    setSearchText("");

    setSelectedMovie(null);
    setActivePage("home");
  };

  // FETCH USER COLLECTIONS

  const fetchUserMovies = async () => {
    if (!localStorage.getItem("token")) return;

    setLoadingSaved(true);

    try {
      const [saved, favorites, watchlist] = await Promise.all([
        getSavedMovies(),
        getFavoriteMovies(),
        getWatchlistMovies(),
      ]);

      const savedList = Array.isArray(saved) ? saved : [];
      const favoriteList = Array.isArray(favorites) ? favorites : [];
      const watchlistList = Array.isArray(watchlist) ? watchlist : [];

      setSavedMovies(savedList);

      const [enrichedFavorites, enrichedWatchlist] =
        await Promise.all([
          enrichMoviesWithGenres(favoriteList),
          enrichMoviesWithGenres(watchlistList),
        ]);

      setFavoriteMovies(enrichedFavorites);
      setWatchlistMovies(enrichedWatchlist);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setLoadingSaved(false);
    }
  };

  // FETCH RECOMMENDATIONS

  const fetchRecommendations = async () => {
    if (!localStorage.getItem("token")) return;

    setRecommendationsLoading(true);
    setRecommendationsError("");

    try {
      const data = await getPersonalizedRecommendations();

      const movies = await enrichMoviesWithGenres(
        data.recommendations || []
      );

      setRecommendations(movies);
      setRecommendationsBasedOn(data.basedOn || []);
    } catch (error) {
      setRecommendationsError(error.message);
      setRecommendations([]);
      setRecommendationsBasedOn([]);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  // FETCH WORTH YOUR WATCH

  const fetchHiddenGems = async () => {
    setHiddenGemsLoading(true);
    setHiddenGemsError("");

    try {
      const data = await getHiddenGems(
        hiddenGemsPage,
        hiddenGemsLanguage
      );

      const movies = (data.movies || []).filter(
        (movie) => movie.title?.toLowerCase() !== "nude"
      );

      const enrichedMovies = await enrichMoviesWithGenres(movies);

      setHiddenGems(enrichedMovies);
      setHiddenGemsHasNextPage(data.hasNextPage || false);
    } catch (error) {
      setHiddenGems([]);
      setHiddenGemsHasNextPage(false);
      setHiddenGemsError(
        error.message || "Could not load Worth Your Watch."
      );
    } finally {
      setHiddenGemsLoading(false);
    }
  };

  // SEARCH MOVIES

  const fetchSearchResults = async (query) => {
    const requestId = ++searchRequestId.current;

    if (!query.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    setSearchLoading(true);
    setSearchError("");

    try {
      const results = await searchMovies(query);

      if (requestId === searchRequestId.current) {
        const enrichedResults = await enrichMoviesWithGenres(
          Array.isArray(results) ? results : []
        );

        if (requestId === searchRequestId.current) {
          setSearchResults(enrichedResults);
        }
      }
    } catch (error) {
      if (requestId === searchRequestId.current) {
        setSearchResults([]);
        setSearchError(error.message || "Could not search movies.");
      }
    } finally {
      if (requestId === searchRequestId.current) {
        setSearchLoading(false);
      }
    }
  };

  // INITIAL DATA LOADING

  useEffect(() => {
    if (user) {
      fetchUserMovies();
      fetchRecommendations();
    }
  }, [user]);

  // SEARCH DEBOUNCE

  useEffect(() => {
    if (!searchText.trim()) {
      searchRequestId.current += 1;
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const timer = setTimeout(() => {
      fetchSearchResults(searchText.trim());
    }, 500);

    return () => clearTimeout(timer);
  }, [searchText]);

  // FETCH TRENDING

  useEffect(() => {
    const fetchTrendingMovies = async () => {
      try {
        const response = await fetch(`${API_URL}/movies/trending`);

        if (!response.ok) {
          throw new Error("Could not load trending movies.");
        }

        const data = await response.json();

        const movies = await enrichMoviesWithGenres(
          data.movies || []
        );

        setTrendingMovies(movies);
      } catch (error) {
        setTrendingError(error.message);
      } finally {
        setLoadingTrending(false);
      }
    };

    fetchTrendingMovies();
  }, []);

  // FETCH UPCOMING

  useEffect(() => {
    const fetchUpcomingMovies = async () => {
      try {
        const response = await fetch(`${API_URL}/movies/upcoming`);

        if (!response.ok) {
          throw new Error("Could not load upcoming movies.");
        }

        const data = await response.json();
        const today = new Date().toISOString().slice(0, 10);

        const movies = (data.movies || []).filter(
          (movie) =>
            movie.releaseDate && movie.releaseDate > today
        );

        const enrichedMovies = await enrichMoviesWithGenres(movies);

        setUpcomingMovies(enrichedMovies);
      } catch (error) {
        setUpcomingError(error.message);
      } finally {
        setLoadingUpcoming(false);
      }
    };

    fetchUpcomingMovies();
  }, []);

  // FETCH HIDDEN GEMS

  useEffect(() => {
    fetchHiddenGems();
  }, [hiddenGemsLanguage, hiddenGemsPage]);

  // COLLECTION CHECKS

  const isMovieSaved = (tmdbId) =>
    savedMovies.some(
      (movie) => Number(movie.tmdbId) === Number(tmdbId)
    );

  const isFavorite = (tmdbId) =>
    favoriteMovies.some(
      (movie) => Number(movie.tmdbId) === Number(tmdbId)
    );

  const isWatchlisted = (tmdbId) =>
    watchlistMovies.some(
      (movie) => Number(movie.tmdbId) === Number(tmdbId)
    );

  // SAVE MOVIE

  const ensureMovieSaved = async (movie) => {
    if (!movie.tmdbId) {
      throw new Error("This movie does not have a TMDB ID.");
    }

    if (isMovieSaved(movie.tmdbId)) return;

    try {
      await saveMovie(movie.tmdbId);
    } catch (error) {
      if (!error.message.toLowerCase().includes("already saved")) {
        throw error;
      }
    }
  };

  // TOGGLE FAVORITE

  const handleFavorite = async (event, movie) => {
    event.stopPropagation();

    setActionMessage("");
    setActionError("");

    try {
      if (!movie.tmdbId) {
        throw new Error("Favorite is available for TMDB movies only.");
      }

      const currentlyFavorite = isFavorite(movie.tmdbId);

      await ensureMovieSaved(movie);
      await updateFavorite(movie.tmdbId, !currentlyFavorite);

      await fetchUserMovies();
      await fetchRecommendations();

      setActionMessage(
        currentlyFavorite
          ? "Removed from Favorites."
          : "Added to Favorites."
      );
    } catch (error) {
      setActionError(error.message);
    }
  };

  // TOGGLE WATCHLIST

  const handleWatchlist = async (event, movie) => {
    event.stopPropagation();

    setActionMessage("");
    setActionError("");

    try {
      if (!movie.tmdbId) {
        throw new Error("Watchlist is available for TMDB movies only.");
      }

      const currentlyWatchlisted = isWatchlisted(movie.tmdbId);

      await ensureMovieSaved(movie);
      await updateWatchlist(movie.tmdbId, !currentlyWatchlisted);

      await fetchUserMovies();

      setActionMessage(
        currentlyWatchlisted
          ? "Removed from Watchlist."
          : "Added to Watchlist."
      );
    } catch (error) {
      setActionError(error.message);
    }
  };

  // FETCH CAST AND CREW

  const fetchMovieCredits = async (tmdbId) => {
    if (!tmdbId) {
      setMovieCredits([]);
      setMovieCrew([]);
      return;
    }

    setLoadingCredits(true);
    setMovieCredits([]);
    setMovieCrew([]);

    try {
      const response = await fetch(
        `${API_URL}/movies/${tmdbId}/credits`
      );

      if (!response.ok) {
        throw new Error("Could not load cast and crew information.");
      }

      const data = await response.json();

      setMovieCredits(data.cast || []);
      setMovieCrew(data.crew || []);
    } catch (error) {
      console.error("Credits error:", error);
      setMovieCredits([]);
      setMovieCrew([]);
    } finally {
      setLoadingCredits(false);
    }
  };

  // OPEN MOVIE DETAILS

  const openMovieDetails = async (movie) => {
    setSelectedMovie(movie);
    setActionMessage("");
    setActionError("");

    setShowAllCast(false);
    setShowAllCrew(false);

    fetchMovieCredits(movie.tmdbId);

    if (!movie.tmdbId) return;

    try {
      const enrichedMovie = await enrichMovie(movie);

      setSelectedMovie((currentMovie) => {
        if (currentMovie?.tmdbId === movie.tmdbId) {
          return enrichedMovie;
        }

        return currentMovie;
      });
    } catch (error) {
      console.error("Movie details error:", error);
    }
  };

  const closeMovieDetails = () => {
    setSelectedMovie(null);
    setShowAllCast(false);
    setShowAllCrew(false);
  };

  // NAVIGATION

  const navigateTo = (page) => {
    setActivePage(page);
    setSelectedMovie(null);
    setSearchText("");
    setSelectedGenre("All");
    setActionMessage("");
    setActionError("");
  };

  // GENRE FILTERING

  const filterMoviesByGenre = (movies) => {
    return movies.filter(
      (movie) =>
        selectedGenre === "All" ||
        (movie.genre || []).includes(selectedGenre)
    );
  };

  // MOVIE CARD

  const renderMovieCard = (movie) => (
    <article
      className="movie-card"
      key={movie.tmdbId || movie.title}
    >
      <div
        className="movie-card-clickable"
        role="button"
        tabIndex={0}
        onClick={() => openMovieDetails(movie)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openMovieDetails(movie);
          }
        }}
      >
        <div className="movie-poster">
          {getPosterUrl(movie.poster) ? (
            <img
              src={getPosterUrl(movie.poster)}
              alt={`${movie.title} movie poster`}
              loading="lazy"
            />
          ) : (
            <span>No poster available</span>
          )}
        </div>

        <h4>{movie.title}</h4>

        <p className="movie-meta">
          <span>{movie.year || "Year unknown"}</span>
          <span className="rating">
            ★ {movie.rating || "Not rated"}
          </span>
        </p>

        <div className="movie-card-genres">
          {movie.genre?.length > 0 ? (
            movie.genre.slice(0, 3).map((genre) => (
              <span key={genre}>{genre}</span>
            ))
          ) : (
            <span>Genre unavailable</span>
          )}
        </div>
      </div>

      {movie.tmdbId && (
        <div className="movie-actions">
          <button
            className={`favorite-button ${
              isFavorite(movie.tmdbId) ? "selected" : ""
            }`}
            onClick={(event) => handleFavorite(event, movie)}
            title="Toggle Favorite"
          >
            {isFavorite(movie.tmdbId) ? "♥ Favorited" : "♡ Favorite"}
          </button>

          <button
            className={`watchlist-button ${
              isWatchlisted(movie.tmdbId) ? "selected" : ""
            }`}
            onClick={(event) => handleWatchlist(event, movie)}
            title="Toggle Watchlist"
          >
            {isWatchlisted(movie.tmdbId)
              ? "✓ Watchlisted"
              : "+ Watchlist"}
          </button>
        </div>
      )}
    </article>
  );

  // MOVIE GRID

  const renderMovieGrid = (movies) => {
    if (!movies || movies.length === 0) {
      return (
        <p className="no-results">
          No movies available right now.
        </p>
      );
    }

    return (
      <div className="movie-list">
        {movies.map((movie) => renderMovieCard(movie))}
      </div>
    );
  };

  // SECTION HEADING

  const renderSectionHeading = (title, description) => (
    <div className="row-heading">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );

  // LOGIN AND REGISTRATION

  if (!user) {
    return showRegister ? (
      <Register
        onRegister={setUser}
        onShowLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={setUser}
        onShowRegister={() => setShowRegister(true)}
      />
    );
  }

  // MAIN APPLICATION

  const featuredMovie = trendingMovies[0];

  // FILTER CREW

  const directors = movieCrew.filter(
    (person) => person.job === "Director"
  );

  const writers = movieCrew.filter((person) =>
    ["Writer", "Screenplay", "Story"].includes(person.job)
  );

  const displayedCrew = [
    ...directors,
    ...writers.filter(
      (writer) =>
        !directors.some((director) => director.id === writer.id)
    ),
  ];

  const visibleCast = showAllCast
    ? movieCredits
    : movieCredits.slice(0, 5);

  const visibleCrew = showAllCrew
    ? displayedCrew
    : displayedCrew.slice(0, 3);

  return (
    <div className="app">

      {/* LEFT SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-brand">
          <h1
            className="logo"
            onClick={() => navigateTo("home")}
          >
            CINEVERSE
          </h1>

          <p>Your Movie Discovery Platform</p>
        </div>

        <div className="sidebar-navigation">

          <p className="sidebar-label">DISCOVER</p>

          {[
            ["home", "Home"],
            ["trending", "Trending"],
            ["comingSoon", "Coming Soon"],
          ].map(([page, label]) => (
            <button
              key={page}
              className={`sidebar-link ${
                activePage === page ? "active" : ""
              }`}
              onClick={() => navigateTo(page)}
            >
              {label}
            </button>
          ))}

          <p className="sidebar-label">FOR YOU</p>

          {[
            ["recommended", "Recommended"],
            ["worthWatching", "Worth Your Watch"],
          ].map(([page, label]) => (
            <button
              key={page}
              className={`sidebar-link ${
                activePage === page ? "active" : ""
              }`}
              onClick={() => navigateTo(page)}
            >
              {label}
            </button>
          ))}

          <p className="sidebar-label">YOUR LIBRARY</p>

          {[
            ["favorites", "Favorites"],
            ["watchlist", "Watchlist"],
          ].map(([page, label]) => (
            <button
              key={page}
              className={`sidebar-link ${
                activePage === page ? "active" : ""
              }`}
              onClick={() => navigateTo(page)}
            >
              {label}
            </button>
          ))}

        </div>

        <div className="sidebar-bottom">

          <input
            className="search"
            type="search"
            placeholder="Search any movie..."
            aria-label="Search movies"
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              setSelectedMovie(null);
              setActivePage("home");
            }}
          />

          <div className="user-section">
            <span>Welcome, {user.name}</span>

            <button onClick={handleLogout}>
              Logout
            </button>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {actionMessage && (
          <p className="action-message">{actionMessage}</p>
        )}

        {actionError && (
          <p className="action-error">{actionError}</p>
        )}

        {/* MOVIE DETAILS */}

        {selectedMovie ? (

          <section className="movie-details-page">

            <button
              className="back-button"
              onClick={closeMovieDetails}
            >
              ← Back to Movies
            </button>

            {/* POSTER AND INFORMATION */}

            <div className="details-top">

              <div className="details-poster">
                <img
                  src={getPosterUrl(selectedMovie.poster)}
                  alt={`${selectedMovie.title} movie poster`}
                />
              </div>

              <div className="details-info">

                <p className="eyebrow">MOVIE DETAILS</p>

                <h2>{selectedMovie.title}</h2>

                <div className="details-meta">
                  <span>
                    Release Year: {selectedMovie.year || "Unknown"}
                  </span>

                  <span>
                    ★ Rating: {selectedMovie.rating || "Not rated"}/10
                  </span>
                </div>

                <h3>Genres</h3>

                <div className="details-genres">
                  {selectedMovie.genre?.length > 0 ? (
                    selectedMovie.genre.map((genre) => (
                      <span className="genre" key={genre}>
                        {genre}
                      </span>
                    ))
                  ) : (
                    <p>Genre information is not available yet.</p>
                  )}
                </div>

                <h3>Overview</h3>

                <p className="details-overview">
                  {selectedMovie.overview ||
                    "Movie overview is not available yet."}
                </p>

                {selectedMovie.recommendedBecauseOf && (
                  <p className="recommendation-reason">
                    Recommended because you liked{" "}
                    <strong>
                      {selectedMovie.recommendedBecauseOf}
                    </strong>
                  </p>
                )}

                {/* FAVORITE AND WATCHLIST */}

                {selectedMovie.tmdbId && (
                  <div className="details-actions">

                    <button
                      className={`favorite-button ${
                        isFavorite(selectedMovie.tmdbId)
                          ? "selected"
                          : ""
                      }`}
                      onClick={(event) =>
                        handleFavorite(event, selectedMovie)
                      }
                    >
                      {isFavorite(selectedMovie.tmdbId)
                        ? "♥ Remove Favorite"
                        : "♡ Add to Favorites"}
                    </button>

                    <button
                      className={`watchlist-button ${
                        isWatchlisted(selectedMovie.tmdbId)
                          ? "selected"
                          : ""
                      }`}
                      onClick={(event) =>
                        handleWatchlist(event, selectedMovie)
                      }
                    >
                      {isWatchlisted(selectedMovie.tmdbId)
                        ? "✓ Remove from Watchlist"
                        : "+ Add to Watchlist"}
                    </button>

                  </div>
                )}

              </div>
            </div>

            {/* CAST SECTION */}

            <section className="details-people-section">

              <div className="people-section-heading">
                <h3>Cast</h3>

                {movieCredits.length > 5 && (
                  <button
                    className="section-see-all"
                    onClick={() =>
                      setShowAllCast((previous) => !previous)
                    }
                  >
                    {showAllCast ? "Show Less ↑" : "See All →"}
                  </button>
                )}
              </div>

              {loadingCredits ? (
                <p className="no-results">
                  Loading cast information...
                </p>
              ) : movieCredits.length > 0 ? (

                <div
                  className={`cast-list ${
                    showAllCast ? "cast-list-expanded" : ""
                  }`}
                >
                  {visibleCast.map((person) => (
                    <div
                      className="cast-member"
                      key={person.id}
                    >

                      {person.profile ? (
                        <img
                          src={person.profile}
                          alt={person.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="person-image-placeholder">
                          {person.name?.charAt(0) || "?"}
                        </div>
                      )}

                      <div className="person-information">
                        <strong>{person.name}</strong>
                        <p>
                          {person.character || "Cast member"}
                        </p>
                      </div>

                    </div>
                  ))}
                </div>

              ) : (
                <p className="no-results">
                  Cast information is not available.
                </p>
              )}

            </section>

            {/* CREW SECTION */}

            <section className="details-people-section">

              <div className="people-section-heading">
                <h3>Crew</h3>

                {displayedCrew.length > 3 && (
                  <button
                    className="section-see-all"
                    onClick={() =>
                      setShowAllCrew((previous) => !previous)
                    }
                  >
                    {showAllCrew ? "Show Less ↑" : "See All →"}
                  </button>
                )}
              </div>

              {loadingCredits ? (
                <p className="no-results">
                  Loading crew information...
                </p>
              ) : displayedCrew.length > 0 ? (

                <div
                  className={`crew-list ${
                    showAllCrew ? "crew-list-expanded" : ""
                  }`}
                >
                  {visibleCrew.map((person) => (
                    <div
                      className="crew-member"
                      key={`${person.id}-${person.job}`}
                    >

                      {person.profile ? (
                        <img
                          src={person.profile}
                          alt={person.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="person-image-placeholder">
                          {person.name?.charAt(0) || "?"}
                        </div>
                      )}

                      <div className="person-information">
                        <strong>{person.name}</strong>
                        <p>{person.job}</p>
                      </div>

                    </div>
                  ))}
                </div>

              ) : (
                <p className="no-results">
                  Crew information is not available.
                </p>
              )}

            </section>

          </section>

        ) : searchText.trim() ? (

          /* SEARCH RESULTS */

          <section className="movie-row search-results-section">

            {renderSectionHeading(
              "Search Results",
              `Movies matching "${searchText}" from TMDB`
            )}

            {searchLoading ? (
              <p className="no-results">
                Searching TMDB for movies...
              </p>
            ) : searchError ? (
              <p className="action-error">{searchError}</p>
            ) : searchResults.length > 0 ? (
              renderMovieGrid(searchResults)
            ) : (
              <p className="no-results">
                No movies found. Try another title.
              </p>
            )}

          </section>

        ) : (

          /* NAVIGATION PAGES */

          <>

            {/* HOME */}

            {activePage === "home" && (
              <>

                {!loadingTrending && featuredMovie && (
                  <section
                    className="hero-banner"
                    style={{
                      backgroundImage: featuredMovie.backdrop
                        ? `linear-gradient(90deg, rgba(8, 18, 30, 0.96) 0%, rgba(8, 18, 30, 0.72) 45%, rgba(8, 18, 30, 0.12) 100%), linear-gradient(0deg, #160B11 0%, transparent 38%), url("${getBackdropUrl(
                            featuredMovie.backdrop
                          )}")`
                        : "linear-gradient(90deg, #26131C, #160B11)",
                    }}
                  >
                    <div className="hero-content">

                      <p className="eyebrow">
                        FEATURED · TRENDING NOW
                      </p>

                      <h2>{featuredMovie.title}</h2>

                      <div className="hero-meta">
                        <span>{featuredMovie.year}</span>

                        {featuredMovie.rating && (
                          <span>
                            ★ {featuredMovie.rating}/10
                          </span>
                        )}

                        {featuredMovie.genre?.slice(0, 2).map(
                          (genre) => (
                            <span key={genre}>{genre}</span>
                          )
                        )}
                      </div>

                      <p className="hero-overview">
                        {featuredMovie.overview ||
                          "Discover this movie and explore more details on Cineverse."}
                      </p>

                      <button
                        className="hero-button"
                        onClick={() =>
                          openMovieDetails(featuredMovie)
                        }
                      >
                        Explore Movie →
                      </button>

                    </div>
                  </section>
                )}

                {/* GENRES */}

                <section className="genres" id="genres">
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      className={`genre ${
                        selectedGenre === genre ? "active" : ""
                      }`}
                      onClick={() => setSelectedGenre(genre)}
                    >
                      {genre}
                    </button>
                  ))}
                </section>

                {/* TRENDING */}

                <section className="movie-row">

                  <div className="row-heading">
                    <div>
                      <h3>Trending Now</h3>
                      <p>
                        Movies people are exploring right now
                      </p>
                    </div>

                    <button
                      className="section-see-all"
                      onClick={() => navigateTo("trending")}
                    >
                      See all →
                    </button>
                  </div>

                  {loadingTrending ? (
                    <p className="no-results">
                      Loading trending movies...
                    </p>
                  ) : trendingError ? (
                    <p className="action-error">{trendingError}</p>
                  ) : (
                    renderMovieGrid(
                      filterMoviesByGenre(trendingMovies).slice(0, 10)
                    )
                  )}

                </section>

                {/* COMING SOON */}

                <section className="movie-row">

                  <div className="row-heading">
                    <div>
                      <h3>Coming Soon</h3>
                      <p>
                        Movies arriving in theatres soon
                      </p>
                    </div>

                    <button
                      className="section-see-all"
                      onClick={() => navigateTo("comingSoon")}
                    >
                      See all →
                    </button>
                  </div>

                  {loadingUpcoming ? (
                    <p className="no-results">
                      Loading upcoming movies...
                    </p>
                  ) : upcomingError ? (
                    <p className="action-error">{upcomingError}</p>
                  ) : (
                    renderMovieGrid(
                      filterMoviesByGenre(upcomingMovies).slice(0, 10)
                    )
                  )}

                </section>

                {/* ABOUT */}

                <section className="about" id="about">
                  <h3>About Cineverse</h3>

                  <p>
                    Discover movies, explore ratings and details,
                    find personalized recommendations, and manage
                    your favorites and watchlist.
                  </p>
                </section>

              </>
            )}

            {/* TRENDING PAGE */}

            {activePage === "trending" && (
              <section className="movie-row page-section">

                {renderSectionHeading(
                  "Trending Movies",
                  "Discover the movies people are watching and exploring right now."
                )}

                {loadingTrending ? (
                  <p className="no-results">
                    Loading trending movies...
                  </p>
                ) : trendingError ? (
                  <p className="action-error">{trendingError}</p>
                ) : (
                  <>
                    <section className="genres">
                      {genres.map((genre) => (
                        <button
                          key={genre}
                          className={`genre ${
                            selectedGenre === genre ? "active" : ""
                          }`}
                          onClick={() => setSelectedGenre(genre)}
                        >
                          {genre}
                        </button>
                      ))}
                    </section>

                    {renderMovieGrid(
                      filterMoviesByGenre(trendingMovies)
                    )}
                  </>
                )}

              </section>
            )}

            {/* COMING SOON PAGE */}

            {activePage === "comingSoon" && (
              <section className="movie-row page-section">

                {renderSectionHeading(
                  "Coming Soon",
                  "Explore upcoming movies and find your next theatre experience."
                )}

                {loadingUpcoming ? (
                  <p className="no-results">
                    Loading upcoming movies...
                  </p>
                ) : upcomingError ? (
                  <p className="action-error">{upcomingError}</p>
                ) : (
                  <>
                    <section className="genres">
                      {genres.map((genre) => (
                        <button
                          key={genre}
                          className={`genre ${
                            selectedGenre === genre ? "active" : ""
                          }`}
                          onClick={() => setSelectedGenre(genre)}
                        >
                          {genre}
                        </button>
                      ))}
                    </section>

                    {renderMovieGrid(
                      filterMoviesByGenre(upcomingMovies)
                    )}
                  </>
                )}

              </section>
            )}

            {/* RECOMMENDED PAGE */}

            {activePage === "recommended" && (
              <section className="movie-row page-section personalized-section">

                <div className="row-heading">
                  <div>
                    <h3>Recommended for You</h3>
                    <p>
                      Movies selected based on your favorite movies
                    </p>
                  </div>

                  <button
                    className="recommendation-refresh"
                    onClick={fetchRecommendations}
                    disabled={recommendationsLoading}
                  >
                    {recommendationsLoading ? "Loading..." : "Refresh"}
                  </button>
                </div>

                {recommendationsLoading ? (
                  <p className="no-results">
                    Finding movies you'll love...
                  </p>
                ) : recommendationsError ? (
                  <p className="action-error">
                    {recommendationsError}
                  </p>
                ) : recommendations.length > 0 ? (
                  <>
                    {recommendationsBasedOn.length > 0 && (
                      <p className="based-on-text">
                        Based on your favorites:{" "}
                        {recommendationsBasedOn
                          .map((movie) => movie.title)
                          .join(", ")}
                      </p>
                    )}

                    <div className="movie-list">
                      {recommendations.map((movie) => (
                        <div
                          className="recommended-card"
                          key={movie.tmdbId}
                        >
                          {renderMovieCard(movie)}

                          {movie.recommendedBecauseOf && (
                            <p className="recommendation-reason">
                              Recommended because you liked{" "}
                              <strong>
                                {movie.recommendedBecauseOf}
                              </strong>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="no-results">
                    Add movies to your Favorites to receive
                    personalized recommendations.
                  </p>
                )}

              </section>
            )}

            {/* WORTH YOUR WATCH PAGE */}

            {activePage === "worthWatching" && (
              <section className="movie-row page-section hidden-gems-section">

                {renderSectionHeading(
                  "Worth Your Watch",
                  "Discover films that deserve a place on your watchlist."
                )}

                <div className="hidden-gems-controls">

                  <label htmlFor="hidden-gems-language">
                    Explore by Language
                  </label>

                  <select
                    id="hidden-gems-language"
                    value={hiddenGemsLanguage}
                    onChange={(event) => {
                      setHiddenGemsLanguage(event.target.value);
                      setHiddenGemsPage(1);
                    }}
                  >
                    <option value="">All Languages</option>
                    <option value="ta">Tamil</option>
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="te">Telugu</option>
                    <option value="ml">Malayalam</option>
                    <option value="kn">Kannada</option>
                    <option value="ko">Korean</option>
                    <option value="ja">Japanese</option>
                    <option value="zh">Chinese</option>
                    <option value="es">Spanish</option>
                  </select>

                </div>

                {hiddenGemsLoading ? (
                  <p className="no-results">
                    Finding movies worth your watch...
                  </p>
                ) : hiddenGemsError ? (
                  <p className="action-error">
                    {hiddenGemsError}
                  </p>
                ) : hiddenGems.length > 0 ? (
                  <>
                    {renderMovieGrid(hiddenGems)}

                    <div className="hidden-gems-pagination">

                      <button
                        onClick={() =>
                          setHiddenGemsPage((previous) =>
                            Math.max(1, previous - 1)
                          )
                        }
                        disabled={
                          hiddenGemsPage === 1 || hiddenGemsLoading
                        }
                      >
                        ← Previous
                      </button>

                      <span>Page {hiddenGemsPage}</span>

                      <button
                        onClick={() =>
                          setHiddenGemsPage((previous) => previous + 1)
                        }
                        disabled={
                          !hiddenGemsHasNextPage || hiddenGemsLoading
                        }
                      >
                        Next →
                      </button>

                    </div>
                  </>
                ) : (
                  <p className="no-results">
                    No movies found for this language.
                    Try exploring another language.
                  </p>
                )}

              </section>
            )}

            {/* FAVORITES PAGE */}

            {activePage === "favorites" && (
              <section className="saved-page page-section">

                {renderSectionHeading(
                  "My Favorites",
                  "Your personally loved movies."
                )}

                {loadingSaved ? (
                  <p className="no-results">
                    Loading favorites...
                  </p>
                ) : favoriteMovies.length > 0 ? (
                  renderMovieGrid(favoriteMovies)
                ) : (
                  <p className="no-results">
                    You haven't added any favorites yet.
                  </p>
                )}

              </section>
            )}

            {/* WATCHLIST PAGE */}

            {activePage === "watchlist" && (
              <section className="saved-page page-section">

                {renderSectionHeading(
                  "My Watchlist",
                  "Movies you want to watch later."
                )}

                {loadingSaved ? (
                  <p className="no-results">
                    Loading watchlist...
                  </p>
                ) : watchlistMovies.length > 0 ? (
                  renderMovieGrid(watchlistMovies)
                ) : (
                  <p className="no-results">
                    Your watchlist is empty.
                    Add movies to watch them later.
                  </p>
                )}

              </section>
            )}

          </>
        )}

      </main>
    </div>
  );
}

export default App;