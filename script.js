// ===============================
// DOM elements
// ===============================

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const movieContainer = document.getElementById("movieContainer");
const favoritesBtn = document.getElementById("favoritesBtn");
const themeBtn = document.getElementById("themeBtn");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const topRatedBtn = document.getElementById("topRatedBtn");

const allTypeBtn = document.getElementById("allTypeBtn");
const movieTypeBtn = document.getElementById("movieTypeBtn");
const seriesTypeBtn = document.getElementById("seriesTypeBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const pageInfo = document.getElementById("pageInfo");
const topBtn = document.getElementById("topBtn");
const resultCount = document.getElementById("resultCount");

const pagination = document.querySelector(".pagination");

// ===============================
// App state
// ===============================

const API_KEY = "619913ac";

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentPage = 1;
let currentSearch = "";
let currentType = "";

// ===============================
// Initial setup
// ===============================

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

pagination.classList.add("hidden");
updatePage();

// ===============================
// Search movies
// ===============================

searchBtn.onclick = function () {
  const movieName = searchInput.value.trim();

  if (movieName === "") return;

  currentSearch = movieName;
  currentPage = 1;

  searchMovies();
};

async function searchMovies() {
  try {
    let url =
      `https://www.omdbapi.com/?apikey=${API_KEY}&s=${currentSearch}&page=${currentPage}`;

    if (currentType !== "") {
      url += `&type=${currentType}`;
    }

    movieContainer.innerHTML = '<div class="loader"></div>';

    updatePage();

    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === "False") {
      movieContainer.innerHTML = "<p>Movie not found ❌</p>";
      resultCount.innerText = "";
      pagination.classList.add("hidden");
      return;
    }

    const sortedMovies = sortMoviesByPoster(data.Search);

    resultCount.innerText =
      sortedMovies.length === 1
        ? "🎬 1 movie found"
        : `🎬 ${sortedMovies.length} movies found`;

    movieContainer.innerHTML = "";
    pagination.classList.remove("hidden");

    // Fetch detailed movie data to show rating on cards
    for (const shortMovie of sortedMovies) {
      const movie = await getMovieDetails(shortMovie.imdbID);

      movieContainer.innerHTML += createMovieCard(movie, false);
    }
  } catch {
    movieContainer.innerHTML = "<p>Something went wrong ❌</p>";
  }
}

// ===============================
// API helpers
// ===============================

async function getMovieDetails(id) {
  const url =
    `https://www.omdbapi.com/?apikey=${API_KEY}&i=${id}`;

  const response = await fetch(url);

  return await response.json();
}

function sortMoviesByPoster(movies) {
  const withPoster = movies.filter((movie) => movie.Poster !== "N/A");
  const withoutPoster = movies.filter((movie) => movie.Poster === "N/A");

  return [...withPoster, ...withoutPoster];
}

// ===============================
// Render movie cards
// ===============================

function createMovieCard(movie, isFavoritePage) {
  return `
    <div class="movie-card">
      <img
        src="${getPoster(movie.Poster)}"
        alt="Movie poster"
      >

      <h2>${movie.Title}</h2>

      <p>
        <strong>Year:</strong> ${movie.Year}
      </p>

      ${
        movie.imdbRating && movie.imdbRating !== "N/A"
          ? `<p class="rating">⭐ ${movie.imdbRating}</p>`
          : ""
      }

      <button onclick="showMovieDetails('${movie.imdbID}')">
        Details
      </button>

      ${
        isFavoritePage
          ? `<button onclick="removeFromFavorites('${movie.imdbID}')">
               Remove
             </button>`
          : ""
      }
    </div>
  `;
}

function getPoster(poster) {
  return poster !== "N/A"
    ? poster
    : "https://via.placeholder.com/300x450?text=No+Image";
}

// ===============================
// Movie details
// ===============================

async function showMovieDetails(id) {
  try {
    pagination.classList.add("hidden");
    movieContainer.innerHTML = '<div class="loader"></div>';

    const movie = await getMovieDetails(id);

    movieContainer.innerHTML = `
      <div class="movie-card">
        <img
          src="${getPoster(movie.Poster)}"
          alt="Movie poster"
        >

        <h2>${movie.Title}</h2>

        <p><strong>Year:</strong> ${movie.Year}</p>
        <p><strong>Genre:</strong> ${movie.Genre}</p>
        <p><strong>Rating:</strong> ${movie.imdbRating}</p>
        <p><strong>Runtime:</strong> ${movie.Runtime}</p>
        <p>${movie.Plot}</p>

        <button onclick="addToFavorites('${movie.imdbID}')">
          ❤️ Add to Favorites
        </button>

        <button onclick="searchMovies()">
          Back
        </button>
      </div>
    `;
  } catch {
    movieContainer.innerHTML = "<p>Something went wrong ❌</p>";
  }
}

