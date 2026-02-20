const Database = require("better-sqlite3");
const path = require("path");
const bcrypt = require("bcryptjs");

const dbPath = path.join(__dirname, "..", "moviereview.db");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function initialize() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      profile_picture TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      is_admin INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      genre TEXT NOT NULL,
      release_year INTEGER NOT NULL,
      director TEXT NOT NULL,
      cast_members TEXT NOT NULL,
      synopsis TEXT NOT NULL,
      poster_url TEXT DEFAULT '',
      trailer_url TEXT DEFAULT '',
      backdrop_url TEXT DEFAULT '',
      average_rating REAL DEFAULT 0,
      total_reviews INTEGER DEFAULT 0,
      featured INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      review_text TEXT NOT NULL,
      likes INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      UNIQUE(user_id, movie_id)
    );

    CREATE TABLE IF NOT EXISTS watchlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      UNIQUE(user_id, movie_id)
    );

    CREATE TABLE IF NOT EXISTS review_likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      review_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
      UNIQUE(user_id, review_id)
    );

    CREATE INDEX IF NOT EXISTS idx_movies_genre ON movies(genre);
    CREATE INDEX IF NOT EXISTS idx_movies_year ON movies(release_year);
    CREATE INDEX IF NOT EXISTS idx_movies_rating ON movies(average_rating);
    CREATE INDEX IF NOT EXISTS idx_reviews_movie ON reviews(movie_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);
    CREATE INDEX IF NOT EXISTS idx_watchlist_user ON watchlist(user_id);
  `);

  // Seed admin user
  const adminExists = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get("admin");
  if (!adminExists) {
    const hashedPw = bcrypt.hashSync("admin123", 10);
    db.prepare(
      `INSERT INTO users (username, email, password, is_admin, bio) VALUES (?, ?, ?, 1, ?)`,
    ).run("admin", "admin@moviereview.com", hashedPw, "Platform administrator");
  }

  // Seed demo user
  const demoExists = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get("cinephile");
  if (!demoExists) {
    const hashedPw = bcrypt.hashSync("demo123", 10);
    db.prepare(
      `INSERT INTO users (username, email, password, bio) VALUES (?, ?, ?, ?)`,
    ).run(
      "cinephile",
      "cinephile@moviereview.com",
      hashedPw,
      "Movie lover and avid reviewer",
    );
  }

  // Seed movies
  const movieCount = db.prepare("SELECT COUNT(*) as cnt FROM movies").get();
  if (movieCount.cnt === 0) {
    const movies = [
      {
        title: "Inception",
        genre: "Sci-Fi,Thriller",
        release_year: 2010,
        director: "Christopher Nolan",
        cast_members:
          "Leonardo DiCaprio,Joseph Gordon-Levitt,Elliot Page,Tom Hardy",
        synopsis:
          "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
        trailer_url: "https://www.youtube.com/embed/YoHD9XEInc0",
        featured: 1,
      },
      {
        title: "The Shawshank Redemption",
        genre: "Drama",
        release_year: 1994,
        director: "Frank Darabont",
        cast_members: "Tim Robbins,Morgan Freeman,Bob Gunton,William Sadler",
        synopsis:
          "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
        trailer_url: "https://www.youtube.com/embed/6hB3S9bIaco",
        featured: 1,
      },
      {
        title: "Interstellar",
        genre: "Sci-Fi,Adventure,Drama",
        release_year: 2014,
        director: "Christopher Nolan",
        cast_members:
          "Matthew McConaughey,Anne Hathaway,Jessica Chastain,Michael Caine",
        synopsis:
          "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK1DVfjko.jpg",
        trailer_url: "https://www.youtube.com/embed/zSWdZVtXT7E",
        featured: 1,
      },
      {
        title: "The Dark Knight",
        genre: "Action,Crime,Drama",
        release_year: 2008,
        director: "Christopher Nolan",
        cast_members: "Christian Bale,Heath Ledger,Aaron Eckhart,Michael Caine",
        synopsis:
          "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/dqK9Hag1054tghRQSqLSfrkvQnA.jpg",
        trailer_url: "https://www.youtube.com/embed/EXeTwQWrcwY",
        featured: 1,
      },
      {
        title: "Pulp Fiction",
        genre: "Crime,Drama",
        release_year: 1994,
        director: "Quentin Tarantino",
        cast_members:
          "John Travolta,Uma Thurman,Samuel L. Jackson,Bruce Willis",
        synopsis:
          "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg",
        trailer_url: "https://www.youtube.com/embed/s7EdQ4FqbhY",
        featured: 0,
      },
      {
        title: "The Matrix",
        genre: "Sci-Fi,Action",
        release_year: 1999,
        director: "Lana Wachowski,Lilly Wachowski",
        cast_members:
          "Keanu Reeves,Laurence Fishburne,Carrie-Anne Moss,Hugo Weaving",
        synopsis:
          "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg",
        trailer_url: "https://www.youtube.com/embed/vKQi3bBA1y8",
        featured: 1,
      },
      {
        title: "Parasite",
        genre: "Thriller,Drama,Comedy",
        release_year: 2019,
        director: "Bong Joon-ho",
        cast_members: "Song Kang-ho,Lee Sun-kyun,Cho Yeo-jeong,Choi Woo-shik",
        synopsis:
          "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/TU9n3OfQdwfV1mozsDV5IYsKOQd.jpg",
        trailer_url: "https://www.youtube.com/embed/5xH0HfJHsaY",
        featured: 1,
      },
      {
        title: "Fight Club",
        genre: "Drama,Thriller",
        release_year: 1999,
        director: "David Fincher",
        cast_members: "Brad Pitt,Edward Norton,Helena Bonham Carter",
        synopsis:
          "An insomniac office worker and a devil-may-care soapmaker form an underground fight club that evolves into something much, much more.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/hZkgoQYus5dXo3H8T7Uef6DNknx.jpg",
        trailer_url: "https://www.youtube.com/embed/qtRKdVHc-cE",
        featured: 0,
      },
      {
        title: "Forrest Gump",
        genre: "Drama,Romance,Comedy",
        release_year: 1994,
        director: "Robert Zemeckis",
        cast_members: "Tom Hanks,Robin Wright,Gary Sinise,Sally Field",
        synopsis:
          "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/7c9UVPPiTPltouxRVY6N9uugaVA.jpg",
        trailer_url: "https://www.youtube.com/embed/bLvqoHBptjg",
        featured: 0,
      },
      {
        title: "The Godfather",
        genre: "Crime,Drama",
        release_year: 1972,
        director: "Francis Ford Coppola",
        cast_members: "Marlon Brando,Al Pacino,James Caan,Robert Duvall",
        synopsis:
          "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
        trailer_url: "https://www.youtube.com/embed/sY1S34973zA",
        featured: 1,
      },
      {
        title: "Dune: Part Two",
        genre: "Sci-Fi,Adventure,Drama",
        release_year: 2024,
        director: "Denis Villeneuve",
        cast_members: "Timothée Chalamet,Zendaya,Austin Butler,Florence Pugh",
        synopsis:
          "Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
        trailer_url: "https://www.youtube.com/embed/Way9Dexny3w",
        featured: 1,
      },
      {
        title: "Oppenheimer",
        genre: "Drama,History,Thriller",
        release_year: 2023,
        director: "Christopher Nolan",
        cast_members: "Cillian Murphy,Emily Blunt,Matt Damon,Robert Downey Jr.",
        synopsis:
          "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg",
        trailer_url: "https://www.youtube.com/embed/uYPbbksJxIg",
        featured: 1,
      },
      {
        title: "Spirited Away",
        genre: "Animation,Fantasy,Adventure",
        release_year: 2001,
        director: "Hayao Miyazaki",
        cast_members: "Rumi Hiiragi,Miyu Irino,Mari Natsuki,Takeshi Naito",
        synopsis:
          "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/6oaL4DP75yABrd5EbC4H2zq1ghc.jpg",
        trailer_url: "https://www.youtube.com/embed/ByXuk9QqQkk",
        featured: 0,
      },
      {
        title: "Whiplash",
        genre: "Drama,Music",
        release_year: 2014,
        director: "Damien Chazelle",
        cast_members: "Miles Teller,J.K. Simmons,Melissa Benoist,Paul Reiser",
        synopsis:
          "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/fRGxZuo7jJUWQsVg9PREb98Aclp.jpg",
        trailer_url: "https://www.youtube.com/embed/7d_jQycdQGo",
        featured: 0,
      },
      {
        title: "The Grand Budapest Hotel",
        genre: "Comedy,Drama,Adventure",
        release_year: 2014,
        director: "Wes Anderson",
        cast_members:
          "Ralph Fiennes,F. Murray Abraham,Mathieu Amalric,Adrien Brody",
        synopsis:
          "A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy in the hotel's glorious years under an exceptional concierge.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/nX5XotM9yprCKarRH4fzOq1VM1J.jpg",
        trailer_url: "https://www.youtube.com/embed/1Fg5iWmQjwk",
        featured: 0,
      },
      {
        title: "Everything Everywhere All at Once",
        genre: "Action,Comedy,Sci-Fi",
        release_year: 2022,
        director: "Daniel Kwan,Daniel Scheinert",
        cast_members:
          "Michelle Yeoh,Stephanie Hsu,Ke Huy Quan,Jamie Lee Curtis",
        synopsis:
          "An aging Chinese immigrant is swept up in an insane adventure, where she alone can save the world by exploring other universes connecting with the lives she could have led.",
        poster_url:
          "https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
        backdrop_url:
          "https://image.tmdb.org/t/p/original/feSiISwgEpVzR1v3zv2n2AU4ANJ.jpg",
        trailer_url: "https://www.youtube.com/embed/wxN1T1qdqBY",
        featured: 1,
      },
    ];

    const stmt = db.prepare(
      `INSERT INTO movies (title, genre, release_year, director, cast_members, synopsis, poster_url, backdrop_url, trailer_url, featured) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const m of movies) {
      stmt.run(
        m.title,
        m.genre,
        m.release_year,
        m.director,
        m.cast_members,
        m.synopsis,
        m.poster_url,
        m.backdrop_url,
        m.trailer_url,
        m.featured,
      );
    }

    // Seed some reviews
    const demoUser = db
      .prepare("SELECT id FROM users WHERE username = ?")
      .get("cinephile");
    if (demoUser) {
      const reviewStmt = db.prepare(
        `INSERT INTO reviews (user_id, movie_id, rating, review_text) VALUES (?, ?, ?, ?)`,
      );
      reviewStmt.run(
        demoUser.id,
        1,
        5,
        "A masterpiece of modern cinema. Nolan crafts an intricate puzzle box that rewards multiple viewings. The visual effects still hold up beautifully.",
      );
      reviewStmt.run(
        demoUser.id,
        2,
        5,
        "Perhaps the greatest film ever made. The story of hope and perseverance resonates on a deeply human level. Morgan Freeman's narration is iconic.",
      );
      reviewStmt.run(
        demoUser.id,
        3,
        5,
        "An emotional journey through space and time. McConaughey delivers a career-best performance. Hans Zimmer's score is transcendent.",
      );
      reviewStmt.run(
        demoUser.id,
        4,
        5,
        "Heath Ledger's Joker is one of cinema's greatest performances. A superhero film that transcends the genre.",
      );
      reviewStmt.run(
        demoUser.id,
        6,
        4,
        "Revolutionary for its time and still incredibly watchable. The philosophical questions it poses are timeless.",
      );
      reviewStmt.run(
        demoUser.id,
        7,
        5,
        "A near-perfect film. Bong Joon-ho crafts a biting social commentary wrapped in a thrilling genre-bending package.",
      );

      // Update average ratings
      const updateRating = db.prepare(
        `UPDATE movies SET average_rating = (SELECT AVG(rating) FROM reviews WHERE movie_id = ?), total_reviews = (SELECT COUNT(*) FROM reviews WHERE movie_id = ?) WHERE id = ?`,
      );
      [1, 2, 3, 4, 6, 7].forEach((id) => updateRating.run(id, id, id));
    }
  }
}

module.exports = { db, initialize };
