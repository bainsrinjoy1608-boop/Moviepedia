const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_TOKEN = process.env.TMDB_TOKEN;

if (!TMDB_TOKEN) {
  console.error('Missing TMDB_TOKEN in .env');
  process.exit(1);
}

app.use(express.static(path.join(__dirname, 'public')));

async function tmdbFetch(endpoint) {
  const res = await fetch(`https://api.themoviedb.org/3${endpoint}`, {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${TMDB_TOKEN}`,
    },
  });
  return res.json();
}

app.get('/api/movies', async (req, res) => {
  try {
    const query = (req.query.query || '').trim();
    const lang = (req.query.lang || '').trim();
    const provider = (req.query.provider || '').trim();

    const endpoint = query
      ? `/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`
      : `/discover/movie?include_adult=false&language=en-US&page=1&sort_by=popularity.desc&watch_region=IN${
          provider ? `&with_watch_providers=${encodeURIComponent(provider)}` : '' }${lang ? `&with_original_language=${encodeURIComponent(lang)}` : ''}`;

    const data = await tmdbFetch(endpoint);
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
});

app.get('/api/movie/:id', async (req, res) => {
  try {
    const id = encodeURIComponent(req.params.id);
    const data = await tmdbFetch(
      `/movie/${id}?append_to_response=credits,images,videos,watch/providers&include_image_language=en,null`
    );
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Failed to fetch movie details' });
  }
});

app.listen(PORT, () => {
  console.log(`Moviepedia running at http://localhost:${PORT}`);
});