// ===============================
// Favorites
// ===============================

function addToFavorites(id) {
  if (favorites.includes(id)) {
    alert("Movie is already in favorites ❤️");
    return;
  }

  favorites.push(id);
  localStorage.setItem("favorites", JSON.stringify(favorites));

  alert("Movie added to favorites ❤️");
}

function removeFromFavorites(id) {
  favorites = favorites.filter((movieId) => movieId !== id);

  localStorage.setItem("favorites", JSON.stringify(favorites));

  favoritesBtn.click();

  alert("Movie removed from favorites 🗑");
}

favoritesBtn.onclick = async function () {
  pagination.classList.add("hidden");
  resultCount.innerText = "";
  movieContainer.innerHTML = "";

  if (favorites.length === 0) {
    movieContainer.innerHTML = "<p>No favorite movies ❤️</p>";
    return;
  }

  for (const id of favorites) {
    const movie = await getMovieDetails(id);

    movieContainer.innerHTML += createMovieCard(movie, true);
  }
};

// ===============================
// Top rated
// ===============================

topRatedBtn.onclick = async function () {
  if (!currentSearch) {
    movieContainer.innerHTML = "<p>Search movies first ⭐</p>";
    return;
  }

  pagination.classList.add("hidden");
  movieContainer.innerHTML = '<div class="loader"></div>';

  const url =
    `https://www.omdbapi.com/?apikey=${API_KEY}&s=${currentSearch}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.Response === "False") {
    movieContainer.innerHTML = "<p>No movies found ❌</p>";
    return;
  }

  const movies = [];

  for (const shortMovie of data.Search) {
    const movie = await getMovieDetails(shortMovie.imdbID);

    if (movie.imdbRating !== "N/A") {
      movies.push(movie);
    }
  }

  movies.sort((a, b) => Number(b.imdbRating) - Number(a.imdbRating));

  movieContainer.innerHTML = "";

  movies.forEach((movie) => {
    movieContainer.innerHTML += createMovieCard(movie, false);
  });

  if (movies.length === 0) {
    movieContainer.innerHTML = "<p>No rated movies found ⭐</p>";
  }
};

// ===============================
// Filters and categories
// ===============================

function searchCategory(category) {
  searchInput.value = category;

  currentSearch = category;
  currentPage = 1;

  searchMovies();
}

allTypeBtn.onclick = function () {
  currentType = "";
  currentPage = 1;

  searchMovies();
};

movieTypeBtn.onclick = function () {
  currentType = "movie";
  currentPage = 1;

  searchMovies();
};

seriesTypeBtn.onclick = function () {
  currentType = "series";
  currentPage = 1;

  searchMovies();
};

// ===============================
// Pagination
// ===============================

nextBtn.onclick = function () {
  currentPage++;

  searchMovies();
};

prevBtn.onclick = function () {
  if (currentPage > 1) {
    currentPage--;

    searchMovies();
  }
};

function updatePage() {
  pageInfo.innerText = `🎬 Page ${currentPage}`;

  updatePaginationButtons();
}

function updatePaginationButtons() {
  prevBtn.disabled = currentPage === 1;
}

// ===============================
// Clear search
// ===============================

clearSearchBtn.onclick = function () {
  searchInput.value = "";
  movieContainer.innerHTML = "";
  resultCount.innerText = "";

  currentSearch = "";
  currentPage = 1;

  updatePage();

  pagination.classList.add("hidden");
};

// ===============================
// Theme
// ===============================

themeBtn.onclick = function () {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
  } else {
    localStorage.setItem("theme", "light");
  }
};

// ===============================
// Keyboard support
// ===============================

searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    searchBtn.click();
  }
});

// ===============================
// Scroll to top
// ===============================

window.addEventListener("scroll", function () {
  if (window.scrollY > 300) {
    topBtn.classList.add("show");
  } else {
    topBtn.classList.remove("show");
  }
});

topBtn.onclick = function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};