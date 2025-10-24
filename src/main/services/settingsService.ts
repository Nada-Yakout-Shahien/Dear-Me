import { getDatabase } from '../database/init';
import { Settings, Theme } from '../../shared/types/letter';

export class SettingsService {
  private db = getDatabase();

  getAll(): Settings {
    const stmt = this.db.prepare('SELECT * FROM settings');
    const rows = stmt.all() as any[];
    
    const settings: any = {};
    for (const row of rows) {
      // Convert string values to appropriate types
      switch (row.key) {
        case 'auto_backup':
        case 'notifications_enabled':
        case 'sound_enabled':
        case 'rtl_enabled':
        case 'encryption_default':
          settings[row.key] = row.value === 'true';
          break;
        case 'auto_lock_minutes':
          settings[row.key] = parseInt(row.value, 10);
          break;
        default:
          settings[row.key] = row.value;
      }
    }
    
    return settings as Settings;
  }

  get(key: string): any {
    const stmt = this.db.prepare('SELECT value FROM settings WHERE key = ?');
    const row = stmt.get(key) as any;
    return row ? row.value : null;
  }

  update(settings: Partial<Settings>): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO settings (key, value, updated_at) 
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `);

    const transaction = this.db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        // Convert boolean and number values to strings for storage
        const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
        stmt.run(key, stringValue);
      }
    });

    transaction();
  }

  getTheme(): Theme | null {
    const themeId = this.get('theme_id');
    if (!themeId) return null;

    const stmt = this.db.prepare('SELECT * FROM themes WHERE id = ?');
    const theme = stmt.get(themeId) as any;
    
    if (!theme) return null;

    return {
      id: theme.id,
      name: theme.name,
      primary_color: theme.primary_color,
      secondary_color: theme.secondary_color,
      background_color: theme.background_color,
      text_color: theme.text_color,
      accent_color: theme.accent_color,
      font_family: theme.font_family,
      is_custom: !!theme.is_custom
    };
  }

  setTheme(theme: Theme): void {
    // If it's a custom theme, save it first
    if (theme.is_custom) {
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO themes (
          id, name, primary_color, secondary_color, 
          background_color, text_color, accent_color, 
          font_family, is_custom
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
      `);

      stmt.run(
        theme.id,
        theme.name,
        theme.primary_color,
        theme.secondary_color,
        theme.background_color,
        theme.text_color,
        theme.accent_color,
        theme.font_family || null
      );
    }

    // Update the current theme setting
    this.update({ theme_id: theme.id });
  }

  getAllThemes(): Theme[] {
    const stmt = this.db.prepare('SELECT * FROM themes ORDER BY is_custom ASC, name ASC');
    const themes = stmt.all() as any[];
    
    return themes.map(theme => ({
      id: theme.id,
      name: theme.name,
      primary_color: theme.primary_color,
      secondary_color: theme.secondary_color,
      background_color: theme.background_color,
      text_color: theme.text_color,
      accent_color: theme.accent_color,
      font_family: theme.font_family,
      is_custom: !!theme.is_custom
    }));
  }

  deleteCustomTheme(themeId: string): boolean {
    // Don't delete non-custom themes
    const theme = this.db.prepare('SELECT is_custom FROM themes WHERE id = ?').get(themeId) as any;
    if (!theme || !theme.is_custom) {
      return false;
    }

    // If this is the current theme, switch to default
    const currentThemeId = this.get('theme_id');
    if (currentThemeId === themeId) {
      this.update({ theme_id: 'pastel-pink' });
    }

    // Delete the theme
    const stmt = this.db.prepare('DELETE FROM themes WHERE id = ? AND is_custom = 1');
    const result = stmt.run(themeId);
    
    return result.changes > 0;
  }

  // Security settings
  setPinHash(pinHash: string): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO security (id, pin_hash, updated_at)
      VALUES (1, ?, CURRENT_TIMESTAMP)
    `);
    stmt.run(pinHash);
  }

  getPinHash(): string | null {
    const stmt = this.db.prepare('SELECT pin_hash FROM security WHERE id = 1');
    const row = stmt.get() as any;
    return row ? row.pin_hash : null;
  }

  incrementFailedAttempts(): number {
    const stmt = this.db.prepare(`
      UPDATE security 
      SET failed_attempts = failed_attempts + 1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `);
    stmt.run();

    const getStmt = this.db.prepare('SELECT failed_attempts FROM security WHERE id = 1');
    const row = getStmt.get() as any;
    
    const attempts = row ? row.failed_attempts : 0;

    // Lock after 5 failed attempts
    if (attempts >= 5) {
      const lockUntil = new Date();
      lockUntil.setMinutes(lockUntil.getMinutes() + 30); // Lock for 30 minutes
      
      const lockStmt = this.db.prepare(`
        UPDATE security 
        SET locked_until = ?
        WHERE id = 1
      `);
      lockStmt.run(lockUntil.toISOString());
    }

    return attempts;
  }

  resetFailedAttempts(): void {
    const stmt = this.db.prepare(`
      UPDATE security 
      SET failed_attempts = 0,
          locked_until = NULL,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = 1
    `);
    stmt.run();
  }

  isLocked(): { locked: boolean; until?: string } {
    const stmt = this.db.prepare('SELECT locked_until FROM security WHERE id = 1');
    const row = stmt.get() as any;
    
    if (!row || !row.locked_until) {
      return { locked: false };
    }

    const lockTime = new Date(row.locked_until);
    const now = new Date();

    if (now < lockTime) {
      return { locked: true, until: row.locked_until };
    } else {
      // Lock expired, reset it
      this.resetFailedAttempts();
      return { locked: false };
    }
  }

  // Analytics settings
  logAnalytics(eventType: string, eventData?: any): void {
    // Only log if analytics are enabled
    const analyticsEnabled = this.get('analytics_enabled');
    if (analyticsEnabled !== 'true') return;

    const stmt = this.db.prepare(`
      INSERT INTO analytics (id, event_type, event_data)
      VALUES (?, ?, ?)
    `);

    const { v4: uuidv4 } = require('uuid');
    stmt.run(
      uuidv4(),
      eventType,
      eventData ? JSON.stringify(eventData) : null
    );
  }

  getAnalytics(fromDate?: string, toDate?: string): any[] {
    let query = 'SELECT * FROM analytics WHERE 1=1';
    const params: any[] = [];

    if (fromDate) {
      query += ' AND created_at >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND created_at <= ?';
      params.push(toDate);
    }

    query += ' ORDER BY created_at DESC';

    const stmt = this.db.prepare(query);
    const rows = stmt.all(...params) as any[];
    
    return rows.map(row => ({
      ...row,
      event_data: row.event_data ? JSON.parse(row.event_data) : null
    }));
  }

  // Import/Export settings
  exportSettings(): any {
    return {
      settings: this.getAll(),
      themes: this.getAllThemes(),
      security: {
        has_pin: !!this.getPinHash()
      }
    };
  }

  importSettings(data: any): void {
    // Import settings
    if (data.settings) {
      this.update(data.settings);
    }

    // Import custom themes
    if (data.themes) {
      for (const theme of data.themes) {
        if (theme.is_custom) {
          this.setTheme(theme);
        }
      }
    }
  }
}
