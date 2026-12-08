import express from "express";
import cors from "cors";

import Movie from "./models/movie.js";
import User from "./models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import auth from "./middleware/auth.js";

import {
    searchMovies,
    getMovieDetails,
    searchMoviesByGenre,
    discoverMovies,
    getMovieRecommendations,
    getMovieCredits,
    getTrendingMovies,
    getUpcomingMovies,
    getHiddenGems,
    getMoviesByRuntime
} from "./services/tmdb.js";

const app = express();

app.use(cors());
app.use(express.json());

// ==========================================
// AUTHENTICATION
// ==========================================

// Register a new user
app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Please provide your name"
            });
        }

        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT_SECRET is not configured on the server"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash
        });

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(201).json({
            message: "Account created successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error registering user",
            error: error.message
        });
    }
});

// Log in an existing user
app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please provide your email and password"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT_SECRET is not configured on the server"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (
            !user ||
            !(await bcrypt.compare(password, user.passwordHash))
        ) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error logging in",
            error: error.message
        });
    }
});

// Get the currently authenticated user's profile
app.get("/auth/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("name email createdAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.json({ user });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching user profile",
            error: error.message
        });
    }
});

// ==========================================
// BASIC ROUTES
// ==========================================

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to Cineverse");
});

// About route
app.get("/about", (req, res) => {
    res.send("Welcome to Cineverse - Your Movie Discovery Platform");
});

// ==========================================
// TMDB MOVIE DISCOVERY ROUTES
// ==========================================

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
                : null,
            backdrop_path: movie.backdrop_path
                ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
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

        if (!Number.isInteger(page) || page < 1 || page > 500) {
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
                : null,
            backdrop_path: movie.backdrop_path
                ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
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

// Get potential hidden gem movies

// Get potential hidden gem movies

app.get("/movies/hidden-gems", async (req, res) => {
    try {
        const page = Number(req.query.page || 1);
        const language = req.query.language || null;

        // Hidden Gems selection criteria
        const criteria = {
            minimumRating: 7.5,
            minimumVotes: 100,
            maximumVotes: 3000,
            maximumPopularity: 10,
            requiresPoster: true,
            requiresOverview: true,
            releasedMoviesOnly: true
        };

        // Validate language
        if (
            language !== null &&
            (
                typeof language !== "string" ||
                !/^[a-z]{2}$/i.test(language)
            )
        ) {
            return res.status(400).json({
                message: "Language must be a valid 2-letter code, such as ta, en, or hi"
            });
        }

        // Validate page
        if (!Number.isInteger(page) || page < 1 || page > 500) {
            return res.status(400).json({
                message: "Page must be between 1 and 500"
            });
        }

        const limit = 20;
        const startIndex = (page - 1) * limit;
        const requiredMovies = startIndex + limit + 1;

        const matchingMovies = [];

        let tmdbPage = 1;
        let totalPages = 0;

        // Fetch movies from TMDB until enough matching movies are found
        while (
            matchingMovies.length < requiredMovies &&
            tmdbPage <= 500
        ) {
            const result = await getHiddenGems(
                tmdbPage,
                language ? language.toLowerCase() : null
            );

            totalPages = result.total_pages;

            // Apply Hidden Gems filtering criteria
            const filteredMovies = result.results.filter(movie =>
                movie.popularity <= criteria.maximumPopularity &&
                movie.vote_count >= criteria.minimumVotes &&
                movie.vote_count <= criteria.maximumVotes &&
                movie.vote_average >= criteria.minimumRating &&
                movie.poster_path &&
                movie.overview?.trim() &&
                movie.release_date &&
                movie.release_date <= new Date().toISOString().split("T")[0]
            );

            matchingMovies.push(...filteredMovies);

            // Stop if all TMDB pages have been checked
            if (tmdbPage >= totalPages) {
                break;
            }

            tmdbPage++;
        }

        // Apply frontend pagination
        const pageMovies = matchingMovies.slice(
            startIndex,
            startIndex + limit
        );

        const hasNextPage =
            matchingMovies.length > startIndex + limit;

        // Format movie information
        const formattedMovies = pageMovies.map(movie => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            voteCount: movie.vote_count,
            popularity: movie.popularity,
            language: movie.original_language,

            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null,

            backdrop_path: movie.backdrop_path
                ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
                : null
        }));

        return res.json({
            feature: "Potential Hidden Gems",

            selectedLanguage: language
                ? language.toLowerCase()
                : "all",

            criteria,

            currentPage: page,
            moviesReturned: formattedMovies.length,
            hasNextPage,
            movies: formattedMovies
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching hidden gems",
            error: error.response?.data || error.message
        });
    }
});


