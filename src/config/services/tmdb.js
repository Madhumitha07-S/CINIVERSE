import axios from "axios";

const tmdb = axios.create({
    baseURL: "https://api.themoviedb.org/3",
    params: {
        api_key: process.env.TMDB_API_KEY
    }
});

// Search movies by title
export const searchMovies = async (movieName) => {
    const response = await tmdb.get("/search/movie", {
        params: {
            query: movieName
        }
    });

    return response.data;
};

// Get details for one movie
export const getMovieDetails = async (movieId) => {
    const response = await tmdb.get(`/movie/${movieId}`);
    return response.data;
};

// Get movie recommendations
export const getMovieRecommendations = async (movieId) => {
    const response = await tmdb.get(
        `/movie/${movieId}/recommendations`
    );

    return response.data;
};

// Get trending movies
export const getTrendingMovies = async (timeWindow = "week") => {
    const response = await tmdb.get(`/trending/movie/${timeWindow}`);
    return response.data;
};

// Get upcoming movies
export const getUpcomingMovies = async (page = 1) => {
    const response = await tmdb.get("/movie/upcoming", {
        params: {
            page
        }
    });

    return response.data;
};

// Discover movies using multiple filters
export const discoverMovies = async (filters) => {
    const params = {
        sort_by: `${filters.sortBy || "popularity"}.${filters.order || "desc"}`,
        page: filters.page || 1
    };

    if (filters.genre) {
        const genreResponse = await tmdb.get("/genre/movie/list");

        const genre = genreResponse.data.genres.find(
            (item) =>
                item.name.toLowerCase() === filters.genre.toLowerCase()
        );

        if (!genre) {
            return null;
        }

        params.with_genres = genre.id;
    }

    if (filters.year !== undefined) {
        params.primary_release_year = filters.year;
    }

    if (filters.language) {
        params.with_original_language = filters.language;
    }

    if (filters.country) {
        params.with_origin_country = filters.country;
    }

    if (filters.minRating !== undefined) {
        params["vote_average.gte"] = filters.minRating;
    }

    if (filters.minVotes !== undefined) {
        params["vote_count.gte"] = filters.minVotes;
    }

    const response = await tmdb.get("/discover/movie", {
        params
    });

    return response.data;
};

// Search movies by genre
export const searchMoviesByGenre = async (genreName) => {
    return discoverMovies({
        genre: genreName
    });
};

export default tmdb;