import "dotenv/config";
import app from "./app.js";
import connectDB from "./database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("MongoDB unavailable. Starting server without database.");
    }

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();