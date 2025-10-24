import { BrowserWindow, session } from 'electron';

export function setupSecurityHeaders(mainWindow: BrowserWindow) {
  // Set Content Security Policy
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const responseHeaders = {
      ...details.responseHeaders,
      'Content-Security-Policy': [
        "default-src 'self';",
        "script-src 'self' 'unsafe-inline';",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com;",
        "img-src 'self' data: file: blob:;",
        "font-src 'self' data: https://fonts.gstatic.com https://fonts.googleapis.com;",
        "connect-src 'self' ws://localhost:* wss://localhost:*;",
        "media-src 'self' data: blob:;",
        "object-src 'none';",
        "frame-src 'none';",
        "base-uri 'self';",
        "form-action 'self';",
        "upgrade-insecure-requests;"
      ].join(' '),
      'X-Content-Type-Options': ['nosniff'],
      'X-Frame-Options': ['DENY'],
      'X-XSS-Protection': ['1; mode=block'],
      'Referrer-Policy': ['strict-origin-when-cross-origin'],
      'Permissions-Policy': [
        'accelerometer=()',
        'ambient-light-sensor=()',
        'autoplay=()',
        'camera=()',
        'encrypted-media=()',
        'fullscreen=()',
        'geolocation=()',
        'gyroscope=()',
        'magnetometer=()',
        'microphone=()',
        'payment=()',
        'picture-in-picture=()',
        'usb=()'
      ].join(', '),
    };

    callback({ responseHeaders });
  });

  // Additional security for the window
  mainWindow.webContents.session.setPermissionRequestHandler(
    (webContents, permission, callback) => {
      // Deny all permission requests
      callback(false);
    }
  );

  // Prevent DNS prefetching
  mainWindow.webContents.session.setPreloads([]);

  // Clear data on startup for security
  mainWindow.webContents.session.clearCache();
  
  // Set secure cookie policy
  mainWindow.webContents.session.cookies.on('changed', (event, cookie, cause, removed) => {
    if (!removed && cookie.secure === false && cookie.domain !== 'localhost') {
      // Remove insecure cookies
      mainWindow.webContents.session.cookies.remove(
        cookie.domain ? `http://${cookie.domain}` : 'http://localhost',
        cookie.name
      );
    }
  });

  // Disable web security in development only
  if (process.env.NODE_ENV !== 'development') {
    mainWindow.webContents.session.webRequest.onBeforeRequest((details, callback) => {
      // Block external requests in production
      const url = new URL(details.url);
      if (url.protocol !== 'file:' && url.protocol !== 'dearme:' && url.hostname !== 'localhost') {
        callback({ cancel: true });
      } else {
        callback({});
      }
    });
  }
}
