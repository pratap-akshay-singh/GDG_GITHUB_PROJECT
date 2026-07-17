# GitHub Developer Finder

A responsive, single-page web application that allows users to search for GitHub developers, view their profiles, explore their repositories, and save their favorite profiles locally. 

Built with **HTML**, **CSS**, and **Vanilla JavaScript**.

## Features

- **Developer Search:** Instantly fetch and view any GitHub user's profile.
- **Profile Display:** Shows avatar, bio, location, company, followers, following, and repo counts.
- **Repository List:** Browse up to 100 repositories per user, displaying primary language, stars, forks, and last updated date.
- **Repository Filtering & Sorting:** Instantly search through a user's repositories by name or description. Sort them by Recently Updated, Most Stars, or Alphabetically.
- **Favorites System:** Save and remove favorite developers. Data is persisted across sessions using `localStorage`.
- **Recent Searches (Bonus):** Automatically tracks and saves your 5 most recently searched developers.
- **Robust Error Handling:** Gracefully handles 404 (User Not Found) and 403 (API Rate Limits).

## Setup & Execution

Since this is a vanilla HTML/CSS/JS project with no build tools required, running it is extremely simple:

1. Download or clone the repository containing `index.html`, `style.css`, and `script.js`.
2. Open `index.html` directly in any modern web browser (e.g., Chrome, Firefox, Safari).
3. Ensure you have an active internet connection so the app can fetch data from the GitHub API and load the FontAwesome icon CDN.

## Data & API Usage

This project interacts with the official GitHub REST API to retrieve live developer data.

**API Documentation:** [GitHub REST API Docs](https://docs.github.com/en/rest)

### Required Endpoints

1. **User Endpoint:** 
   `GET https://api.github.com/users/{username}`
   Used to fetch the core developer profile information.

2. **Repository Endpoint:** 
   `GET https://api.github.com/users/{username}/repos`
   Used to fetch the list of repositories owned by the user.

### Extracted Fields

**From the User Response:**
- `login`: The developer's GitHub username.
- `avatar_url`: URL to the user's profile image.
- `name`: The developer's actual display name.
- `bio`, `company`, `location`: Contextual profile details.
- `followers`, `following`, `public_repos`: Real-time user statistics.
- `html_url`: Direct link to their GitHub page.

**From the Repositories Response:**
- `name`: The title of the repository.
- `description`: The repository description.
- `language`: The primary programming language used.
- `stargazers_count`: Total stars the repository has received.
- `forks_count`: Total times the repository has been forked.
- `updated_at`: Timestamp of the last update (used for chronological sorting).
- `html_url`: Direct link to the repository on GitHub.