import { EncryptionService } from '../../src/main/security/encryption';

describe('EncryptionService', () => {
  const testData = 'This is a secret message for my future self';
  const testPassphrase = 'MySecurePassphrase123!';

  describe('encrypt/decrypt', () => {
    it('should successfully encrypt and decrypt data', async () => {
      const encrypted = await EncryptionService.encrypt(testData, testPassphrase);
      
      expect(encrypted.encrypted).toBeTruthy();
      expect(encrypted.iv).toBeTruthy();
      expect(encrypted.salt).toBeTruthy();
      expect(encrypted.tag).toBeTruthy();
      expect(encrypted.algorithm).toBe('aes-256-gcm');
      
      const decrypted = await EncryptionService.decrypt(encrypted, testPassphrase);
      expect(decrypted).toBe(testData);
    });

    it('should fail to decrypt with wrong passphrase', async () => {
      const encrypted = await EncryptionService.encrypt(testData, testPassphrase);
      
      await expect(
        EncryptionService.decrypt(encrypted, 'WrongPassphrase')
      ).rejects.toThrow('Failed to decrypt data');
    });

    it('should generate different ciphertexts for same plaintext', async () => {
      const encrypted1 = await EncryptionService.encrypt(testData, testPassphrase);
      const encrypted2 = await EncryptionService.encrypt(testData, testPassphrase);
      
      expect(encrypted1.encrypted).not.toBe(encrypted2.encrypted);
      expect(encrypted1.iv).not.toBe(encrypted2.iv);
      expect(encrypted1.salt).not.toBe(encrypted2.salt);
    });
  });

  describe('PIN hashing', () => {
    it('should hash and verify PIN correctly', async () => {
      const pin = '1234';
      const hash = await EncryptionService.hashPin(pin);
      
      expect(hash).toBeTruthy();
      expect(hash.length).toBeGreaterThan(50);
      
      const isValid = await EncryptionService.verifyPin(pin, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect PIN', async () => {
      const pin = '1234';
      const hash = await EncryptionService.hashPin(pin);
      
      const isValid = await EncryptionService.verifyPin('5678', hash);
      expect(isValid).toBe(false);
    });

    it('should generate different hashes for same PIN', async () => {
      const pin = '1234';
      const hash1 = await EncryptionService.hashPin(pin);
      const hash2 = await EncryptionService.hashPin(pin);
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('passphrase generation', () => {
    it('should generate passphrase with correct length', () => {
      const passphrase = EncryptionService.generatePassphrase(6);
      const words = passphrase.split('-');
      
      expect(words).toHaveLength(6);
      words.forEach(word => {
        expect(word.length).toBeGreaterThan(0);
      });
    });

    it('should generate different passphrases', () => {
      const pass1 = EncryptionService.generatePassphrase(4);
      const pass2 = EncryptionService.generatePassphrase(4);
      
      expect(pass1).not.toBe(pass2);
    });
  });

  describe('rate limiting', () => {
    // Note: These tests would need to be adjusted based on actual implementation
    it('should enforce rate limiting after failed attempts', async () => {
      const encrypted = await EncryptionService.encrypt(testData, testPassphrase);
      const identifier = 'test-letter-id';
      
      // Simulate multiple failed attempts
      for (let i = 0; i < 3; i++) {
        try {
          await EncryptionService.decrypt(encrypted, 'wrong', identifier);
        } catch {
          // Expected to fail
        }
      }
      
      // Fourth attempt should be rate limited
      await expect(
        EncryptionService.decrypt(encrypted, testPassphrase, identifier)
      ).rejects.toThrow(/Too many attempts/);
    });
  });
});
