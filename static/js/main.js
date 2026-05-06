// ── Helpers ──────────────────────────────────────────────────
function createMovieCard(movie, isFav = false) {
  const card = document.createElement("div");
  card.className = "movie-card";

  const poster = movie.poster_url
    ? `<img src="${movie.poster_url}" alt="${movie.title}" loading="lazy"/>`
    : `<div class="no-poster">Sin imagen</div>`;

  const rating = movie.vote_average
    ? `⭐ ${parseFloat(movie.vote_average).toFixed(1)}`
    : "Sin calificación";

  card.innerHTML = `
    ${poster}
    <button class="fav-btn" data-id="${movie.id}" title="${isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}">
      ${isFav ? "❤️" : "🤍"}
    </button>
    <div class="card-info">
      <div class="card-title">${movie.title}</div>
      <div class="card-rating">${rating}</div>
    </div>
  `;

  // Click en la tarjeta → detalle
  card.addEventListener("click", (e) => {
    if (!e.target.closest(".fav-btn")) {
      window.location.href = `/movie/${movie.id}`;
    }
  });

  // Click en favorito
  card.querySelector(".fav-btn").addEventListener("click", async (e) => {
    e.stopPropagation();
    await toggleFavorite(movie, card.querySelector(".fav-btn"), isFav);
  });

  return card;
}

async function toggleFavorite(movie, btn, currentlyFav) {
  if (currentlyFav) {
    await fetch(`/api/favorites/${movie.id}`, { method: "DELETE" });
    btn.textContent = "🤍";
    btn.title = "Agregar a favoritos";
    loadFavorites(); // refrescar sección
  } else {
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
      }),
    });
    btn.textContent = "❤️";
    btn.title = "Quitar de favoritos";
    loadFavorites();
  }
}

// ── Búsqueda ──────────────────────────────────────────────────
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultsSection = document.getElementById("results-section");
const searchResults = document.getElementById("searchResults");

async function searchMovies() {
  const query = searchInput.value.trim();
  if (!query) return;

  searchResults.innerHTML = '<p class="empty-msg">Buscando...</p>';
  resultsSection.style.display = "block";

  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  const favIds = await getFavIds();

  searchResults.innerHTML = "";

  if (!data.results || data.results.length === 0) {
    searchResults.innerHTML = '<p class="empty-msg">No se encontraron resultados.</p>';
    return;
  }

  data.results.forEach((movie) => {
    searchResults.appendChild(createMovieCard(movie, favIds.has(movie.id)));
  });
}

searchBtn.addEventListener("click", searchMovies);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchMovies();
});

// ── Tendencias ────────────────────────────────────────────────
async function loadTrending() {
  const grid = document.getElementById("trendingGrid");
  grid.innerHTML = '<p class="empty-msg">Cargando...</p>';

  const res = await fetch("/api/trending");
  const data = await res.json();
  const favIds = await getFavIds();

  grid.innerHTML = "";
  (data.results || []).slice(0, 12).forEach((movie) => {
    grid.appendChild(createMovieCard(movie, favIds.has(movie.id)));
  });
}

// ── Favoritos ─────────────────────────────────────────────────
async function getFavIds() {
  const res = await fetch("/api/favorites");
  const favs = await res.json();
  return new Set(favs.map((f) => f.movie_id));
}

async function loadFavorites() {
  const grid = document.getElementById("favoritesGrid");
  const res = await fetch("/api/favorites");
  const favs = await res.json();

  grid.innerHTML = "";

  if (favs.length === 0) {
    grid.innerHTML = '<p class="empty-msg">Aún no tienes favoritos. ¡Agrega algunas películas!</p>';
    return;
  }

  favs.forEach((fav) => {
    const movie = {
      id: fav.movie_id,
      title: fav.title,
      poster_path: fav.poster_path,
      poster_url: fav.poster_path
        ? `https://image.tmdb.org/t/p/w500${fav.poster_path}`
        : null,
      vote_average: fav.vote_average,
      release_date: fav.release_date,
    };
    grid.appendChild(createMovieCard(movie, true));
  });
}

// ── Inicio ────────────────────────────────────────────────────
loadTrending();
loadFavorites();
