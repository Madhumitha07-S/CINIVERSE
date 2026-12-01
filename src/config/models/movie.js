import mongoose from "mongoose";

const movieSchema = new mongoose.Schema({
    tmdbId: {
        type: Number,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    overview: {
        type: String
    },
    releaseDate: {
        type: String
    },
    rating: {
        type: Number
    },
    poster: {
        type: String
    },
    isFavorite: {
        type: Boolean,
        default: false
    },
    isWatchlisted: {
        type: Boolean,
        default: false
    }
});

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;