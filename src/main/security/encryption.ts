import crypto from 'crypto';
import argon2 from 'argon2';
import keytar from 'keytar';
import { EncryptionResult } from '../../shared/types/letter';

const SERVICE_NAME = 'DearMe';
const ACCOUNT_NAME = 'EncryptionKey';

// Encryption configuration
const ALGORITHM = 'aes-256-gcm';
const SALT_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32;

// Argon2 parameters for key derivation (OWASP recommended)
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536, // 64 MB
  timeCost: 3,
  parallelism: 4,
  hashLength: KEY_LENGTH
};

// Rate limiting for passphrase attempts
const attemptHistory: Map<string, number[]> = new Map();
const MAX_ATTEMPTS = 3;
const COOLDOWN_PERIODS = [0, 30000, 60000, 300000]; // 0s, 30s, 1min, 5min

export class EncryptionService {
  /**
   * Derives an encryption key from a passphrase using Argon2
   */
  private static async deriveKey(passphrase: string, salt: Buffer): Promise<Buffer> {
    try {
      const hash = await argon2.hash(passphrase, {
        ...ARGON2_OPTIONS,
        salt,
        raw: true
      });
      return Buffer.from(hash);
    } catch (error) {
      console.error('Key derivation failed:', error);
      throw new Error('Failed to derive encryption key');
    }
  }

  /**
   * Checks rate limiting for passphrase attempts
   */
  private static checkRateLimit(identifier: string): { allowed: boolean; cooldown?: number } {
    const now = Date.now();
    const attempts = attemptHistory.get(identifier) || [];
    
    // Clean old attempts (older than 5 minutes)
    const recentAttempts = attempts.filter(timestamp => now - timestamp < 300000);
    
    if (recentAttempts.length >= MAX_ATTEMPTS) {
      const lastAttempt = recentAttempts[recentAttempts.length - 1];
      const cooldownPeriod = COOLDOWN_PERIODS[Math.min(recentAttempts.length, COOLDOWN_PERIODS.length - 1)];
      const timeRemaining = cooldownPeriod - (now - lastAttempt);
      
      if (timeRemaining > 0) {
        return { allowed: false, cooldown: Math.ceil(timeRemaining / 1000) };
      }
    }
    
    return { allowed: true };
  }

  /**
   * Records a passphrase attempt
   */
  private static recordAttempt(identifier: string) {
    const now = Date.now();
    const attempts = attemptHistory.get(identifier) || [];
    attempts.push(now);
    attemptHistory.set(identifier, attempts);
  }

