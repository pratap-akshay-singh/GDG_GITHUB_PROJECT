// DOM Elements
const elements = {
    form: document.getElementById('search-form'),
    input: document.getElementById('search-input'),
    error: document.getElementById('error-message'),
    loading: document.getElementById('loading'),
    dashboard: document.getElementById('dashboard'),
    profileCard: document.getElementById('profile-card'),
    reposContainer: document.getElementById('repos-container'),
    repoSearch: document.getElementById('repo-search'),
    repoSort: document.getElementById('repo-sort'),
    favList: document.getElementById('favorites-list'),
    recentList: document.getElementById('recent-list')
};

// Application State
let state = {
    currentUser: null,
    currentRepos: [],
    favorites: JSON.parse(localStorage.getItem('github_favorites')) || [],
    recentSearches: JSON.parse(localStorage.getItem('github_recents')) || []
};

// API Base
const API_URL = 'https://api.github.com/users';

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderFavorites();
    renderRecents();
});

// Event Listeners
elements.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = elements.input.value.trim();
    if (username) await searchDeveloper(username);
});

elements.repoSearch.addEventListener('input', updateReposUI);
elements.repoSort.addEventListener('change', updateReposUI);

// Main Search Logic
async function searchDeveloper(username) {
    hideError();
    showLoading();
    elements.dashboard.classList.add('hidden');

    try {
        const [userRes, reposRes] = await Promise.all([
            fetch(`${API_URL}/${username}`),
            fetch(`${API_URL}/${username}/repos?per_page=100`)
        ]);

        if (userRes.status === 404) throw new Error('Developer not found.');
        if (userRes.status === 403) throw new Error('API Rate limit exceeded. Try again later.');
        if (!userRes.ok) throw new Error('An error occurred while fetching data.');

        const user = await userRes.json();
        const repos = await reposRes.json();

        state.currentUser = user;
        state.currentRepos = repos;
        
        saveRecent(user.login);
        renderDashboard();
    } catch (err) {
        showError(err.message);
    } finally {
        hideLoading();
    }
}

// UI Rendering
function renderDashboard() {
    renderProfile();
    updateReposUI();
    elements.dashboard.classList.remove('hidden');
}

function renderProfile() {
    const { login, avatar_url, name, bio, company, location, followers, following, public_repos, html_url } = state.currentUser;
    const isFav = state.favorites.includes(login);

    elements.profileCard.innerHTML = `
        <div class="profile-header">
            <img src="${avatar_url}" alt="${login}" class="avatar">
            <h2>${name || login}</h2>
            <p style="color: var(--text-muted)">@${login}</p>
        </div>
        ${bio ? `<p class="profile-details" style="font-style: italic;">${bio}</p>` : ''}
        <div class="profile-stats">
            <span><i class="fas fa-users"></i> ${followers} followers</span>
            <span>&middot;</span>
            <span>${following} following</span>
        </div>
        <div class="profile-details">
            ${company ? `<p><i class="far fa-building"></i> ${company}</p>` : ''}
            ${location ? `<p><i class="fas fa-map-marker-alt"></i> ${location}</p>` : ''}
            <p><i class="fas fa-book"></i> ${public_repos} public repos</p>
        </div>
        <button class="btn-block btn-outline btn-favorite ${isFav ? 'saved' : ''}" onclick="toggleFavorite('${login}')">
            <i class="fas fa-star"></i> ${isFav ? 'Remove from Favorites' : 'Save to Favorites'}
        </button>
        <a href="${html_url}" target="_blank" class="btn-block btn-outline" style="margin-top: 0.5rem">
            View on GitHub <i class="fas fa-external-link-alt"></i>
        </a>
    `;
}

function updateReposUI() {
    const searchTerm = elements.repoSearch.value.toLowerCase();
    const sortBy = elements.repoSort.value;

    let filtered = state.currentRepos.filter(repo => 
        repo.name.toLowerCase().includes(searchTerm) || 
        (repo.description && repo.description.toLowerCase().includes(searchTerm))
    );

    filtered.sort((a, b) => {
        if (sortBy === 'stars') return b.stargazers_count - a.stargazers_count;
        if (sortBy === 'updated') return new Date(b.updated_at) - new Date(a.updated_at);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
    });

    elements.reposContainer.innerHTML = filtered.map(repo => `
        <div class="repo-card">
            <h3><a href="${repo.html_url}" target="_blank">${repo.name}</a></h3>
            ${repo.description ? `<p class="repo-desc">${repo.description}</p>` : ''}
            <div class="repo-meta">
                ${repo.language ? `<span><span class="lang-dot"></span>${repo.language}</span>` : ''}
                <span><i class="far fa-star"></i> ${repo.stargazers_count}</span>
                <span><i class="fas fa-code-branch"></i> ${repo.forks_count}</span>
                <span>Updated on ${new Date(repo.updated_at).toLocaleDateString()}</span>
            </div>
        </div>
    `).join('') || '<p>No repositories found matching your search.</p>';
}

// Local Storage Features
function toggleFavorite(username) {
    if (state.favorites.includes(username)) {
        state.favorites = state.favorites.filter(u => u !== username);
    } else {
        state.favorites.push(username);
    }
    localStorage.setItem('github_favorites', JSON.stringify(state.favorites));
    renderProfile(); // Update button state
    renderFavorites();
}

function removeFavorite(username) {
    state.favorites = state.favorites.filter(u => u !== username);
    localStorage.setItem('github_favorites', JSON.stringify(state.favorites));
    if (state.currentUser && state.currentUser.login === username) renderProfile();
    renderFavorites();
}

function renderFavorites() {
    elements.favList.innerHTML = state.favorites.length ? state.favorites.map(user => `
        <li>
            <span class="clickable-user" onclick="loadFromSidebar('${user}')">@${user}</span>
            <button onclick="removeFavorite('${user}')"><i class="fas fa-trash"></i></button>
        </li>
    `).join('') : '<li style="color: var(--text-muted)">No favorites saved yet.</li>';
}

function saveRecent(username) {
    state.recentSearches = state.recentSearches.filter(u => u !== username);
    state.recentSearches.unshift(username);
    if (state.recentSearches.length > 5) state.recentSearches.pop(); // Keep last 5
    localStorage.setItem('github_recents', JSON.stringify(state.recentSearches));
    renderRecents();
}

function renderRecents() {
    elements.recentList.innerHTML = state.recentSearches.length ? state.recentSearches.map(user => `
        <li>
            <span class="clickable-user" onclick="loadFromSidebar('${user}')">@${user}</span>
        </li>
    `).join('') : '<li style="color: var(--text-muted)">No recent searches.</li>';
}

function loadFromSidebar(username) {
    elements.input.value = username;
    searchDeveloper(username);
}

// Utility Functions
function showError(msg) {
    elements.error.textContent = msg;
    elements.error.classList.remove('hidden');
}

function hideError() {
    elements.error.classList.add('hidden');
}

function showLoading() {
    elements.loading.classList.remove('hidden');
}

function hideLoading() {
    elements.loading.classList.add('hidden');
}