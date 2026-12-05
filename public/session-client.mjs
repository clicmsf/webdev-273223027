export async function request(path, options = {}) {
 const response = await fetch(path, { credentials: 'same-origin', ...options });
 if (response.status === 401) {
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
