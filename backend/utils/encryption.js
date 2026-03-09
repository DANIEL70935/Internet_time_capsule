// utils/encryption.js — AES-256-GCM helpers for encrypting/decrypting capsule messages.
//
// Why AES-256-GCM?
//   • 256-bit key — computationally infeasible to brute-force.
//   • GCM provides authenticated encryption — the auth tag detects tampering.
//   • A fresh random 16-byte IV is generated for every call to encrypt(),
//     so identical plaintext messages never produce the same ciphertext.

const crypto = require('crypto');

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // bytes (= 256 bits)

/**
 * Validates and returns the raw key buffer from env.
 * @returns {Buffer}
 */
function getKey() {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== KEY_LENGTH * 2) {
    throw new Error(
      'ENCRYPTION_KEY must be a 64-character hex string. ' +
        'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
    );
  }
  return Buffer.from(hex, 'hex');
}

/**
 * Encrypts a UTF-8 plaintext string.
 * @param {string} plaintext
 * @returns {{ iv: string, encrypted: string, authTag: string }}
 */
function encrypt(plaintext) {
  const key = getKey();
  const iv = crypto.randomBytes(16); // unique per encryption

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  return {
    iv: iv.toString('hex'),
    encrypted,
    authTag: cipher.getAuthTag().toString('hex'),
  };
}

/**
 * Decrypts ciphertext produced by `encrypt`.
 * Throws if the auth tag does not match (integrity violation).
 * @param {{ iv: string, encrypted: string, authTag: string }} encryptedData
 * @returns {string} plaintext
 */
function decrypt(encryptedData) {
  const key = getKey();
  const iv = Buffer.from(encryptedData.iv, 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));

  let plaintext = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  plaintext += decipher.final('utf8');

  return plaintext;
}

module.exports = { encrypt, decrypt };
