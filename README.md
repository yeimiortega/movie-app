# 🎬 CineScope — App de películas con Python + Flask

Proyecto de portafolio: buscador de películas con favoritos, construido con Python, Flask y la API de TMDB.

## 🚀 Cómo correrlo localmente

### 1. Clona el repositorio
```bash
git clone https://github.com/TU_USUARIO/movie-app.git
cd movie-app
```

### 2. Crea un entorno virtual
```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
```

### 3. Instala dependencias
```bash
pip install -r requirements.txt
```

### 4. Obtén tu API key de TMDB
- Crea cuenta en https://www.themoviedb.org
- Ve a Configuración → API → Solicitar API key (gratuita)
- Copia tu API key

### 5. Configura la API key
Abre `app.py` y reemplaza:
```python
TMDB_API_KEY = "TU_API_KEY_AQUI"
```

### 6. Corre la app
```bash
python app.py
```
Abre http://localhost:5000 en tu navegador.

---

## 🛠️ Stack tecnológico

| Tecnología | Uso |
|-----------|-----|
| Python 3 | Lenguaje base |
| Flask | Framework web |
| SQLite | Base de datos para favoritos |
| TMDB API | Datos de películas |
| HTML/CSS/JS | Frontend |

## ✨ Funcionalidades

- 🔍 Buscar películas por nombre
- 🔥 Ver tendencias de la semana
- 🎬 Ver detalle de cada película
- ❤️ Guardar y gestionar favoritos
- 📱 Diseño responsive

## 🌐 Deploy en Render.com (gratis)

1. Crea cuenta en https://render.com
2. Conecta tu repositorio de GitHub
3. Elige "Web Service" → Python
4. Build command: `pip install -r requirements.txt`
5. Start command: `gunicorn app:app`
6. Agrega variable de entorno: `TMDB_API_KEY=tu_clave`

---

Proyecto desarrollado por [Tu Nombre] · 2024