  /**
   * Encrypts data using AES-256-GCM
   */
  public static async encrypt(data: string, passphrase: string): Promise<EncryptionResult> {
    try {
      // Generate random salt and IV
      const salt = crypto.randomBytes(SALT_LENGTH);
      const iv = crypto.randomBytes(IV_LENGTH);
      
      // Derive key from passphrase
      const key = await this.deriveKey(passphrase, salt);
      
      // Create cipher
      const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
      
      // Encrypt data
      const encrypted = Buffer.concat([
        cipher.update(data, 'utf8'),
        cipher.final()
      ]);
      
      // Get authentication tag
      const tag = cipher.getAuthTag();
      
      // Clear sensitive data from memory
      key.fill(0);
      
      return {
        encrypted: encrypted.toString('base64'),
        iv: iv.toString('base64'),
        salt: salt.toString('base64'),
        tag: tag.toString('base64'),
        algorithm: ALGORITHM,
        iterations: ARGON2_OPTIONS.timeCost
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypts data using AES-256-GCM
   */
  public static async decrypt(
    encryptionResult: EncryptionResult,
    passphrase: string,
    identifier?: string
  ): Promise<string> {
    // Check rate limiting if identifier provided
    if (identifier) {
      const rateLimit = this.checkRateLimit(identifier);
      if (!rateLimit.allowed) {
        throw new Error(`Too many attempts. Please wait ${rateLimit.cooldown} seconds.`);
      }
    }

    try {
      // Parse base64 encoded values
      const encrypted = Buffer.from(encryptionResult.encrypted, 'base64');
      const salt = Buffer.from(encryptionResult.salt, 'base64');
      const iv = Buffer.from(encryptionResult.iv, 'base64');
      const tag = Buffer.from(encryptionResult.tag, 'base64');
      
      // Derive key from passphrase
      const key = await this.deriveKey(passphrase, salt);
      
      // Create decipher
      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(tag);
      
      // Decrypt data
      const decrypted = Buffer.concat([
        decipher.update(encrypted),
        decipher.final()
      ]);
      
      // Clear sensitive data from memory
      key.fill(0);
      
      return decrypted.toString('utf8');
    } catch (error) {
      // Record failed attempt if identifier provided
      if (identifier) {
        this.recordAttempt(identifier);
      }
      
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data. Invalid passphrase or corrupted data.');
    }
  }

  /**
   * Verifies a passphrase without fully decrypting
   */
  public static async verifyPassphrase(
    encryptionResult: EncryptionResult,
    passphrase: string
  ): Promise<boolean> {
    try {
      // Try to decrypt a small portion to verify
      await this.decrypt(encryptionResult, passphrase);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Stores encryption key securely in OS keychain
   */
  public static async storeKey(key: string): Promise<void> {
    try {
      await keytar.setPassword(SERVICE_NAME, ACCOUNT_NAME, key);
    } catch (error) {
      console.error('Failed to store key in keychain:', error);
      throw new Error('Failed to store encryption key securely');
    }
  }

  /**
   * Retrieves encryption key from OS keychain
   */
  public static async retrieveKey(): Promise<string | null> {
    try {
      return await keytar.getPassword(SERVICE_NAME, ACCOUNT_NAME);
    } catch (error) {
      console.error('Failed to retrieve key from keychain:', error);
      return null;
    }
  }

  /**
   * Deletes encryption key from OS keychain
   */
  public static async deleteKey(): Promise<void> {
    try {
      await keytar.deletePassword(SERVICE_NAME, ACCOUNT_NAME);
    } catch (error) {
      console.error('Failed to delete key from keychain:', error);
    }
  }

  /**
   * Encrypts a file
   */
  public static async encryptFile(
    filePath: string,
    passphrase: string
  ): Promise<{ encryptedPath: string; metadata: EncryptionResult }> {
    const fs = require('fs-extra');
    const path = require('path');
    
    try {
      // Read file
      const fileData = await fs.readFile(filePath);
      
      // Encrypt file data
      const encrypted = await this.encrypt(fileData.toString('base64'), passphrase);
      
      // Save encrypted file
      const encryptedPath = `${filePath}.enc`;
      await fs.writeFile(encryptedPath, JSON.stringify(encrypted));
      
      // Delete original file securely
      await this.secureDelete(filePath);
      
      return { encryptedPath, metadata: encrypted };
    } catch (error) {
      console.error('File encryption failed:', error);
      throw new Error('Failed to encrypt file');
    }
  }

  /**
   * Decrypts a file
   */
  public static async decryptFile(
    encryptedPath: string,
    passphrase: string
  ): Promise<Buffer> {
    const fs = require('fs-extra');
    
    try {
      // Read encrypted file
      const encryptedData = await fs.readFile(encryptedPath, 'utf8');
      const encryptionResult: EncryptionResult = JSON.parse(encryptedData);
      
      // Decrypt file data
      const decrypted = await this.decrypt(encryptionResult, passphrase);
      
      // Convert from base64 back to buffer
      return Buffer.from(decrypted, 'base64');
    } catch (error) {
      console.error('File decryption failed:', error);
      throw new Error('Failed to decrypt file');
    }
  }

  /**
   * Securely deletes a file by overwriting it
   */
  private static async secureDelete(filePath: string): Promise<void> {
    const fs = require('fs-extra');
    
    try {
      const stats = await fs.stat(filePath);
      const fileSize = stats.size;
      
      // Overwrite with random data 3 times
      for (let i = 0; i < 3; i++) {
        const randomData = crypto.randomBytes(fileSize);
        await fs.writeFile(filePath, randomData);
      }
      
      // Finally delete the file
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Secure delete failed:', error);
      // Fall back to regular delete
      await fs.unlink(filePath);
    }
  }

  /**
   * Generates a secure random passphrase
   */
  public static generatePassphrase(length: number = 6): string {
    // Word list for passphrase generation (subset for example)
    const words = [
      'sunset', 'mountain', 'ocean', 'forest', 'river', 'garden',
      'crystal', 'diamond', 'silver', 'golden', 'purple', 'orange',
      'dragon', 'phoenix', 'unicorn', 'falcon', 'dolphin', 'tiger',
      'castle', 'bridge', 'temple', 'palace', 'tower', 'fortress',
      'spring', 'summer', 'autumn', 'winter', 'morning', 'evening',
      'wisdom', 'courage', 'harmony', 'balance', 'peace', 'journey'
    ];
    
    const passphrase = [];
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, words.length);
      passphrase.push(words[randomIndex]);
    }
    
    return passphrase.join('-');
  }

  /**
   * Hashes a PIN for storage
   */
  public static async hashPin(pin: string): Promise<string> {
    try {
      return await argon2.hash(pin, ARGON2_OPTIONS);
    } catch (error) {
      console.error('PIN hashing failed:', error);
      throw new Error('Failed to hash PIN');
    }
  }

  /**
   * Verifies a PIN against its hash
   */
  public static async verifyPin(pin: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, pin);
    } catch (error) {
      console.error('PIN verification failed:', error);
      return false;
    }
  }
}

export default EncryptionService;
