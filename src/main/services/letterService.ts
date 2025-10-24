import { getDatabase } from '../database/init';
import { Letter, LetterFilter } from '../../shared/types/letter';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import fs from 'fs-extra';
import path from 'path';
import { app } from 'electron';

export class LetterService {
  private db = getDatabase();

  create(letter: Letter): Letter {
    const stmt = this.db.prepare(`
      INSERT INTO letters (
        id, title, content, delivery_date, created_at, status,
        is_encrypted, encrypted_content, theme_id, font
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `);

    stmt.run(
      letter.id,
      letter.title,
      letter.content || '',
      letter.delivery_date,
      letter.created_at,
      letter.status,
      letter.is_encrypted ? 1 : 0,
      letter.encrypted_content || null,
      letter.theme || null,
      letter.font || null
    );

    // Handle tags if provided
    if (letter.tags && letter.tags.length > 0) {
      this.addTags(letter.id, letter.tags);
    }

    return this.getById(letter.id)!;
  }

  getAll(filter?: LetterFilter): Letter[] {
    let query = `
      SELECT l.*, GROUP_CONCAT(t.name) as tags
      FROM letters l
      LEFT JOIN letter_tags lt ON l.id = lt.letter_id
      LEFT JOIN tags t ON lt.tag_id = t.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (filter) {
      if (filter.status && filter.status.length > 0) {
        const placeholders = filter.status.map(() => '?').join(',');
        query += ` AND l.status IN (${placeholders})`;
        params.push(...filter.status);
      }

      if (filter.search) {
        query += ` AND (l.title LIKE ? OR l.content LIKE ?)`;
        const searchPattern = `%${filter.search}%`;
        params.push(searchPattern, searchPattern);
      }

      if (filter.from_date) {
        query += ` AND l.delivery_date >= ?`;
        params.push(filter.from_date);
      }

      if (filter.to_date) {
        query += ` AND l.delivery_date <= ?`;
        params.push(filter.to_date);
      }
    }

    query += ` GROUP BY l.id ORDER BY l.delivery_date DESC`;

    const rows = this.db.prepare(query).all(...params) as any[];
    
    return rows.map(row => ({
      ...row,
      is_encrypted: !!row.is_encrypted,
      tags: row.tags ? row.tags.split(',') : [],
      attachments: this.getAttachments(row.id)
    }));
  }

  getById(id: string): Letter | null {
    const stmt = this.db.prepare(`
      SELECT l.*, GROUP_CONCAT(t.name) as tags
      FROM letters l
      LEFT JOIN letter_tags lt ON l.id = lt.letter_id
      LEFT JOIN tags t ON lt.tag_id = t.id
      WHERE l.id = ?
      GROUP BY l.id
    `);

    const row = stmt.get(id) as any;
    
    if (!row) return null;

    return {
      ...row,
      is_encrypted: !!row.is_encrypted,
      tags: row.tags ? row.tags.split(',') : [],
      attachments: this.getAttachments(id)
    };
  }

  update(id: string, updates: Partial<Letter>): Letter {
    const allowedFields = ['title', 'content', 'delivery_date', 'status', 'opened_at', 'theme_id', 'font'];
    const updateFields: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(updates)) {
      if (allowedFields.includes(key)) {
        updateFields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updateFields.length > 0) {
      values.push(id);
      const stmt = this.db.prepare(`
        UPDATE letters 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `);
      stmt.run(...values);
    }

    // Update tags if provided
    if (updates.tags) {
      this.updateTags(id, updates.tags);
    }

    return this.getById(id)!;
  }

  delete(id: string): void {
    // Delete attachments first
    const attachments = this.getAttachments(id);
    for (const attachment of attachments) {
      this.deleteAttachmentFile(attachment.file_path);
    }

    // Delete letter (cascades to letter_tags and attachments)
    const stmt = this.db.prepare('DELETE FROM letters WHERE id = ?');
    stmt.run(id);
  }

  checkDueLetters(): Letter[] {
    const now = dayjs().toISOString();
    const stmt = this.db.prepare(`
      SELECT * FROM letters 
      WHERE delivery_date <= ? 
      AND status = 'scheduled'
    `);

    const rows = stmt.all(now) as any[];
    
    return rows.map(row => ({
      ...row,
      is_encrypted: !!row.is_encrypted,
      attachments: this.getAttachments(row.id)
    }));
  }

  async export(id: string, format: 'pdf' | 'json'): Promise<string> {
    const letter = this.getById(id);
    if (!letter) throw new Error('Letter not found');

    const exportDir = path.join(app.getPath('downloads'), 'DearMe_Exports');
    await fs.ensureDir(exportDir);

    if (format === 'json') {
      const fileName = `letter_${letter.id}_${dayjs().format('YYYYMMDD_HHmmss')}.json`;
      const filePath = path.join(exportDir, fileName);
      await fs.writeJson(filePath, letter, { spaces: 2 });
      return filePath;
    } else if (format === 'pdf') {
      // PDF export would require a PDF library like jsPDF or puppeteer
      // For now, return a placeholder
      throw new Error('PDF export not yet implemented');
    }

    throw new Error('Invalid export format');
  }

  // Tag management
  private addTags(letterId: string, tags: string[]): void {
    for (const tagName of tags) {
      // Insert tag if not exists
      const tagId = this.getOrCreateTag(tagName);
      
      // Link tag to letter
      const stmt = this.db.prepare('INSERT OR IGNORE INTO letter_tags (letter_id, tag_id) VALUES (?, ?)');
      stmt.run(letterId, tagId);
    }
  }

  private updateTags(letterId: string, tags: string[]): void {
    // Remove existing tags
    this.db.prepare('DELETE FROM letter_tags WHERE letter_id = ?').run(letterId);
    
    // Add new tags
    this.addTags(letterId, tags);
  }

  private getOrCreateTag(name: string): string {
    let tag = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(name) as any;
    
    if (!tag) {
      const id = uuidv4();
      const colors = ['#FFE5E5', '#E5F3FF', '#E5FFE5', '#F2E5FF', '#FFF9E5'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      this.db.prepare('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)').run(id, name, color);
      return id;
    }
    
    return tag.id;
  }

  // Attachment management
  private getAttachments(letterId: string): any[] {
    const stmt = this.db.prepare('SELECT * FROM attachments WHERE letter_id = ?');
    return stmt.all(letterId) as any[];
  }

  private deleteAttachmentFile(filePath: string): void {
    try {
      fs.unlinkSync(filePath);
    } catch (error) {
      console.error('Failed to delete attachment file:', error);
    }
  }

  // Statistics
  getStatistics(): any {
    const totalLetters = this.db.prepare('SELECT COUNT(*) as count FROM letters').get() as any;
    const openedLetters = this.db.prepare('SELECT COUNT(*) as count FROM letters WHERE status = "opened"').get() as any;
    const scheduledLetters = this.db.prepare('SELECT COUNT(*) as count FROM letters WHERE status = "scheduled"').get() as any;
    const encryptedLetters = this.db.prepare('SELECT COUNT(*) as count FROM letters WHERE is_encrypted = 1').get() as any;
    
    return {
      total: totalLetters.count,
      opened: openedLetters.count,
      scheduled: scheduledLetters.count,
      encrypted: encryptedLetters.count
    };
  }
}
