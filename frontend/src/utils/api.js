// src/utils/api.js — Axios instance and typed API helpers

import axios from 'axios';

// In development, Vite proxies /api → http://localhost:5000.
// In production, set VITE_API_URL to your deployed backend base URL.
const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Creates a new time capsule.
 * When files are provided the request is sent as multipart/form-data;
 * otherwise a plain JSON POST is used (preserving backward compatibility).
 *
 * @param {{ title?: string, message: string, author?: string, unlockDate: string }} payload
 * @param {File[]} [files=[]]  Optional media / document attachments
 * @returns {Promise<{ success: boolean, data: object }>}
 */
export async function createCapsule(payload, files = []) {
  if (files.length === 0) {
    const { data } = await api.post('/capsules', payload);
    return data;
  }

  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => form.append(key, String(value)));
  files.forEach((file) => form.append('files', file));

  // Setting Content-Type to undefined removes the instance-level 'application/json'
  // default so the browser can set the correct multipart/form-data boundary.
  const { data } = await api.post('/capsules', form, {
    headers: { 'Content-Type': undefined },
  });
  return data;
}

/**
 * Fetches a capsule by ID.
 * The server only decrypts and returns the message after the unlock date.
 *
 * @param {string} id  MongoDB ObjectId string
 * @returns {Promise<{ success: boolean, data: object }>}
 */
export async function getCapsule(id) {
  const { data } = await api.get(`/capsules/${id}`);
  return data;
}

/**
 * Lightweight status check — no decryption involved on the server.
 *
 * @param {string} id
 * @returns {Promise<{ success: boolean, data: { isUnlocked: boolean, unlockDate: string, ... } }>}
 */
export async function getCapsuleStatus(id) {
  const { data } = await api.get(`/capsules/${id}/status`);
  return data;
}