// Get movies based on runtime
app.get("/movies/by-runtime", async (req, res) => {
    try {
        const maxRuntime = Number(req.query.maxRuntime);

        const minRuntime = req.query.minRuntime !== undefined
            ? Number(req.query.minRuntime)
            : undefined;

        const page = Number(req.query.page || 1);

        if (
            req.query.maxRuntime === undefined ||
            !Number.isInteger(maxRuntime) ||
            maxRuntime < 1 ||
            maxRuntime > 500
        ) {
            return res.status(400).json({
                message: "Please provide a valid maximum runtime"
            });
        }

        if (
            minRuntime !== undefined &&
            (
                !Number.isInteger(minRuntime) ||
                minRuntime < 0 ||
                minRuntime >= maxRuntime
            )
        ) {
            return res.status(400).json({
                message: "Minimum runtime must be non-negative and less than maximum runtime"
            });
        }

        if (!Number.isInteger(page) || page < 1 || page > 500) {
            return res.status(400).json({
                message: "Page must be between 1 and 500"
            });
        }

        const result = await getMoviesByRuntime(
            maxRuntime,
            page,
            minRuntime
        );

        const movies = result.results.map((movie) => ({
            tmdbId: movie.id,
            title: movie.title,
            overview: movie.overview,
            releaseDate: movie.release_date,
            rating: movie.vote_average,
            voteCount: movie.vote_count,
            poster: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null
        }));

        res.json({
            feature: "Runtime-Based Recommendations",
            maximumRuntime: maxRuntime,
            minimumRuntime: minRuntime ?? null,
            currentPage: result.page,
            totalPages: result.total_pages,
            totalResults: result.total_results,
            movies
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching movies by runtime",
            error: error.response?.data || error.message
        });
    }
});

// ==========================================
// USER-SPECIFIC SAVED MOVIE ROUTES
// ==========================================

// Get all saved movies from MongoDB
app.get("/movies", auth, async (req, res) => {
    try {
        const movies = await Movie.find({
            userId: req.userId
        });

        res.json(movies);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching movies",
            error: error.message
        });
    }
});

// Get movies with pagination
app.get("/movies/paginated", auth, async (req, res) => {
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

        const movies = await Movie.find({
            userId: req.userId
        })
            .skip(skip)
            .limit(limit);

        const totalMovies = await Movie.countDocuments({
            userId: req.userId
        });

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

// Get favorite movies
app.get("/movies/favorites", auth, async (req, res) => {
    try {
        const favoriteMovies = await Movie.find({
            userId: req.userId,
            isFavorite: true
        });

        res.json(favoriteMovies);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching favorite movies",
            error: error.message
        });
    }
});

