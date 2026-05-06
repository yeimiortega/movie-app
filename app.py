from flask import Flask, render_template, request, jsonify
import requests
import sqlite3
import os

app = Flask(__name__)

# 🔑 Reemplaza esto con tu API key de TMDB (https://www.themoviedb.org/settings/api)
TMDB_API_KEY = "c0cccc95bcde0a6c97d3c6a7bf593cc3"
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500"

# ─── Base de datos ────────────────────────────────────────────────────────────

def init_db():
    conn = sqlite3.connect("favorites.db")
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY,
            movie_id INTEGER UNIQUE,
            title TEXT,
            poster_path TEXT,
            vote_average REAL,
            release_date TEXT
        )
    """)
    conn.commit()
    conn.close()

def get_db():
    conn = sqlite3.connect("favorites.db")
    conn.row_factory = sqlite3.Row
    return conn

# ─── Rutas principales ────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/movie/<int:movie_id>")
def movie_detail(movie_id):
    return render_template("movie.html", movie_id=movie_id)

# ─── API: Películas ───────────────────────────────────────────────────────────

@app.route("/api/search")
def search_movies():
    query = request.args.get("q", "")
    if not query:
        return jsonify({"results": []})

    response = requests.get(f"{TMDB_BASE_URL}/search/movie", params={
        "api_key": TMDB_API_KEY,
        "query": query,
        "language": "es-MX"
    })
    data = response.json()

    # Agregar URL completa del póster
    for movie in data.get("results", []):
        if movie.get("poster_path"):
            movie["poster_url"] = TMDB_IMAGE_URL + movie["poster_path"]
        else:
            movie["poster_url"] = None

    return jsonify(data)

@app.route("/api/movie/<int:movie_id>")
def get_movie(movie_id):
    response = requests.get(f"{TMDB_BASE_URL}/movie/{movie_id}", params={
        "api_key": TMDB_API_KEY,
        "language": "es-MX"
    })
    data = response.json()

    if data.get("poster_path"):
        data["poster_url"] = TMDB_IMAGE_URL + data["poster_path"]

    return jsonify(data)

@app.route("/api/trending")
def get_trending():
    response = requests.get(f"{TMDB_BASE_URL}/trending/movie/week", params={
        "api_key": TMDB_API_KEY,
        "language": "es-MX"
    })
    data = response.json()

    for movie in data.get("results", []):
        if movie.get("poster_path"):
            movie["poster_url"] = TMDB_IMAGE_URL + movie["poster_path"]

    return jsonify(data)

# ─── API: Favoritos ───────────────────────────────────────────────────────────

@app.route("/api/favorites", methods=["GET"])
def get_favorites():
    conn = get_db()
    favorites = conn.execute("SELECT * FROM favorites").fetchall()
    conn.close()
    return jsonify([dict(f) for f in favorites])

@app.route("/api/favorites", methods=["POST"])
def add_favorite():
    data = request.json
    conn = get_db()
    try:
        conn.execute("""
            INSERT INTO favorites (movie_id, title, poster_path, vote_average, release_date)
            VALUES (?, ?, ?, ?, ?)
        """, (data["movie_id"], data["title"], data.get("poster_path"),
              data.get("vote_average"), data.get("release_date")))
        conn.commit()
        return jsonify({"success": True, "message": "Agregado a favoritos"})
    except sqlite3.IntegrityError:
        return jsonify({"success": False, "message": "Ya está en favoritos"}), 400
    finally:
        conn.close()

@app.route("/api/favorites/<int:movie_id>", methods=["DELETE"])
def remove_favorite(movie_id):
    conn = get_db()
    conn.execute("DELETE FROM favorites WHERE movie_id = ?", (movie_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Eliminado de favoritos"})

@app.route("/api/favorites/<int:movie_id>", methods=["GET"])
def check_favorite(movie_id):
    conn = get_db()
    result = conn.execute("SELECT 1 FROM favorites WHERE movie_id = ?", (movie_id,)).fetchone()
    conn.close()
    return jsonify({"is_favorite": result is not None})

# ─── Inicio ───────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
