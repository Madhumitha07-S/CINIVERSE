
import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        tmdbId: {
            type: Number,
            required: true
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
    },
    {
        timestamps: true
    }
);

// A user can save a particular movie only once.
// Different users can save the same movie.
movieSchema.index(
    { userId: 1, tmdbId: 1 },
    { unique: true }
);

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