// Get watchlist movies
app.get("/movies/watchlist", auth, async (req, res) => {
    try {
        const movies = await Movie.find({
            userId: req.userId,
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

// Get top-rated movies
app.get("/movies/top-rated", auth, async (req, res) => {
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
            userId: req.userId,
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
app.get("/movies/sort", auth, async (req, res) => {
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

        const movies = await Movie.find({
            userId: req.userId
        }).sort({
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

// Add a movie directly to MongoDB
app.post("/movies", auth, async (req, res) => {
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

        const newMovie = await Movie.create({
            userId: req.userId,
            tmdbId: req.body.tmdbId,
            title: req.body.title.trim(),
            overview: req.body.overview,
            releaseDate: req.body.releaseDate,
            rating: req.body.rating,
            poster: req.body.poster,
            isFavorite: req.body.isFavorite ?? false,
            isWatchlisted: req.body.isWatchlisted ?? false
        });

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

// ==========================================
// PUBLIC TMDB SEARCH AND DISCOVERY
// ==========================================

// Search movies using TMDB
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

// Discover movies with filters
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

// ==========================================
// ADVANCED SEARCH FOR A USER'S SAVED MOVIES
// ==========================================

app.get("/movies/advanced-search", auth, async (req, res) => {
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

        if (
            minRating !== undefined &&
            maxRating !== undefined &&
            Number(minRating) > Number(maxRating)
        ) {
            return res.status(400).json({
                message: "Minimum rating cannot exceed maximum rating"
            });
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

        const movies = await Movie.find({
            ...filter,
            userId: req.userId
        }).sort({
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

// ==========================================
// SAVE A MOVIE FROM TMDB TO MONGODB
// ==========================================

app.post("/movies/save", auth, async (req, res) => {
    try {
        const { tmdbId } = req.body;

        if (!tmdbId) {
            return res.status(400).json({
                message: "Please provide a TMDB ID"
            });
        }

        const existingMovie = await Movie.findOne({
            tmdbId: Number(tmdbId),
            userId: req.userId
        });

        if (existingMovie) {
            return res.status(409).json({
                message: "This movie is already saved",
                movie: existingMovie
            });
        }

        const movie = await getMovieDetails(tmdbId);

        const savedMovie = await Movie.create({
            userId: req.userId,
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

// ==========================================
// MOVIE DETAILS AND CAST
// ==========================================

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
                : null,

            backdrop_path: movie.backdrop_path
                ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
                : null
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching movie details",
            error: error.response?.data || error.message
        });
    }
});

// Get movie cast and crew
app.get("/movies/:tmdbId/credits", async (req, res) => {
    try {
        const movieId = Number(req.params.tmdbId);

        if (!Number.isInteger(movieId) || movieId <= 0) {
            return res.status(400).json({
                message: "Please provide a valid TMDB movie ID"
            });
        }

        const credits = await getMovieCredits(movieId);

        res.json({
            movieId,
            totalCast: credits.cast.length,
            cast: credits.cast.map((person) => ({
                id: person.id,
                name: person.name,
                character: person.character,
                profile: person.profile_path
                    ? `https://image.tmdb.org/t/p/w500${person.profile_path}`
                    : null
            })),
            crew: credits.crew.map((person) => ({
                id: person.id,
                name: person.name,
                department: person.department,
                job: person.job,
                profile: person.profile_path
                    ? `https://image.tmdb.org/t/p/w500${person.profile_path}`
                    : null
            }))
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching movie cast and crew",
            error: error.response?.data || error.message
        });
    }
});

// ==========================================
// PERSONALIZED RECOMMENDATIONS
// ==========================================


app.get("/movies/personalized-recommendations", auth, async (req, res) => {
    try {
        // 1. Fetch all favorite movies for the logged-in user
        const favoriteMovies = await Movie.find({
            userId: req.userId,
            isFavorite: true
        }).select("tmdbId title");

        if (favoriteMovies.length === 0) {
            return res.json({
                message: "Add movies to your favorites to get personalized recommendations",
                basedOn: [],
                preferredLanguage: null,
                totalResults: 0,
                recommendations: []
            });
        }

        // 2. Helper function to process TMDB requests in batches
        const runInBatches = async (items, task, batchSize = 5) => {
            const results = [];

            for (let i = 0; i < items.length; i += batchSize) {
                const batch = items.slice(i, i + batchSize);

                const batchResults = await Promise.all(
                    batch.map(item =>
                        task(item).catch(error => {
                            console.error("TMDB request failed:", error.message);
                            return null;
                        })
                    )
                );

                results.push(...batchResults);
            }

            return results;
        };

        // 3. Fetch details of all favorite movies
        const favoriteDetails = await runInBatches(
            favoriteMovies,
            movie => getMovieDetails(movie.tmdbId)
        );

        // 4. Calculate preferred languages and genres
        const languageCounts = new Map();
        const genreCounts = new Map();

        favoriteDetails.forEach(details => {
            if (!details) return;

            if (details.original_language) {
                const language = details.original_language;

                languageCounts.set(
                    language,
                    (languageCounts.get(language) || 0) + 1
                );
            }

            (details.genres || []).forEach(genre => {
                genreCounts.set(
                    genre.id,
                    (genreCounts.get(genre.id) || 0) + 1
                );
            });
        });

        // 5. Find the user's dominant language
        let preferredLanguage = null;
        let languageShare = 0;

        if (languageCounts.size > 0) {
            const sortedLanguages = [...languageCounts.entries()]
                .sort((a, b) => b[1] - a[1]);

            preferredLanguage = sortedLanguages[0][0];

            const totalLanguages = [...languageCounts.values()]
                .reduce((total, count) => total + count, 0);

            languageShare = sortedLanguages[0][1] / totalLanguages;
        }

        // Apply language filtering when one language makes up at least 60%
        const shouldFilterLanguage = languageShare >= 0.6;

        // 6. Get recommendations from every favorite movie
        const recommendationResponses = await runInBatches(
            favoriteMovies,
            movie => getMovieRecommendations(movie.tmdbId)
        );

        const favoriteIds = new Set(
            favoriteMovies.map(movie => Number(movie.tmdbId))
        );

        const recommendationMap = new Map();

        // 7. Combine and score recommendations
        recommendationResponses.forEach(response => {
            if (!response || !response.results) return;

            response.results.forEach(movie => {
                const movieId = Number(movie.id);

                // Exclude movies already in Favorites
                if (favoriteIds.has(movieId)) return;

                // Respect the dominant language preference
                if (
                    shouldFilterLanguage &&
                    movie.original_language !== preferredLanguage
                ) {
                    return;
                }

                // Find matching genres
                const matchingGenres = (movie.genre_ids || [])
                    .filter(id => genreCounts.has(id));

                const genreScore = matchingGenres.reduce(
                    (total, id) => total + genreCounts.get(id),
                    0
                );

                const languageScore =
                    preferredLanguage &&
                    movie.original_language === preferredLanguage
                        ? 100
                        : 0;

                const ratingScore = (movie.vote_average || 0) * 0.1;

                const totalScore =
                    genreScore + languageScore + ratingScore;

                if (!recommendationMap.has(movieId)) {
                    recommendationMap.set(movieId, {
                        tmdbId: movie.id,
                        title: movie.title,
                        overview: movie.overview,
                        releaseDate: movie.release_date,
                        rating: movie.vote_average,
                        poster: movie.poster_path
                            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                            : null,
                        score: totalScore,
                        matchingGenres: matchingGenres.length
                    });
                } else {
                    const existing = recommendationMap.get(movieId);

                    // Keep the strongest score for duplicate recommendations
                    existing.score = Math.max(
                        existing.score,
                        totalScore
                    );

                    existing.matchingGenres = Math.max(
                        existing.matchingGenres,
                        matchingGenres.length
                    );
                }
            });
        });

        // 8. Sort by preference score and select the top 20
        const recommendations = Array.from(
            recommendationMap.values()
        )
            .sort((a, b) =>
                b.score - a.score ||
                b.rating - a.rating
            )
            .slice(0, 20)
            .map(({ score, matchingGenres, ...movie }) => movie);

        // 9. Return recommendations to the frontend
        return res.json({
            basedOn: favoriteMovies.map(movie => ({
                tmdbId: movie.tmdbId,
                title: movie.title
            })),
            preferredLanguage: shouldFilterLanguage
                ? preferredLanguage
                : null,
            totalResults: recommendations.length,
            recommendations
        });

    } catch (error) {
        console.error("Personalized recommendations error:", error);

        return res.status(500).json({
            message: "Error generating personalized recommendations",
            error: error.response?.data || error.message
        });
    }
});


// Get recommendations for one particular movie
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

// ==========================================
// UPDATE FAVORITES AND WATCHLIST
// ==========================================

// Add or remove a movie from watchlist
app.patch("/movies/:tmdbId/watchlist", auth, async (req, res) => {
    try {
        const { isWatchlisted } = req.body;

        if (typeof isWatchlisted !== "boolean") {
            return res.status(400).json({
                message: "Please provide isWatchlisted as true or false"
            });
        }

        const updatedMovie = await Movie.findOneAndUpdate(
            {
                tmdbId: Number(req.params.tmdbId),
                userId: req.userId
            },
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
// Mark or unmark a movie as favorite

// Mark or unmark a movie as favorite
app.patch("/movies/:id/favorite", auth, async (req, res) => {
    try {
        const { isFavorite } = req.body;

        if (typeof isFavorite !== "boolean") {
            return res.status(400).json({
                message: "Please provide isFavorite as true or false"
            });
        }

        const tmdbId = Number(req.params.id);

        if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
            return res.status(400).json({
                message: "Please provide a valid TMDB movie ID"
            });
        }

        const updatedMovie = await Movie.findOneAndUpdate(
            {
                tmdbId: tmdbId,
                userId: req.userId
            },
            { isFavorite },
            { new: true, runValidators: true }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                message: "Movie not found in your saved movies"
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


// ==========================================
// GET, UPDATE AND DELETE SAVED MOVIES
// ==========================================

// Get a saved movie by MongoDB ID
// Get a saved movie by MongoDB ID
app.get("/movies/:id", auth, async (req, res) => {
    try {
        const movie = await Movie.findOne({
            _id: req.params.id,
            userId: req.userId
        });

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
app.put("/movies/:id", auth, async (req, res) => {
    try {
        const allowedUpdates = [
            "title",
            "overview",
            "releaseDate",
            "rating",
            "poster",
            "isFavorite",
            "isWatchlisted"
        ];

        const updates = {};

        for (const key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                updates[key] = req.body[key];
            }
        }

        const updatedMovie = await Movie.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            updates,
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
app.delete("/movies/:id", auth, async (req, res) => {
    try {
        const deletedMovie = await Movie.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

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

// ==========================================
// ERROR HANDLING
// ==========================================

// Handle unknown routes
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