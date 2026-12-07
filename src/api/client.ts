/**
 * Qrable App API client.
 *
 * Keeps the access token in memory and the refresh token in the device's
 * secure store (Keychain / Keystore). A 401 triggers one refresh and a retry;
 * if the refresh fails the app is signed out. See the qrable-app-api plugin's
 * README for the server side.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { Allergen, Change, Device, Me, PriceList, Qr, Stats, Ticket, TicketSummary } from './types';

const SITE =
  process.env.EXPO_PUBLIC_API_SITE ??
  // The iOS simulator shares the Mac's localhost; the Android emulator reaches it at 10.0.2.2.
  (Platform.OS === 'android' ? 'http://10.0.2.2:5080' : 'http://localhost:5080');

export const API_BASE = `${SITE}/wp-json/qrable-app/v1`;

const REFRESH_KEY = 'qrable.refresh_token';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public data?: unknown,
  ) {
    super(message);
  }
}

let accessToken = '';
let refreshing: Promise<boolean> | null = null;
let onSignedOut: () => void = () => {};

/** Called by the auth state so a failed refresh sends the user to sign in. */
export function setSignedOutHandler(handler: () => void): void {
  onSignedOut = handler;
}

type Tokens = { access_token: string; refresh_token: string };

async function keep(tokens: Tokens): Promise<void> {
  accessToken = tokens.access_token;
  await SecureStore.setItemAsync(REFRESH_KEY, tokens.refresh_token);
}

async function forget(): Promise<void> {
  accessToken = '';
  await SecureStore.deleteItemAsync(REFRESH_KEY);
}

async function send(method: string, path: string, body?: object): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'offline', 'Cannot reach Qrable. Check your connection and try again.');
  }
}

async function read<T>(response: Response): Promise<T> {
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      json.code ?? 'error',
      json.message ?? 'Something went wrong.',
      json.data,
    );
  }
  return json as T;
}

/** Swaps the stored refresh token for new tokens; one refresh at a time. */
export function refresh(): Promise<boolean> {
  refreshing ??= (async () => {
    const token = await SecureStore.getItemAsync(REFRESH_KEY);
    if (!token) return false;

    const response = await send('POST', '/auth/refresh', { refresh_token: token }).catch(() => null);
    if (!response) return false; // Offline: keep the token, try again later.
    if (!response.ok) {
      await forget();
      return false;
    }
    await keep(await response.json());
    return true;
  })().finally(() => {
    refreshing = null;
  });

  return refreshing;
}

async function call<T>(method: string, path: string, body?: object): Promise<T> {
  if (!accessToken) await refresh();

  let response = await send(method, path, body);

  if (response.status === 401 && (await refresh())) {
    response = await send(method, path, body);
  }
  if (response.status === 401) {
    await forget();
    onSignedOut();
  }

  return read<T>(response);
}

export async function signIn(username: string, password: string): Promise<void> {
  const deviceName = Platform.OS === 'ios' ? 'iPhone app' : 'Android app';
  const response = await send('POST', '/auth/login', {
    username,
    password,
    device_name: deviceName,
  });
  await keep(await read<Tokens>(response));
}

/** Signs in with a one-time pairing code made in wp-admin (Profile → Phone app). */
export async function pair(code: string): Promise<void> {
  const deviceName = Platform.OS === 'ios' ? 'iPhone app' : 'Android app';
  const response = await send('POST', '/auth/pair', { code, device_name: deviceName });
  await keep(await read<Tokens>(response));
}

/** Uploads a photo (a local file URI from the image picker) to the client's Media. */
async function upload(uri: string, mimeType = 'image/jpeg'): Promise<{ id: number; url: string }> {
  const post = () => {
    const form = new FormData();
    const name = uri.split('/').pop() || 'photo.jpg';
    // React Native's FormData takes a { uri, name, type } file object.
    form.append('file', { uri, name, type: mimeType } as unknown as Blob);
    return fetch(`${API_BASE}/media`, {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
      body: form,
    });
  };

  if (!accessToken) await refresh();
  let response = await post().catch(() => null);
  if (response?.status === 401 && (await refresh())) response = await post().catch(() => null);
  if (!response) throw new ApiError(0, 'offline', 'Cannot reach Qrable. Check your connection and try again.');
  return read(response);
}

export async function signOut(): Promise<void> {
  await call('POST', '/auth/logout').catch(() => undefined);
  await forget();
}

export const api = {
  me: () => call<Me>('GET', '/me'),
  stats: () => call<Stats>('GET', '/stats'),
  priceList: () => call<PriceList>('GET', '/price-list'),
  changes: () => call<{ changes: Change[] }>('GET', '/changes'),
  undo: () => call<PriceList & { undone: string }>('POST', '/changes/undo'),
  allergens: () => call<{ allergens: Allergen[] }>('GET', '/allergens'),
  qr: () => call<Qr>('GET', '/qr'),
  pdfLink: (paper: 'a4' | 'a3', heading = '') =>
    call<{ url: string }>('GET', `/pdf/link?paper=${paper}&heading=${encodeURIComponent(heading)}`),
  upload,
  tickets: () => call<{ tickets: TicketSummary[] }>('GET', '/tickets'),
  ticket: (id: number) => call<Ticket>('GET', `/tickets/${id}`),
  openTicket: (subject: string, message: string) => call<Ticket>('POST', '/tickets', { subject, message }),
  replyTicket: (id: number, message: string) => call<Ticket>('POST', `/tickets/${id}/reply`, { message }),
  closeTicket: (id: number) => call<Ticket>('POST', `/tickets/${id}/close`),
  devices: () => call<{ devices: Device[] }>('GET', '/auth/devices'),
  forgetDevice: (id: string) => call<{ signed_out: boolean }>('DELETE', `/auth/devices/${id}`),

  addHeading: (revision: string, title: string, after = '') =>
    call<PriceList>('POST', '/price-list/headings', { revision, title, after }),
  move: (revision: string, id: string, position: number) =>
    call<PriceList>('POST', '/price-list/move', { revision, id, position }),

  addSection: (revision: string, title: string, after = '') =>
    call<PriceList>('POST', '/price-list/sections', { revision, title, after }),
  updateSection: (revision: string, id: string, fields: { title?: string; description?: string; image_id?: number }) =>
    call<PriceList>('PATCH', `/price-list/sections/${id}`, { revision, ...fields }),
  removeSection: (revision: string, id: string) =>
    call<PriceList>('DELETE', `/price-list/sections/${id}`, { revision }),

  addItem: (revision: string, id: string, item: object) =>
    call<PriceList>('POST', `/price-list/sections/${id}/items`, { revision, item }),
  updateItem: (revision: string, id: string, index: number, set: object) =>
    call<PriceList>('PATCH', `/price-list/sections/${id}/items/${index}`, { revision, set }),
  removeItem: (revision: string, id: string, index: number) =>
    call<PriceList>('DELETE', `/price-list/sections/${id}/items/${index}`, { revision }),

  updateHeading: (
    revision: string,
    id: string,
    fields: { title?: string; note?: string; visible?: boolean; in_menu?: boolean },
  ) => call<PriceList>('PATCH', `/price-list/headings/${id}`, { revision, ...fields }),
};
