export async function request(path, options = {}) {
 const { redirectOnUnauthorized = true, timeoutMs = 15_000, signal, ...fetchOptions } = options;
 const response = await fetch(path, {
  credentials: 'same-origin',
  ...fetchOptions,
  signal: signal ?? AbortSignal.timeout(timeoutMs),
 });
 if (response.status === 401 && redirectOnUnauthorized) {
  window.location.assign('/login');
  throw new Error('Please sign in again.');
 }
 if (response.status === 204) return null;
 const data = await response.json().catch(() => null);
 if (!response.ok) {
  throw new Error(data?.message || data?.error || 'The server could not complete the request.');
 }
 if (!data) throw new Error('The server returned an unexpected response.');
 return data;
}
