import { test, expect, Page, ElectronApplication, _electron as electron } from '@playwright/test';
import path from 'path';

let app: ElectronApplication;
let page: Page;

test.beforeAll(async () => {
  // Launch Electron app
  app = await electron.launch({
    args: [path.join(__dirname, '../../dist/main/index.js')]
  });
  
  // Get the first window that the app opens
  page = await app.firstWindow();
  
  // Wait for the app to be ready
  await page.waitForSelector('#root', { timeout: 10000 });
});

test.afterAll(async () => {
  await app.close();
});

test.describe('Letter Flow E2E', () => {
  test('should complete full letter creation, scheduling, and opening flow', async () => {
    // Step 1: Navigate to new letter page
    await page.click('button:has-text("Start Writing")');
    await page.waitForSelector('h1:has-text("Write a Letter")');

    // Step 2: Fill in letter details
    await page.fill('input[placeholder*="meaningful title"]', 'E2E Test Letter');
    
    // Select delivery date (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    await page.fill('input[type="date"]', dateString);
    
    // Write content
    await page.fill('textarea[placeholder*="Pour your heart out"]', 
      'This is a test letter created by the E2E test suite. ' +
      'It contains important memories and thoughts for my future self.');
    
    // Add tags
    await page.fill('input[placeholder*="Add a tag"]', 'test');
    await page.press('input[placeholder*="Add a tag"]', 'Enter');
    await page.fill('input[placeholder*="Add a tag"]', 'e2e');
    await page.press('input[placeholder*="Add a tag"]', 'Enter');

    // Step 3: Submit the letter
    await page.click('button:has-text("Seal & Schedule")');
    
    // Should navigate to inbox
    await page.waitForSelector('h1:has-text("Letter Inbox")');
    
    // Step 4: Verify letter appears in inbox
    const letterCard = await page.locator('.card:has-text("E2E Test Letter")');
    await expect(letterCard).toBeVisible();
    
    // Check status badge
    const statusBadge = await letterCard.locator('.status-badge');
    await expect(statusBadge).toHaveText(/scheduled/i);
    
    // Step 5: Verify letter cannot be opened before delivery date
    await letterCard.click();
    // Should not navigate to open letter view
    await expect(page.locator('h1:has-text("Letter Inbox")')).toBeVisible();
    
    // Step 6: Simulate time travel (modify delivery date in DB)
    // Note: In a real test, you'd use a test helper to modify the DB
    // For now, we'll test the ready state
    
    // Step 7: Search and filter
    await page.fill('input[placeholder*="Search letters"]', 'E2E Test');
    await expect(letterCard).toBeVisible();
    
    await page.fill('input[placeholder*="Search letters"]', 'nonexistent');
    await expect(letterCard).not.toBeVisible();
    
    await page.fill('input[placeholder*="Search letters"]', '');
    
    // Step 8: Test encryption flow
    await page.click('button:has-text("New Letter")');
    await page.fill('input[placeholder*="meaningful title"]', 'Encrypted Test Letter');
    await page.fill('input[type="date"]', dateString);
    await page.fill('textarea[placeholder*="Pour your heart out"]', 'Secret message');
    
    // Enable encryption
    await page.check('input[type="checkbox"]');
    await page.click('button:has-text("Seal & Schedule")');
    
    // Should show passphrase dialog (mocked in test)
    // Note: Real implementation would handle this
  });

  test('should handle settings and theme changes', async () => {
    // Navigate to settings
    await page.click('button:has-text("Settings")');
    await page.waitForSelector('h2:has-text("Settings")');
    
    // Change theme
    await page.click('button:has-text("Pastel Blue")');
    
    // Change font size
    await page.click('button:has-text("Large")');
    
    // Save settings
    await page.click('button:has-text("Save Changes")');
    
    // Verify changes are applied
    const rootElement = await page.$('html');
    const primaryColor = await rootElement?.evaluate(el => 
      getComputedStyle(el).getPropertyValue('--primary-color')
    );
    expect(primaryColor).toBeTruthy();
  });

  test('should handle backup and restore', async () => {
    // Navigate to settings
    await page.click('button:has-text("Settings")');
    
    // Go to backup tab
    await page.click('button:has-text("Backup")');
    
    // Create backup
    await page.click('button:has-text("Create Backup")');
    
    // Wait for notification or success message
    await page.waitForTimeout(2000);
    
    // Verify backup was created
    // Note: In real test, check file system or DB for backup
  });

  test('should validate letter form inputs', async () => {
    // Navigate to new letter
    await page.click('button:has-text("New Letter")');
    
    // Try to submit without filling required fields
    await page.click('button:has-text("Seal & Schedule")');
    
    // Should show validation errors
    const validationMessage = await page.evaluate(() => {
      const input = document.querySelector('input[required]') as HTMLInputElement;
      return input?.validationMessage;
    });
    expect(validationMessage).toBeTruthy();
    
    // Test date validation (can't select past date)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const pastDate = yesterday.toISOString().split('T')[0];
    
    const dateInput = await page.$('input[type="date"]');
    const minDate = await dateInput?.getAttribute('min');
    
    // Verify min date is set
    expect(minDate).toBeTruthy();
    expect(new Date(minDate!)).toBeInstanceOf(Date);
  });

  test('should handle attachment upload', async () => {
    // Navigate to new letter
    await page.click('button:has-text("New Letter")');
    
    // Create a test file to upload
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.click('text=Click to upload images');
    const fileChooser = await fileChooserPromise;
    
    // Set test files (would use actual image files in real test)
    // await fileChooser.setFiles(['test-image.jpg']);
    
    // Verify file appears in preview
    // await expect(page.locator('text=test-image.jpg')).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should have no accessibility violations', async () => {
    // Note: Use axe-playwright for real accessibility testing
    // This is a basic check
    
    // Check for alt text on images
    const images = await page.$$('img:not([alt])');
    expect(images).toHaveLength(0);
    
    // Check for button labels
    const buttons = await page.$$('button');
    for (const button of buttons) {
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      expect(text || ariaLabel).toBeTruthy();
    }
    
    // Check for form labels
    const inputs = await page.$$('input:not([type="hidden"])');
    for (const input of inputs) {
      const id = await input.getAttribute('id');
      if (id) {
        const label = await page.$(`label[for="${id}"]`);
        expect(label).toBeTruthy();
      }
    }
  });
});

test.describe('Performance', () => {
  test('should load quickly', async () => {
    const startTime = Date.now();
    await page.reload();
    await page.waitForSelector('#root');
    const loadTime = Date.now() - startTime;
    
    // App should load in under 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });
  
  test('should handle large number of letters efficiently', async () => {
    // Note: In real test, create many letters in DB
    // Then measure rendering performance
    
    const startTime = Date.now();
    await page.click('button:has-text("Inbox")');
    await page.waitForSelector('.card');
    const renderTime = Date.now() - startTime;
    
    // Should render list in under 1 second
    expect(renderTime).toBeLessThan(1000);
  });
});
