/**
 * Global configuration for the Physical AI Book application.
 * This file is loaded before React components to provide API configuration.
 */

// Set API URL on window object for chatApi to access
window.API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:8000'
  : 'https://your-backend-url.vercel.app'; // Update this when deploying to production
