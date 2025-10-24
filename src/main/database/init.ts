import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import fs from 'fs-extra';
import { migrations } from './migrations';

let db: Database.Database | null = null;

export async function initializeDatabase(): Promise<Database.Database> {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'DearMe');
  
  // Ensure database directory exists
  await fs.ensureDir(dbPath);
  
  const dbFile = path.join(dbPath, 'letters.db');
  
  // Initialize database with security settings
  db = new Database(dbFile, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
    fileMustExist: false
  });
  
  // Enable foreign keys and WAL mode for better performance
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  
  // Security: Set secure delete to overwrite deleted data
  db.pragma('secure_delete = ON');
  
  // Create tables
  createTables(db);
  
  // Run migrations
  runMigrations(db);
  
  // Create assets directory for attachments
  const assetsPath = path.join(dbPath, 'assets');
  await fs.ensureDir(assetsPath);
  
  return db;
}

function createTables(database: Database.Database) {
  // Letters table
  database.exec(`
    CREATE TABLE IF NOT EXISTS letters (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT,
      delivery_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      opened_at TEXT,
      status TEXT NOT NULL CHECK(status IN ('scheduled', 'locked', 'ready', 'opened')) DEFAULT 'scheduled',
      is_encrypted INTEGER NOT NULL DEFAULT 0,
      encrypted_content TEXT,
      encryption_iv TEXT,
      encryption_salt TEXT,
      encryption_tag TEXT,
      theme_id TEXT,
      font TEXT,
      FOREIGN KEY (theme_id) REFERENCES themes(id)
    );
    
    CREATE INDEX IF NOT EXISTS idx_letters_delivery_date ON letters(delivery_date);
    CREATE INDEX IF NOT EXISTS idx_letters_status ON letters(status);
  `);
  
  // Attachments table
  database.exec(`
    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY,
      letter_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      is_encrypted INTEGER NOT NULL DEFAULT 0,
      encryption_iv TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE
    );
    
    CREATE INDEX IF NOT EXISTS idx_attachments_letter_id ON attachments(letter_id);
  `);
  
  // Tags table
  database.exec(`
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      color TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Letter tags junction table
  database.exec(`
    CREATE TABLE IF NOT EXISTS letter_tags (
      letter_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (letter_id, tag_id),
      FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);
  
  // Themes table
  database.exec(`
    CREATE TABLE IF NOT EXISTS themes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      primary_color TEXT NOT NULL,
      secondary_color TEXT NOT NULL,
      background_color TEXT NOT NULL,
      text_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      font_family TEXT,
      is_custom INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Settings table
  database.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Security table for PIN/passphrase
  database.exec(`
    CREATE TABLE IF NOT EXISTS security (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      pin_hash TEXT,
      security_questions TEXT,
      failed_attempts INTEGER DEFAULT 0,
      locked_until TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Schedule table
  database.exec(`
    CREATE TABLE IF NOT EXISTS schedules (
      id TEXT PRIMARY KEY,
      letter_id TEXT NOT NULL,
      check_time TEXT NOT NULL,
      notification_sent INTEGER DEFAULT 0,
      retry_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (letter_id) REFERENCES letters(id) ON DELETE CASCADE
    );
    
    CREATE INDEX IF NOT EXISTS idx_schedules_check_time ON schedules(check_time);
  `);
  
  // Insert default themes
  insertDefaultThemes(database);
  
  // Insert default settings
  insertDefaultSettings(database);
}

function insertDefaultThemes(database: Database.Database) {
  const themes = [
    {
      id: 'pastel-pink',
      name: 'Pastel Pink',
      primary: '#FFE5E5',
      secondary: '#FFC4C4',
      background: '#FFF5F5',
      text: '#4A4A4A',
      accent: '#FF9999'
    },
    {
      id: 'pastel-blue',
      name: 'Pastel Blue',
      primary: '#E5F3FF',
      secondary: '#C4E5FF',
      background: '#F5FAFF',
      text: '#4A4A4A',
      accent: '#99CCFF'
    },
    {
      id: 'pastel-green',
      name: 'Pastel Green',
      primary: '#E5FFE5',
      secondary: '#C4FFC4',
      background: '#F5FFF5',
      text: '#4A4A4A',
      accent: '#99FF99'
    },
    {
      id: 'pastel-lavender',
      name: 'Pastel Lavender',
      primary: '#F2E5FF',
      secondary: '#E5CCFF',
      background: '#FAF5FF',
      text: '#4A4A4A',
      accent: '#CC99FF'
    },
    {
      id: 'pastel-yellow',
      name: 'Pastel Yellow',
      primary: '#FFF9E5',
      secondary: '#FFF4C4',
      background: '#FFFDF5',
      text: '#4A4A4A',
      accent: '#FFEB99'
    }
  ];
  
  const stmt = database.prepare(`
    INSERT OR IGNORE INTO themes (id, name, primary_color, secondary_color, background_color, text_color, accent_color, is_custom)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `);
  
  for (const theme of themes) {
    stmt.run(theme.id, theme.name, theme.primary, theme.secondary, theme.background, theme.text, theme.accent);
  }
}

function insertDefaultSettings(database: Database.Database) {
  const defaultSettings = {
    theme_id: 'pastel-pink',
    font_size: 'medium',
    auto_backup: 'true',
    backup_frequency: 'weekly',
    notifications_enabled: 'true',
    sound_enabled: 'true',
    language: 'en',
    rtl_enabled: 'false',
    encryption_default: 'false',
    auto_lock_minutes: '30'
  };
  
  const stmt = database.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  
  for (const [key, value] of Object.entries(defaultSettings)) {
    stmt.run(key, value);
  }
}

function runMigrations(database: Database.Database) {
  // Create migrations table
  database.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Get applied migrations
  const appliedMigrations = database.prepare('SELECT name FROM migrations').all() as { name: string }[];
  const appliedNames = new Set(appliedMigrations.map(m => m.name));
  
  // Run pending migrations
  for (const migration of migrations) {
    if (!appliedNames.has(migration.name)) {
      try {
        database.transaction(() => {
          migration.up(database);
          database.prepare('INSERT INTO migrations (name) VALUES (?)').run(migration.name);
        })();
        console.log(`Applied migration: ${migration.name}`);
      } catch (error) {
        console.error(`Failed to apply migration ${migration.name}:`, error);
        throw error;
      }
    }
  }
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}
