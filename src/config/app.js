
import express from "express";
import Movie from "./models/movie.js";

import {
    searchMovies,
    getMovieDetails,
    searchMoviesByGenre,
    discoverMovies,
    getMovieRecommendations,
    getTrendingMovies,
    getUpcomingMovies
} from "./services/tmdb.js";

const app = express();

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to Cineverse");
});

// About route
app.get("/about", (req, res) => {
    res.send("Welcome to Cineverse - Your Movie Discovery Platform");
});

// Get trending movies
app.get("/movies/trending", async (req, res) => {
    try {
        const timeWindow = req.query.timeWindow || "week";

        if (!["day", "week"].includes(timeWindow)) {
            return res.status(400).json({
                message: "Time window must be day or week"
            });
        }

        const result = await getTrendingMovies(timeWindow);

        const movies = result.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json({
            timeWindow,
            totalResults: result.total_results,
            movies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching trending movies",
            error: error.response?.data || error.message
        });
    }
});

// Get upcoming movies
app.get("/movies/upcoming", async (req, res) => {
    try {
        const page = Number(req.query.page || 1);

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            page > 500
        ) {
            return res.status(400).json({
                message: "Page must be between 1 and 500"
            });
        }

        const result = await getUpcomingMovies(page);

        const movies = result.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json({
            currentPage: result.page,
            totalPages: result.total_pages,
            totalResults: result.total_results,
            movies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching upcoming movies",
            error: error.response?.data || error.message
        });
    }
});

// Get all saved movies from MongoDB
app.get("/movies", async (req, res) => {
    try {
        const movies = await Movie.find();
        res.json(movies);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching movies",
            error: error.message
        });
    }
});

// Get movies in pages with validation and pagination details
app.get("/movies/paginated", async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 5);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                message: "Page must be at least 1 and limit must be between 1 and 100"
            });
        }

        const skip = (page - 1) * limit;

        const movies = await Movie.find()
            .skip(skip)
            .limit(limit);

        const totalMovies = await Movie.countDocuments();
        const totalPages = Math.ceil(totalMovies / limit);

        res.json({
            currentPage: page,
            totalPages,
            totalMovies,
            limit,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
            movies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching paginated movies",
            error: error.message
        });
    }
});

// Get only favorite movies
app.get("/movies/favorites", async (req, res) => {
    try {
        const favoriteMovies = await Movie.find({ isFavorite: true });
        res.json(favoriteMovies);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching favorite movies",
            error: error.message
        });
    }
});

// Get all watchlist movies
app.get("/movies/watchlist", async (req, res) => {
    try {
        const movies = await Movie.find({
            isWatchlisted: true
        });

        res.json(movies);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching watchlist",
            error: error.message
        });
    }
});

// Get top-rated movies from MongoDB
app.get("/movies/top-rated", async (req, res) => {
    try {
        const minRating = Number(req.query.minRating);

        if (
            req.query.minRating === undefined ||
            req.query.minRating.trim() === "" ||
            !Number.isFinite(minRating)
        ) {
            return res.status(400).json({
                message: "Please provide a valid minimum rating"
            });
        }

        const movies = await Movie.find({
            rating: { $gte: minRating }
        });

        res.json(movies);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching top-rated movies",
            error: error.message
        });
    }
});

// Sort saved movies
app.get("/movies/sort", async (req, res) => {
    try {
        const sortBy = req.query.by || "rating";
        const order = req.query.order || "desc";

        if (!["rating", "title", "releaseDate"].includes(sortBy)) {
            return res.status(400).json({
                message: "Sort by rating, title, or releaseDate"
            });
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json({
                message: "Order must be asc or desc"
            });
        }

        const sortOrder = order === "asc" ? 1 : -1;

        const movies = await Movie.find().sort({
            [sortBy]: sortOrder
        });

        res.json(movies);
    } catch (error) {
        res.status(500).json({
            message: "Error sorting movies",
            error: error.message
        });
    }
});

