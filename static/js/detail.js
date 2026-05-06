// movieId viene del template HTML (movie.html)

async function loadMovieDetail() {
  const wrapper = document.getElementById("movieDetail");

  const [movieRes, favRes] = await Promise.all([
    fetch(`/api/movie/${movieId}`),
    fetch(`/api/favorites/${movieId}`),
  ]);

  const movie = await movieRes.json();
  const favData = await favRes.json();
  let isFav = favData.is_favorite;

  const poster = movie.poster_url
    ? `<div class="detail-poster"><img src="${movie.poster_url}" alt="${movie.title}"/></div>`
    : "";

  const genres = (movie.genres || [])
    .map((g) => `<span class="genre-tag">${g.name}</span>`)
    .join("");

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const runtime = movie.runtime ? `${movie.runtime} min` : "";
  const rating = movie.vote_average
    ? `⭐ ${parseFloat(movie.vote_average).toFixed(1)}`
    : "";

  wrapper.innerHTML = `
    <div class="detail-grid">
      ${poster}
      <div class="detail-info">
        <h1>${movie.title}</h1>
        <div class="detail-meta">
          <span>${year}</span>
          ${runtime ? `<span>${runtime}</span>` : ""}
          ${rating ? `<span class="rating">${rating}</span>` : ""}
        </div>
        <div class="detail-genres">${genres}</div>
        <p class="detail-overview">${movie.overview || "Sin descripción disponible."}</p>
        <button class="detail-fav-btn ${isFav ? "is-fav" : ""}" id="favBtn">
          ${isFav ? "❤️ En favoritos" : "🤍 Agregar a favoritos"}
        </button>
      </div>
    </div>
  `;

  document.getElementById("favBtn").addEventListener("click", async () => {
    const btn = document.getElementById("favBtn");

    if (isFav) {
      await fetch(`/api/favorites/${movieId}`, { method: "DELETE" });
      isFav = false;
      btn.textContent = "🤍 Agregar a favoritos";
      btn.classList.remove("is-fav");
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
      isFav = true;
      btn.textContent = "❤️ En favoritos";
      btn.classList.add("is-fav");
    }
  });
}

loadMovieDetail();
