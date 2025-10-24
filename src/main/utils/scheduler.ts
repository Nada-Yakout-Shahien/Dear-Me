import { getDatabase } from '../database/init';
import { Notification } from 'electron';
import dayjs from 'dayjs';

export class LetterScheduler {
  private checkInterval: NodeJS.Timeout | null = null;
  private db = getDatabase();

  start(): void {
    // Check immediately on start
    this.checkDueLetters();

    // Then check every minute
    this.checkInterval = setInterval(() => {
      this.checkDueLetters();
    }, 60000); // 1 minute
  }

  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  private checkDueLetters(): void {
    try {
      const now = dayjs().toISOString();
      
      // Find letters that are due
      const stmt = this.db.prepare(`
        SELECT l.*, s.notification_sent
        FROM letters l
        LEFT JOIN schedules s ON l.id = s.letter_id
        WHERE l.delivery_date <= ?
        AND l.status = 'scheduled'
      `);

      const dueLetters = stmt.all(now) as any[];

      for (const letter of dueLetters) {
        // Update letter status to ready
        this.db.prepare(`
          UPDATE letters 
          SET status = 'ready' 
          WHERE id = ?
        `).run(letter.id);

        // Send notification if not already sent
        if (!letter.notification_sent) {
          this.sendNotification(letter);
          
          // Record notification sent
          const scheduleStmt = this.db.prepare(`
            INSERT OR REPLACE INTO schedules (
              id, letter_id, check_time, notification_sent
            ) VALUES (?, ?, ?, 1)
          `);
          
          const { v4: uuidv4 } = require('uuid');
          scheduleStmt.run(uuidv4(), letter.id, now);
        }
      }

      // Check for upcoming letters (within next 24 hours)
      const tomorrow = dayjs().add(1, 'day').toISOString();
      const upcomingStmt = this.db.prepare(`
        SELECT COUNT(*) as count 
        FROM letters 
        WHERE delivery_date > ? 
        AND delivery_date <= ? 
        AND status = 'scheduled'
      `);
      
      const upcoming = upcomingStmt.get(now, tomorrow) as any;
      
      if (upcoming.count > 0) {
        console.log(`${upcoming.count} letters scheduled for the next 24 hours`);
      }
    } catch (error) {
      console.error('Error checking due letters:', error);
    }
  }

  private sendNotification(letter: any): void {
    if (!Notification.isSupported()) {
      return;
    }

    const notification = new Notification({
      title: '📮 Letter Ready to Open!',
      body: `Your letter "${letter.title}" is now ready to be opened.`,
      icon: undefined, // Will use app icon
      sound: 'default',
      urgency: 'normal' as 'normal'
    });

    notification.on('click', () => {
      // Send event to renderer to open the letter
      const { BrowserWindow } = require('electron');
      const windows = BrowserWindow.getAllWindows();
      if (windows.length > 0) {
        windows[0].webContents.send('open-letter', letter.id);
        windows[0].show();
        windows[0].focus();
      }
    });

    notification.show();
  }

  scheduleLetterCheck(letterId: string, deliveryDate: string): void {
    const { v4: uuidv4 } = require('uuid');
    
    const stmt = this.db.prepare(`
      INSERT INTO schedules (
        id, letter_id, check_time, notification_sent, retry_count
      ) VALUES (?, ?, ?, 0, 0)
    `);

    stmt.run(uuidv4(), letterId, deliveryDate);
  }

  getUpcomingSchedules(days: number = 7): any[] {
    const now = dayjs().toISOString();
    const future = dayjs().add(days, 'days').toISOString();
    
    const stmt = this.db.prepare(`
      SELECT l.*, s.check_time
      FROM letters l
      LEFT JOIN schedules s ON l.id = s.letter_id
      WHERE l.delivery_date >= ?
      AND l.delivery_date <= ?
      AND l.status = 'scheduled'
      ORDER BY l.delivery_date ASC
    `);

    return stmt.all(now, future) as any[];
  }

  getStatistics(): any {
    const stats = {
      totalScheduled: 0,
      dueToday: 0,
      dueThisWeek: 0,
      dueThisMonth: 0,
      overdue: 0
    };

    const now = dayjs();
    const today = now.format('YYYY-MM-DD');
    const weekEnd = now.add(7, 'days').format('YYYY-MM-DD');
    const monthEnd = now.add(30, 'days').format('YYYY-MM-DD');

    // Total scheduled
    const totalStmt = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM letters 
      WHERE status = 'scheduled'
    `);
    stats.totalScheduled = (totalStmt.get() as any).count;

    // Due today
    const todayStmt = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM letters 
      WHERE DATE(delivery_date) = DATE(?)
      AND status = 'scheduled'
    `);
    stats.dueToday = (todayStmt.get(today) as any).count;

    // Due this week
    const weekStmt = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM letters 
      WHERE DATE(delivery_date) <= DATE(?)
      AND status = 'scheduled'
    `);
    stats.dueThisWeek = (weekStmt.get(weekEnd) as any).count;

    // Due this month
    const monthStmt = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM letters 
      WHERE DATE(delivery_date) <= DATE(?)
      AND status = 'scheduled'
    `);
    stats.dueThisMonth = (monthStmt.get(monthEnd) as any).count;

    // Overdue (should have been opened but weren't)
    const overdueStmt = this.db.prepare(`
      SELECT COUNT(*) as count 
      FROM letters 
      WHERE DATE(delivery_date) < DATE(?)
      AND status = 'ready'
    `);
    stats.overdue = (overdueStmt.get(today) as any).count;

    return stats;
  }

  // Clean up old schedule records
  cleanupOldSchedules(): number {
    // Remove schedule records for opened letters older than 30 days
    const cutoffDate = dayjs().subtract(30, 'days').toISOString();
    
    const stmt = this.db.prepare(`
      DELETE FROM schedules 
      WHERE letter_id IN (
        SELECT id FROM letters 
        WHERE status = 'opened' 
        AND opened_at < ?
      )
    `);

    const result = stmt.run(cutoffDate);
    return result.changes;
  }
}

// Export singleton instance
let schedulerInstance: LetterScheduler | null = null;

export function scheduleLetterCheck(): void {
  if (!schedulerInstance) {
    schedulerInstance = new LetterScheduler();
    schedulerInstance.start();
  }
}

export function stopScheduler(): void {
  if (schedulerInstance) {
    schedulerInstance.stop();
    schedulerInstance = null;
  }
}

export function getScheduler(): LetterScheduler | null {
  return schedulerInstance;
}
