
# Cineverse – Movie Discovery Platform

Discover Movies. Explore Stories. Find Your Next Favorite.

## About the Project

Cineverse is a movie discovery platform that allows users to search, explore, and discover movies across different genres, languages, and release years.

The application integrates The Movie Database (TMDB) API to retrieve movie information and uses MongoDB to store saved movies, favorites, and watchlists.

The backend is built using Node.js and Express.js. The React frontend is currently under development.

## Features

- Search movies by title
- Explore movies by genre
- Discover trending movies
- Browse upcoming movies
- Filter movies by release year, language, country, and rating
- View movie details
- Get movie recommendations
- Add and manage favorite movies
- Create a personal watchlist
- Pagination and sorting
- Input validation and error handling

## Tech Stack

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**External API**
- TMDB API

**Tools**
- VS Code
- Postman
- Git and GitHub

**Frontend**
- React.js (In Development)
- CSS (Planned)

## Project Structure

INTRO-TO-BACKEND/
│
├── cineverse-frontend/
│   │
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieRow.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── CastCard.jsx
│   │   │   └── CrewCard.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Trending.jsx
│   │   │   ├── ComingSoon.jsx
│   │   │   ├── Recommended.jsx
│   │   │   ├── WorthYourWatch.jsx
│   │   │   ├── Favorites.jsx
│   │   │   ├── Watchlist.jsx
│   │   │   ├── MovieDetails.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── styles/
│   │   │   ├── App.css
│   │   │   ├── index.css
│   │   │   └── login.css
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── src/
│   └── config/
│       ├── middleware/
│       │   └── auth.js
│       │
│       ├── models/
│       │   ├── movie.js
│       │   └── user.js
│       │
│       ├── routes/
│       │   ├── movieRoutes.js
│       │   └── authRoutes.js
│       │
│       ├── services/
│       │   └── tmdb.js
│       │
│       ├── app.js
│       ├── database.js
│       └── server.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── README.md

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Madhumitha07-S/INTRO-TO-BACKEND.git
```

### 2. Navigate to the Project Folder

```bash
cd INTRO-TO-BACKEND
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
TMDB_API_KEY=your_tmdb_api_key
```

Replace the placeholder values with your own credentials.

### 5. Start the Development Server

```bash
npm run dev
```

The backend server will run at:

http://localhost:5000

## API Integration

Cineverse uses the TMDB API to retrieve movie information, including:

- Movie search results
- Movie details
- Trending movies
- Upcoming releases
- Movie recommendations
- Genre-based discovery

## Future Enhancements

- Complete React frontend
- Responsive user interface
- Improved movie discovery experience
- User authentication and personalized profiles

## Developer

Developed as a full-stack web development project.

## License

This project is created for educational and learning purposes.

