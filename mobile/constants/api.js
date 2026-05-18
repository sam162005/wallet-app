// Use EXPO_PUBLIC_API_URL from .env when using tunnel (phone can't reach local IP)
// For same WiFi: http://YOUR_LOCAL_IP:5000/api (e.g. http://192.168.1.5:5000/api)
// For tunnel/ngrok: https://your-ngrok-url.ngrok.io/api
export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.5:5000/api";