// Add a movie directly to MongoDB with input validation
app.post("/movies", async (req, res) => {
    try {
        const { title, rating } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Please provide a movie title"
            });
        }

        if (
            rating !== undefined &&
            (
                typeof rating !== "number" ||
                !Number.isFinite(rating) ||
                rating < 0 ||
                rating > 10
            )
        ) {
            return res.status(400).json({
                message: "Rating must be a number between 0 and 10"
            });
        }

        const newMovie = await Movie.create(req.body);

        res.status(201).json({
            message: "Movie added successfully",
            movie: newMovie
        });
    } catch (error) {
        res.status(400).json({
            message: "Invalid movie data",
            error: error.message
        });
    }
});

// Search movies using TMDB API
app.get("/movies/search", async (req, res) => {
    try {
        const title = req.query.title;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Please provide a movie title"
            });
        }

        const movies = await searchMovies(title);

        const formattedMovies = movies.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json(formattedMovies);
    } catch (error) {
        res.status(500).json({
            message: "Error searching movies",
            error: error.response?.data || error.message
        });
    }
});

// Search movies by genre
app.get("/movies/genre", async (req, res) => {
    try {
        const genreName = req.query.name;

        if (
            !genreName ||
            typeof genreName !== "string" ||
            !genreName.trim()
        ) {
            return res.status(400).json({
                message: "Please provide a genre name"
            });
        }

        const movies = await searchMoviesByGenre(genreName);

        if (!movies) {
            return res.status(404).json({
                message: "Genre not found"
            });
        }

        const formattedMovies = movies.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json(formattedMovies);

    } catch (error) {
        res.status(500).json({
            message: "Error searching movies by genre",
            error: error.response?.data || error.message
        });
    }
});

// Discover movies using multiple filters
app.get("/movies/discover", async (req, res) => {
    try {
        const {
            genre,
            year,
            language,
            country,
            minRating,
            minVotes,
            sortBy = "popularity",
            order = "desc",
            page = "1"
        } = req.query;

        if (
            genre !== undefined &&
            (typeof genre !== "string" || !genre.trim())
        ) {
            return res.status(400).json({
                message: "Please provide a valid genre"
            });
        }

        if (year !== undefined) {
            const yearNumber = Number(year);

            if (
                !/^\d{4}$/.test(year) ||
                yearNumber < 1870 ||
                yearNumber > 2100
            ) {
                return res.status(400).json({
                    message: "Please provide a valid release year"
                });
            }
        }

        if (
            language !== undefined &&
            (
                typeof language !== "string" ||
                !/^[a-z]{2}$/i.test(language)
            )
        ) {
            return res.status(400).json({
                message: "Language must be a two-letter code, such as en or ta"
            });
        }

        if (
            country !== undefined &&
            (
                typeof country !== "string" ||
                !/^[a-z]{2}$/i.test(country)
            )
        ) {
            return res.status(400).json({
                message: "Country must be a two-letter code, such as IN or US"
            });
        }

        if (minRating !== undefined) {
            const ratingNumber = Number(minRating);

            if (
                minRating.trim() === "" ||
                !Number.isFinite(ratingNumber) ||
                ratingNumber < 0 ||
                ratingNumber > 10
            ) {
                return res.status(400).json({
                    message: "Minimum rating must be between 0 and 10"
                });
            }
        }

        if (minVotes !== undefined) {
            const votesNumber = Number(minVotes);

            if (
                minVotes.trim() === "" ||
                !Number.isInteger(votesNumber) ||
                votesNumber < 0
            ) {
                return res.status(400).json({
                    message: "Minimum votes must be a non-negative integer"
                });
            }
        }

        if (!["popularity", "rating", "releaseDate"].includes(sortBy)) {
            return res.status(400).json({
                message: "Sort by popularity, rating, or releaseDate"
            });
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json({
                message: "Order must be asc or desc"
            });
        }

        const pageNumber = Number(page);

        if (
            !/^\d+$/.test(page) ||
            !Number.isInteger(pageNumber) ||
            pageNumber < 1 ||
            pageNumber > 500
        ) {
            return res.status(400).json({
                message: "Page must be between 1 and 500"
            });
        }

        const filters = {
            genre: genre?.trim(),
            year: year ? Number(year) : undefined,
            language: language?.toLowerCase(),
            country: country?.toUpperCase(),
            minRating: minRating !== undefined
                ? Number(minRating)
                : undefined,
            minVotes: minVotes !== undefined
                ? Number(minVotes)
                : undefined,
            sortBy: sortBy === "rating"
                ? "vote_average"
                : sortBy === "releaseDate"
                    ? "primary_release_date"
                    : "popularity",
            order,
            page: pageNumber
        };

        const movies = await discoverMovies(filters);

        if (!movies) {
            return res.status(404).json({
                message: "Genre not found"
            });
        }

        const formattedMovies = movies.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            language: movie.original_language,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json({
            currentPage: movies.page,
            totalPages: movies.total_pages,
            totalResults: movies.total_results,
            filters: {
                genre: genre || null,
                year: year || null,
                language: language || null,
                country: country || null,
                minRating: minRating || null,
                minVotes: minVotes || null,
                sortBy,
                order
            },
            movies: formattedMovies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error discovering movies",
            error: error.response?.data || error.message
        });
    }
});

