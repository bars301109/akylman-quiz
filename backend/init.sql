
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS teams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_name TEXT,
  login TEXT UNIQUE,
  password TEXT,
  captain_name TEXT,
  captain_email TEXT,
  captain_phone TEXT,
  members TEXT,
  school TEXT,
  city TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  lang TEXT DEFAULT 'ru'
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT,
  difficulty TEXT,
  text TEXT,
  options TEXT,
  answer TEXT,
  points INTEGER DEFAULT 1,
  lang TEXT DEFAULT 'ru',
  created_at TEXT
);

-- Insert sample categories
INSERT INTO categories (name, lang) VALUES ('Кыргызстан таануу','ky');
INSERT INTO categories (name, lang) VALUES ('Дүйнөлүк тарых жана саясат','ky');
INSERT INTO categories (name, lang) VALUES ('Илим жана технологиялар','ky');
INSERT INTO categories (name, lang) VALUES ('Тил жана адабият','ky');
INSERT INTO categories (name, lang) VALUES ('Өнөр жана спорт','ky');

INSERT INTO categories (name, lang) VALUES ('История и мировая политика','ru');
INSERT INTO categories (name, lang) VALUES ('Наука и технологии','ru');
INSERT INTO categories (name, lang) VALUES ('Язык и литература','ru');
INSERT INTO categories (name, lang) VALUES ('Искусство и спорт','ru');
INSERT INTO categories (name, lang) VALUES ('Кыргызстан: история и культура','ru');

-- Sample admin note (demo)
-- Admin token should be set via environment variable ADMIN_TOKEN (default 'super-secret-token')
