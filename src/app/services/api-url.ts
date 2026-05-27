export function apiBaseUrl() {
  const host = globalThis.location?.hostname || 'localhost';
  return `http://${host}:5050`;
}