// Advanced search for saved movies
app.get("/movies/advanced-search", async (req, res) => {
    try {
        const {
            title,
            minRating,
            maxRating,
            year,
            isFavorite,
            isWatchlisted,
            sortBy = "title",
            order = "asc"
        } = req.query;

        const filter = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Please provide a valid title"
                });
            }

            const escapedTitle = title.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.title = {
                $regex: escapedTitle,
                $options: "i"
            };
        }

        if (minRating !== undefined) {
            const value = Number(minRating);

            if (
                minRating.trim() === "" ||
                !Number.isFinite(value) ||
                value < 0 ||
                value > 10
            ) {
                return res.status(400).json({
                    message: "Minimum rating must be between 0 and 10"
                });
            }

            filter.rating = {
                ...filter.rating,
                $gte: value
            };
        }

        if (maxRating !== undefined) {
            const value = Number(maxRating);

            if (
                maxRating.trim() === "" ||
                !Number.isFinite(value) ||
                value < 0 ||
                value > 10
            ) {
                return res.status(400).json({
                    message: "Maximum rating must be between 0 and 10"
                });
            }

            filter.rating = {
                ...filter.rating,
                $lte: value
            };
        }

        if (minRating !== undefined && maxRating !== undefined) {
            if (Number(minRating) > Number(maxRating)) {
                return res.status(400).json({
                    message: "Minimum rating cannot exceed maximum rating"
                });
            }
        }

        if (year !== undefined) {
            if (typeof year !== "string" || !/^\d{4}$/.test(year)) {
                return res.status(400).json({
                    message: "Please provide a valid four-digit year"
                });
            }

            filter.releaseDate = {
                $regex: `^${year}`
            };
        }

        if (isFavorite !== undefined) {
            if (!["true", "false"].includes(isFavorite)) {
                return res.status(400).json({
                    message: "isFavorite must be true or false"
                });
            }

            filter.isFavorite = isFavorite === "true";
        }

        if (isWatchlisted !== undefined) {
            if (!["true", "false"].includes(isWatchlisted)) {
                return res.status(400).json({
                    message: "isWatchlisted must be true or false"
                });
            }

            filter.isWatchlisted = isWatchlisted === "true";
        }

        if (!["title", "rating", "releaseDate"].includes(sortBy)) {
            return res.status(400).json({
                message: "Sort by title, rating, or releaseDate"
            });
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json({
                message: "Order must be asc or desc"
            });
        }

        const sortOrder = order === "asc" ? 1 : -1;

        const movies = await Movie.find(filter).sort({
            [sortBy]: sortOrder
        });

        res.json({
            totalResults: movies.length,
            filters: req.query,
            movies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error performing advanced search",
            error: error.message
        });
    }
});

