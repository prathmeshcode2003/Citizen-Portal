import CryptoJS from 'crypto-js';

/**
 * Encryption utility for API data
 * Uses AES-256 encryption to obfuscate data in network requests/responses
 */

// Get encryption key from environment variable
// In production, this should be a strong, randomly generated key
const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-dev-key-change-in-production';

/**
 * Encrypt data using AES-256
 * @param data - Data to encrypt (will be JSON stringified)
 * @returns Encrypted string
 */
export function encryptData(data: unknown): string {
    try {
        const jsonString = JSON.stringify(data);
        const encrypted = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
        return encrypted;
    } catch (error) {
        console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
    }
}

/**
 * Decrypt data using AES-256
 * @param encryptedData - Encrypted string to decrypt
 * @returns Decrypted and parsed data
 */
export function decryptData(encryptedData: string): unknown {
    try {
        const decrypted = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
        const jsonString = decrypted.toString(CryptoJS.enc.Utf8);

        if (!jsonString) {
            throw new Error('Decryption failed - invalid key or corrupted data');
        }

        return JSON.parse(jsonString);
    } catch (error) {
        console.error('Decryption error:', error);
        throw new Error('Failed to decrypt data');
    }
}

/**
 * Check if data appears to be encrypted
 * @param data - Data to check
 * @returns true if data looks encrypted
 */
export function isEncrypted(data: unknown): boolean {
    // Encrypted data is a string and doesn't start with { or [
    return typeof data === 'string' && !data.trim().startsWith('{') && !data.trim().startsWith('[');
}
