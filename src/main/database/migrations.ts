import Database from 'better-sqlite3';

export interface Migration {
  name: string;
  up: (db: Database.Database) => void;
  down?: (db: Database.Database) => void;
}

export const migrations: Migration[] = [
  {
    name: '001_add_letter_metadata',
    up: (db) => {
      db.exec(`
        ALTER TABLE letters ADD COLUMN word_count INTEGER DEFAULT 0;
        ALTER TABLE letters ADD COLUMN reading_time INTEGER DEFAULT 0;
        ALTER TABLE letters ADD COLUMN mood TEXT;
      `);
    }
  },
  {
    name: '002_add_backup_history',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS backup_history (
          id TEXT PRIMARY KEY,
          backup_path TEXT NOT NULL,
          backup_size INTEGER NOT NULL,
          letter_count INTEGER NOT NULL,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          restored_at TEXT,
          is_auto_backup INTEGER DEFAULT 0
        );
      `);
    }
  },
  {
    name: '003_add_letter_replies',
    up: (db) => {
      db.exec(`
        ALTER TABLE letters ADD COLUMN reply_to_id TEXT;
        CREATE INDEX IF NOT EXISTS idx_letters_reply_to ON letters(reply_to_id);
      `);
    }
  },
  {
    name: '004_add_analytics',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS analytics (
          id TEXT PRIMARY KEY,
          event_type TEXT NOT NULL,
          event_data TEXT,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        
        CREATE INDEX idx_analytics_event_type ON analytics(event_type);
        CREATE INDEX idx_analytics_created_at ON analytics(created_at);
      `);
    }
  },
  {
    name: '005_add_templates',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS templates (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          content TEXT NOT NULL,
          category TEXT,
          is_default INTEGER DEFAULT 0,
          usage_count INTEGER DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        
        INSERT INTO templates (id, name, content, category, is_default) VALUES
        ('template-1', 'One Year From Now', 'Dear Future Me,\n\nAs I write this, a year stretches ahead...', 'time-based', 1),
        ('template-2', 'Five Years Ahead', 'Dear Me in Five Years,\n\nI wonder where life has taken you...', 'time-based', 1),
        ('template-3', 'Birthday Letter', 'Dear Birthday Me,\n\nAnother year around the sun...', 'occasion', 1),
        ('template-4', 'New Year Resolutions', 'Dear New Year Me,\n\nMy hopes and resolutions for this year...', 'occasion', 1);
      `);
    }
  }
];
