
# Cineverse ΓÇô Your Movie Discovery Platform

<p align="center">
  <strong>Discover. Explore. Save. Experience Cinema.</strong>
</p>

<p align="center">
  A full-stack movie discovery platform built with React, Node.js, Express, MongoDB, and The Movie Database (TMDB) API.
</p>

---

## Table of Contents

1. [About the Project](#about-the-project)
2. [Project Objectives](#project-objectives)
3. [Key Features](#key-features)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Structure](#project-structure)
7. [How Cineverse Works](#how-cineverse-works)
8. [Installation and Setup](#installation-and-setup)
9. [Environment Configuration](#environment-configuration)
10. [Running the Application](#running-the-application)
11. [Backend Functionality](#backend-functionality)
12. [Database Design](#database-design)
13. [External API Integration](#external-api-integration)
14. [Potential Hidden Gems](#potential-hidden-gems)
15. [Future Enhancements](#future-enhancements)
16. [Learning Outcomes](#learning-outcomes)
17. [Author](#author)

---

## About the Project

**Cineverse** is a full-stack movie discovery platform designed to make exploring movies easier, more engaging, and more personalized.

With thousands of movies available across different genres, finding something worth watching can be overwhelming. Cineverse brings movie information, discovery features, and personal watchlist management together in one platform.

Users can explore trending movies, discover upcoming releases, search for movies, explore genres, view detailed movie information, and maintain their own favorites and watchlists.

The platform also introduces a **Potential Hidden Gems** discovery feature to help users explore lesser-known movies that may deserve more attention.

Cineverse uses The Movie Database (TMDB) API to retrieve movie-related information, while its backend manages application functionality, authentication, and database operations.

### Project Information

| Category | Details |
|---|---|
| Project Name | Cineverse |
| Project Type | Full-Stack Web Application |
| Domain | Movie Discovery and Entertainment |
| Frontend | React.js |
| Backend | Node.js and Express.js |
| Database | MongoDB with Mongoose |
| External API | TMDB API |
| Frontend Development Server | Vite |
| Backend Development Server | Nodemon |

---

## Project Objectives

The main objectives of Cineverse are:

- Build a responsive and user-friendly movie discovery platform.
- Integrate a third-party movie database API.
- Develop RESTful backend services using Express.js.
- Store and manage application data using MongoDB.
- Implement user authentication.
- Allow users to organize movies into favorites and watchlists.
- Provide movie details, including ratings, descriptions, cast, and crew.
- Explore lesser-known movies through a hidden-gem discovery feature.
- Understand the complete workflow of a full-stack application.

---

## Key Features

### 1. Home Page

The home page provides an overview of movie discovery.

It highlights:

- Trending Now
- Coming Soon

The layout is designed to provide quick access to currently popular movies and upcoming releases.

### 2. Trending Movies

Explore movies that are currently receiving attention.

Users can browse movie posters and discover titles based on trending movie information provided by TMDB.

### 3. Coming Soon

Discover upcoming movie releases and explore movies that are scheduled to arrive in the future.

### 4. Movie Search

Search for movies using their titles.

The application communicates with the backend, which retrieves matching movie information from the external movie API.

### 5. Movie Details

Explore detailed information about individual movies.

Movie information can include:

- Movie title
- Overview and storyline
- Release date
- Average rating
- Movie poster
- Runtime
- Genre
- Director
- Writers
- Cast members
- Crew information

### 6. Recommended Movies

Explore movie recommendations based on available movie information and recommendation data.

### 7. Worth Your Watch

A dedicated discovery section for exploring movies that may be worth watching.

### 8. Potential Hidden Gems

One of Cineverse's discovery-focused features.

The purpose is to help users find lesser-known movies that may not receive as much attention as mainstream releases.

The current discovery criteria consider:

- Minimum rating: 7.5
- Minimum vote count: 100
- Maximum vote count: 5,000
- Maximum popularity: 20

These filters help identify movies with relatively strong ratings but comparatively limited popularity and audience reach.

**Note:** These criteria are discovery filters, not proof that a movie is objectively underrated.

### 9. Favorites

Users can save movies they particularly like and access them later.

### 10. Watchlist

Users can maintain a personal collection of movies they intend to watch.

### 11. User Authentication

Cineverse includes registration and login functionality.

The backend contains authentication middleware and a user model to support protected user-related operations.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Building the user interface |
| JavaScript | Application logic |
| CSS3 | Styling and responsive layouts |
| Vite | Frontend development and build tooling |
| Axios | HTTP communication with the backend |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend web framework |
| Mongoose | MongoDB object modeling |
| Axios | External API requests |
| Nodemon | Automatic backend restart during development |

### Database

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Mongoose | Schema definition and database operations |

### External Services

| Service | Purpose |
|---|---|
| TMDB API | Movie information, posters, ratings, cast, and crew |

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Postman (for API testing)
- PowerShell

---

## Application Architecture

Cineverse follows a client-server architecture.

The frontend communicates with the backend through HTTP requests. The backend processes requests, interacts with MongoDB when required, and retrieves movie information from TMDB.

```text
                  USER
                    |
                    v
          +--------------------+
          |   React Frontend   |
          |                    |
          |  Movie Discovery   |
          |  Search            |
          |  Movie Details     |
          |  Favorites         |
          |  Watchlist         |
          |  Authentication   |
          +--------------------+
                    |
                    | HTTP Requests
                    v
          +--------------------+
          |  Express Backend   |
          |                    |
          |  API Routes        |
          |  Authentication   |
          |  Business Logic    |
          |  TMDB Integration  |
          +--------------------+
                    |
          +---------+---------+
          |                   |
          v                   v
 +----------------+  +----------------+
 |    MongoDB     |  |    TMDB API    |
 |                |  |                |
 | Users          |  | Movie Details  |
 | Saved Movies   |  | Trending        |
 | User Data      |  | Upcoming        |
 +----------------+  | Cast and Crew   |
                     | Recommendations |
                     +----------------+
```

---

## Project Structure

The repository contains both the frontend and backend in a single project.

```text
INTRO-TO-BACKEND/
Γöé
Γö£ΓöÇΓöÇ cineverse-frontend/
Γöé   Γöé
Γöé   Γö£ΓöÇΓöÇ public/
Γöé   Γöé   Γö£ΓöÇΓöÇ favicon.svg
Γöé   Γöé   ΓööΓöÇΓöÇ icons.svg
Γöé   Γöé
Γöé   Γö£ΓöÇΓöÇ src/
Γöé   Γöé   Γö£ΓöÇΓöÇ assets/
Γöé   Γöé   Γö£ΓöÇΓöÇ api.js
Γöé   Γöé   Γö£ΓöÇΓöÇ App.jsx
Γöé   Γöé   Γö£ΓöÇΓöÇ App.css
Γöé   Γöé   Γö£ΓöÇΓöÇ index.css
Γöé   Γöé   Γö£ΓöÇΓöÇ login.jsx
Γöé   Γöé   Γö£ΓöÇΓöÇ login.css
Γöé   Γöé   Γö£ΓöÇΓöÇ main.jsx
Γöé   Γöé   ΓööΓöÇΓöÇ register.jsx
Γöé   Γöé
Γöé   Γö£ΓöÇΓöÇ .gitignore
Γöé   Γö£ΓöÇΓöÇ .oxlintrc.json
Γöé   Γö£ΓöÇΓöÇ index.html
Γöé   Γö£ΓöÇΓöÇ package.json
Γöé   Γö£ΓöÇΓöÇ package-lock.json
Γöé   ΓööΓöÇΓöÇ vite.config.js
Γöé
Γö£ΓöÇΓöÇ src/
Γöé   ΓööΓöÇΓöÇ config/
Γöé       Γöé
Γöé       Γö£ΓöÇΓöÇ middleware/
Γöé       Γöé   ΓööΓöÇΓöÇ auth.js
Γöé       Γöé
Γöé       Γö£ΓöÇΓöÇ models/
Γöé       Γöé   Γö£ΓöÇΓöÇ movie.js
Γöé       Γöé   ΓööΓöÇΓöÇ user.js
Γöé       Γöé
Γöé       Γö£ΓöÇΓöÇ routes/
Γöé       Γöé   Γö£ΓöÇΓöÇ movieRoutes.js
Γöé       Γöé   ΓööΓöÇΓöÇ authRoutes.js
Γöé       Γöé
Γöé       Γö£ΓöÇΓöÇ services/
Γöé       Γöé   ΓööΓöÇΓöÇ tmdb.js
Γöé       Γöé
Γöé       Γö£ΓöÇΓöÇ app.js
Γöé       Γö£ΓöÇΓöÇ database.js
Γöé       ΓööΓöÇΓöÇ server.js
Γöé
Γö£ΓöÇΓöÇ .gitignore
Γö£ΓöÇΓöÇ package.json
Γö£ΓöÇΓöÇ package-lock.json
ΓööΓöÇΓöÇ README.md
```

### Frontend Directory

**cineverse-frontend/**

Contains the React application.

- `public/` ΓÇô Static assets used by the frontend.
- `src/assets/` ΓÇô Frontend assets.
- `src/api.js` ΓÇô API communication with the backend.
- `src/App.jsx` ΓÇô Main application component.
- `src/App.css` ΓÇô Main application styling.
- `src/index.css` ΓÇô Global styling.
- `src/login.jsx` ΓÇô Login interface.
- `src/register.jsx` ΓÇô Registration interface.
- `src/main.jsx` ΓÇô React application entry point.
- `vite.config.js` ΓÇô Vite configuration.

### Backend Directory

**src/config/**

Contains the backend application.

- `middleware/auth.js` ΓÇô Authentication middleware.
- `models/movie.js` ΓÇô Movie database model.
- `models/user.js` ΓÇô User database model.
- `routes/movieRoutes.js` ΓÇô Movie-related API routes.
- `routes/authRoutes.js` ΓÇô Authentication-related API routes.
- `services/tmdb.js` ΓÇô Integration with TMDB.
- `app.js` ΓÇô Express application configuration.
- `database.js` ΓÇô MongoDB connection configuration.
- `server.js` ΓÇô Backend server entry point.

---

## How Cineverse Works

### Step 1: User Interaction

The user opens Cineverse and interacts with the React frontend.

### Step 2: API Request

When the user searches for a movie or opens a movie section, the frontend sends an HTTP request to the backend.

### Step 3: Backend Processing

The Express backend receives the request and processes it using the appropriate API route and service.

### Step 4: External API Communication

For movie information, the backend communicates with TMDB using the configured API key.

### Step 5: Database Operations

For user-related information and saved movie data, the backend communicates with MongoDB through Mongoose.

### Step 6: Response

The backend sends the processed response to the frontend.

### Step 7: Display

React updates the interface and displays the requested movie information.

---

## Installation and Setup

Follow these steps to run Cineverse locally.

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- MongoDB Atlas account or an accessible MongoDB instance
- TMDB API account and API key
- Visual Studio Code (recommended)

Check your Node.js and npm versions:

```bash
node -v
npm -v
```

### 1. Clone the Repository

```bash
git clone https://github.com/Madhumitha07-S/INTRO-TO-BACKEND.git
```

Navigate into the project:

```bash
cd INTRO-TO-BACKEND
```

### 2. Install Backend Dependencies

From the root directory:

```bash
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file in the repository root.

Add the environment variables required by the backend.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
TMDB_API_KEY=your_tmdb_api_key
```

Use the exact environment variable names expected by your backend source code. Never upload your actual `.env` file to GitHub.

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd cineverse-frontend
```

Install the frontend dependencies:

```bash
npm install
```

### 5. Configure Frontend API Connection

Open:

```text
cineverse-frontend/src/api.js
```

Verify that the API base URL points to your locally running backend.

For example, if your backend runs on port 5000, the local API address will use:

```text
http://localhost:5000
```

Use the actual API base URL configuration expected by your frontend code.

---

## Running the Application

Cineverse requires the frontend and backend development servers to run separately.

### Start the Backend

Open a terminal at the repository root:

```bash
npm run dev
```

The backend should start on the configured port, normally:

```text
http://localhost:5000
```

### Start the Frontend

Open another terminal:

```bash
cd cineverse-frontend
```

Start the Vite development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal, commonly:

```text
http://localhost:5173
```

Open that address in your browser.

### Application URLs

| Application | Local URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |

The frontend port may change if the default port is already occupied.

---

## Backend Functionality

The backend is responsible for handling application requests and coordinating communication between the frontend, database, and external movie API.

### Movie Functionality

The movie service supports functionality for:

- Trending movies
- Upcoming movies
- Movie search
- Genre-based discovery
- Movie details
- Movie credits
- Movie recommendations
- Top-rated movies
- Hidden-gem discovery
- Movie runtime information
- Favorites and watchlist operations

### Authentication Functionality

The authentication module contains:

- User model
- Authentication routes
- Authentication middleware
- Registration and login functionality

Protected operations can use authentication middleware to validate incoming requests.

---

## Database Design

Cineverse uses MongoDB with Mongoose for data modeling.

### Movie Model

The movie model includes fields such as:

| Field | Description |
|---|---|
| `tmdbId` | Unique movie identifier from TMDB |
| `title` | Movie title |
| `overview` | Movie description |
| `releaseDate` | Movie release date |
| `rating` | Movie rating |
| `poster` | Movie poster information |
| `isFavorite` | Favorite status |
| `isWatchlisted` | Watchlist status |

### User Model

The user model manages application user information and supports authentication-related operations.

The exact fields and validation rules are defined in:

```text
src/config/models/user.js
```

---

## External API Integration

### The Movie Database (TMDB)

Cineverse uses the TMDB API to retrieve movie-related information.

TMDB provides access to information such as:

- Movie titles
- Movie descriptions
- Posters and backdrops
- Release dates
- Ratings
- Genres
- Cast and crew
- Trending movies
- Upcoming movies
- Recommendations

API communication is managed through:

```text
src/config/services/tmdb.js
```

The API key is configured through backend environment variables.

**External API:** https://developer.themoviedb.org/

**TMDB Website:** https://www.themoviedb.org/

---

## Potential Hidden Gems

The Potential Hidden Gems feature is designed to make movie discovery more interesting.

Instead of showing only highly popular movies, Cineverse uses a combination of rating, vote count, and popularity filters to identify lesser-known titles.

Current filtering criteria:

| Parameter | Current Value |
|---|---:|
| Minimum Rating | 7.5 |
| Minimum Vote Count | 100 |
| Maximum Vote Count | 5,000 |
| Maximum Popularity | 20 |

This approach aims to surface movies that have received positive audience ratings without necessarily having mainstream popularity.

The feature is intended to encourage exploration beyond popular and trending titles.

---

## Future Enhancements

Potential improvements planned for Cineverse include:

- Personalized movie recommendations.
- Advanced movie filtering and sorting.
- Improved movie discovery algorithms.
- Enhanced user profiles.
- More detailed watch history.
- User ratings and reviews.
- Improved mobile responsiveness.
- Better loading states and error handling.
- Additional movie categories and discovery collections.
- Deployment with a production database and hosted frontend/backend.

---

## Learning Outcomes

Developing Cineverse provides practical experience with:

- React component-based development.
- Frontend and backend integration.
- REST API development.
- Node.js and Express.js.
- MongoDB and Mongoose.
- Third-party API integration.
- Authentication middleware.
- Environment variable management.
- Git and GitHub version control.
- Debugging and application architecture.

---

## Author

**Madhumitha S**

Computer Science and Engineering Student

GitHub: [Madhumitha07-S](https://github.com/Madhumitha07-S)

Project Repository: [INTRO-TO-BACKEND](https://github.com/Madhumitha07-S/INTRO-TO-BACKEND)

---

## Acknowledgements

- [The Movie Database (TMDB)](https://www.themoviedb.org/) for providing movie data and API services.
- [React](https://react.dev/) for frontend development.
- [Node.js](https://nodejs.org/) and [Express.js](https://expressjs.com/) for backend development.
- [MongoDB](https://www.mongodb.com/) for database services.

---

## Disclaimer

This project is developed for educational and portfolio purposes.

Cineverse uses the TMDB API but is not endorsed, certified, or otherwise approved by TMDB.

Movie information and related media are provided through TMDB services and are subject to their terms and attribution requirements.
