export const getServerBaseUrl = () => {
  // This ensures the app always communicates with the local server,
  // even when the frontend is hosted on a remote server like Netlify.
  return `http://localhost:3000`
}
