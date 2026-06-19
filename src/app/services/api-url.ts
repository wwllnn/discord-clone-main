export function apiBaseUrl() {
  const location = globalThis.location;
  const host = location?.hostname || 'localhost';

  if (host === 'localhost' || host === '127.0.0.1') {
    return `http://${host}:5050`;
  }

  return location?.origin || '';
}
