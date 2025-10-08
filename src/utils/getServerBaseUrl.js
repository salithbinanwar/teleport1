export const getServerBaseUrl = () => {
  // Use the local IP address of the server, with a fallback to localhost
  // This allows other devices on the same network to connect to the server
  const localIp = '192.168.31.202' // Replace with your server's local IP address
  return `http://${localIp || 'localhost'}:3000`
}
