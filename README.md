# 💌 Dear Me - Letters to Your Future Self

<div align="center">
  <img src="assets/logo.png" alt="Dear Me Logo" width="200"/>
  
  [![Build Status](https://github.com/dearme/dear-me-app/workflows/Build%20and%20Release/badge.svg)](https://github.com/dearme/dear-me-app/actions)
  [![Security Scan](https://github.com/dearme/dear-me-app/workflows/Security/badge.svg)](https://github.com/dearme/dear-me-app/security)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)](https://github.com/dearme/dear-me-app/releases)

  **A beautiful, secure, offline-first desktop application for writing letters to your future self**
</div>

## ✨ Features

- 📝 **Write Letters**: Create heartfelt messages with rich text formatting and emoji support
- 📅 **Schedule Delivery**: Choose when your future self receives each letter
- 🔒 **Military-Grade Encryption**: Optional AES-256-GCM encryption with Argon2 key derivation
- 🎨 **Beautiful Themes**: Multiple pastel themes with customizable fonts
- 📎 **Attach Memories**: Add up to 3 images per letter
- 🏷️ **Organize with Tags**: Categorize and search your letters easily
- 📱 **Offline-First**: All data stored locally, no cloud dependency
- 🔄 **Backup & Restore**: Secure backup system for your precious memories
- 🌍 **Cross-Platform**: Works on Windows, macOS, and Linux

## 🚀 Quick Start

### Installation

Download the latest release for your platform:

- **Windows**: `DearMe-Setup-1.0.0.exe` or `.msi`
- **macOS**: `DearMe-1.0.0.dmg` or `.pkg`
- **Linux**: `DearMe-1.0.0.AppImage`, `.deb`, or `.snap`

### Development Setup

```bash
# Clone the repository
git clone https://github.com/dearme/dear-me-app.git
cd dear-me-app

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Create installer for your platform
npm run dist
```

## 🛠️ Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Desktop**: Electron (latest LTS)
- **Styling**: TailwindCSS + Framer Motion
- **Database**: SQLite with better-sqlite3
- **Security**: Argon2 + AES-256-GCM encryption
- **Testing**: Jest + Playwright
- **CI/CD**: GitHub Actions

## 🔐 Security Features

Dear Me takes your privacy seriously:

- **Local Storage Only**: All data stored on your device
- **Optional Encryption**: Military-grade AES-256-GCM encryption
- **Secure Key Derivation**: Argon2id with OWASP-recommended parameters
- **OS Keychain Integration**: Secure credential storage via keytar
- **CSP Headers**: Strict Content Security Policy
- **Context Isolation**: Electron security best practices
- **No Tracking**: Zero analytics or telemetry
- **Rate Limiting**: Protection against brute force attacks

[Read the full Security Report](docs/SECURITY.md)

## 📖 User Guide

### Writing Your First Letter

1. Click "Start Writing" or "New Letter" in the sidebar
2. Give your letter a meaningful title
3. Choose a delivery date (minimum 1 day in the future)
4. Write your message using the rich text editor
5. Optionally add tags and images
6. Toggle encryption if desired
7. Click "Seal & Schedule"

### Letter States

- **📅 Scheduled**: Letter is waiting for its delivery date
- **🔒 Locked**: Letter is encrypted and locked
- **✉️ Ready**: Letter has reached its delivery date and can be opened
- **✅ Opened**: Letter has been read

### Backup Your Letters

1. Go to Settings → Backup
2. Click "Create Backup" to save a zip file
3. Store the backup file safely
4. Use "Restore Backup" to import from a backup file

## 🔧 Configuration

### Environment Variables

```env
NODE_ENV=production|development
```

### Code Signing (for releases)

**Windows:**
```env
WINDOWS_CERTIFICATE_FILE=path/to/certificate.pfx
WINDOWS_CERTIFICATE_PASSWORD=your_password
```

**macOS:**
```env
APPLE_ID=your@apple.id
APPLE_ID_PASSWORD=app-specific-password
APPLE_TEAM_ID=your-team-id
```

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Run with coverage
npm run test:coverage

# Security audit
npm audit
```

## 🏗️ Project Structure

```
dear-me/
├── src/
│   ├── main/           # Electron main process
│   │   ├── database/    # SQLite database layer
│   │   ├── ipc/         # IPC handlers
│   │   ├── security/    # Encryption & security
│   │   ├── services/    # Business logic
│   │   └── utils/       # Utilities
│   ├── renderer/        # React application
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom hooks
│   │   └── styles/      # CSS styles
│   └── shared/          # Shared types & constants
├── tests/               # Test files
├── docs/                # Documentation
└── .github/             # GitHub Actions workflows
```

## 📊 Database Schema

```sql
-- Letters table
CREATE TABLE letters (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT,
  delivery_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  opened_at TEXT,
  status TEXT CHECK(status IN ('scheduled', 'locked', 'ready', 'opened')),
  is_encrypted INTEGER DEFAULT 0,
  encrypted_content TEXT,
  -- ... additional fields
);

-- Attachments, Tags, Settings, etc.
```

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Electron team for the amazing framework
- React team for the UI library
- All open-source contributors
- Icons by Lucide React
- Fonts by Google Fonts

## 💬 Support

- **Issues**: [GitHub Issues](https://github.com/dearme/dear-me-app/issues)
- **Discussions**: [GitHub Discussions](https://github.com/dearme/dear-me-app/discussions)
- **Security**: Report vulnerabilities to security@dearme.app

## 🗺️ Roadmap

- [ ] Cloud sync (optional, encrypted)
- [ ] Mobile companion app
- [ ] Letter templates marketplace
- [ ] Voice recordings attachment
- [ ] Multi-language support
- [ ] Letter scheduling via calendar
- [ ] Export to PDF with custom designs
- [ ] Time capsule mode (multi-year locks)

---

<div align="center">
  Made with ❤️ for people who value reflection and growth
  
  **Write today, smile tomorrow**
</div>
