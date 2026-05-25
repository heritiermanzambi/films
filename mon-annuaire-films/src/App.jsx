import { useState, useEffect } from 'react';
import './App.css';

const API_KEY = 'eb47ab7c'; // Remplace par ta clé OMDb

function App() {
  // --- ÉTATS (STATES) ---
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null); // Contient les détails si un film est cliqué
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Bonus : Gérer les favoris avec le LocalStorage au démarrage
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('movieFavorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Sauvegarder les favoris à chaque modification
  useEffect(() => {
    localStorage.setItem('movieFavorites', JSON.stringify(favorites));
  }, [favorites]);

  // --- FONCTIONS ---

  // 1. Rechercher des films
  const searchMovies = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setSelectedMovie(null); // On ferme les détails si on relance une recherche

    try {
      const response = await fetch(`https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`);
      const data = await fetch(response.url); // Petite astuce pour forcer le bon format
      const jsonData = await response.json();

      if (jsonData.Response === "True") {
        setMovies(jsonData.Search);
      } else {
        setError(jsonData.Error);
        setMovies([]);
      }
    } catch (err) {
      setError("Erreur lors de la connexion à l'API.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Voir les détails d'un film
  const fetchMovieDetails = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(`https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`);
      const data = await response.json();
      setSelectedMovie(data);
    } catch (err) {
      setError("Impossible de charger les détails.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Ajouter / Retirer des favoris
  const toggleFavorite = (movie, e) => {
    e.stopPropagation(); // Évite de cliquer sur la carte et d'ouvrir les détails en même temps
    const isFav = favorites.find(fav => fav.imdbID === movie.imdbID);
    if (isFav) {
      setFavorites(favorites.filter(fav => fav.imdbID !== movie.imdbID));
    } else {
      setFavorites([...favorites, movie]);
    }
  };

  // --- RENDU (AFFICHAGE) ---

  // Vue 1 : Les détails d'un film
  if (selectedMovie) {
    return (
      <div className="app-container">
        <button className="btn-back" onClick={() => setSelectedMovie(null)}>
          ⬅ Retour aux résultats
        </button>
        <div className="movie-details">
          <img 
            src={selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : 'https://via.placeholder.com/300x450?text=Pas+d+image'} 
            alt={selectedMovie.Title} 
          />
          <div className="details-info">
            <h2>{selectedMovie.Title} ({selectedMovie.Year})</h2>
            <p><strong>⭐ Note :</strong> {selectedMovie.imdbRating}/10</p>
            <p><strong>🎭 Casting :</strong> {selectedMovie.Actors}</p>
            <p><strong>🎬 Réalisateur :</strong> {selectedMovie.Director}</p>
            <p className="synopsis"><strong>Synopsis :</strong> {selectedMovie.Plot}</p>
          </div>
        </div>
      </div>
    );
  }

  // Vue 2 : La recherche et la liste
  return (
    <div className="app-container">
      <h1>🍿 Mon Annuaire Ciné</h1>
      
      <form onSubmit={searchMovies} className="search-form">
        <input
          type="text"
          placeholder="Rechercher un film (ex: Batman, Matrix...)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">Rechercher</button>
      </form>

      {loading && <p className="loading">Chargement en cours...</p>}
      {error && <p className="error">{error}</p>}

      {/* Bonus : Grille responsive */}
      <div className="movies-grid">
        {movies.map((movie) => {
          const isFavorite = favorites.some(fav => fav.imdbID === movie.imdbID);
          
          return (
            <div 
              key={movie.imdbID} 
              className="movie-card"
              onClick={() => fetchMovieDetails(movie.imdbID)}
            >
              <div className="poster-container">
                <img 
                  src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=Pas+d+image'} 
                  alt={movie.Title} 
                />
                <button 
                  className="fav-btn" 
                  onClick={(e) => toggleFavorite(movie, e)}
                  title="Ajouter aux favoris"
                >
                  {isFavorite ? '❤️' : '🤍'}
                </button>
              </div>
              <div className="movie-info">
                <h3>{movie.Title}</h3>
                <p>{movie.Year}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default App;