// Save a movie from TMDB to MongoDB
app.post("/movies/save", async (req, res) => {
    try {
        const { tmdbId } = req.body;

        if (!tmdbId) {
            return res.status(400).json({
                message: "Please provide a TMDB ID"
            });
        }

        const existingMovie = await Movie.findOne({ tmdbId });

        if (existingMovie) {
            return res.status(409).json({
                message: "This movie is already saved",
                movie: existingMovie
            });
        }

        const movie = await getMovieDetails(tmdbId);

        const savedMovie = await Movie.create({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        });

        res.status(201).json({
            message: "Movie saved successfully",
            movie: savedMovie
        });
    } catch (error) {
        res.status(500).json({
            message: "Error saving movie",
            error: error.response?.data || error.message
        });
    }
});

// Get movie details from TMDB
app.get("/movies/tmdb/:tmdbId", async (req, res) => {
    try {
        const movieId = req.params.tmdbId;
        const movie = await getMovieDetails(movieId);

        res.json({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            runtime: movie.runtime,
            genres: movie.genres,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching movie details",
            error: error.response?.data || error.message
        });
    }
});

// Get movie recommendations from TMDB
app.get("/movies/:tmdbId/recommendations", async (req, res) => {
    try {
        const movieId = Number(req.params.tmdbId);

        if (!Number.isInteger(movieId) || movieId <= 0) {
            return res.status(400).json({
                message: "Please provide a valid TMDB movie ID"
            });
        }

        const recommendations = await getMovieRecommendations(movieId);

        const formattedMovies = recommendations.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json({
            movieId,
            totalResults: recommendations.total_results,
            recommendations: formattedMovies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching movie recommendations",
            error: error.response?.data || error.message
        });
    }
});

// Add or remove a movie from watchlist
app.patch("/movies/:id/watchlist", async (req, res) => {
    try {
        const { isWatchlisted } = req.body;

        if (typeof isWatchlisted !== "boolean") {
            return res.status(400).json({
                message: "Please provide isWatchlisted as true or false"
            });
        }

        const updatedMovie = await Movie.findByIdAndUpdate(
            req.params.id,
            { isWatchlisted },
            { new: true, runValidators: true }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.json({
            message: isWatchlisted
                ? "Movie added to watchlist"
                : "Movie removed from watchlist",
            movie: updatedMovie
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating watchlist",
            error: error.message
        });
    }
});

// Mark or unmark a saved movie as a favorite
app.patch("/movies/:id/favorite", async (req, res) => {
    try {
        const { isFavorite } = req.body;

        if (typeof isFavorite !== "boolean") {
            return res.status(400).json({
                message: "Please provide isFavorite as true or false"
            });
        }

        const updatedMovie = await Movie.findByIdAndUpdate(
            req.params.id,
            { isFavorite },
            { new: true, runValidators: true }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.json({
            message: isFavorite
                ? "Movie added to favorites"
                : "Movie removed from favorites",
            movie: updatedMovie
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating favorite status",
            error: error.message
        });
    }
});

// Get a saved movie by its MongoDB ID
app.get("/movies/:id", async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.json(movie);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching movie",
            error: error.message
        });
    }
});

// Update a saved movie
app.put("/movies/:id", async (req, res) => {
    try {
        const updatedMovie = await Movie.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.json({
            message: "Movie updated successfully",
            movie: updatedMovie
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating movie",
            error: error.message
        });
    }
});

// Delete a saved movie
app.delete("/movies/:id", async (req, res) => {
    try {
        const deletedMovie = await Movie.findByIdAndDelete(req.params.id);

        if (!deletedMovie) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.json({
            message: "Movie deleted successfully",
            movie: deletedMovie
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting movie",
            error: error.message
        });
    }
});

// Handle routes that do not exist
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Centralized error handler
app.use((error, req, res, next) => {
    console.error(error);

    res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error"
    });
});

export default app;
