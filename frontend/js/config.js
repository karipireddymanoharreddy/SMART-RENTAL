// =========================
// BACKEND SERVER
// =========================
const SERVER_URL = "http://localhost:8080";

// =========================
// API BASE URL
// =========================
const API_BASE_URL = `${SERVER_URL}/api`;

// =========================
// GROK API KEY
// =========================
const GROK_API_KEY = ""YOUR_GROQ_API_KEY""; // Replace with actual key

// =========================
// BACKWARD COMPATIBILITY
// =========================
const BASE_URL = API_BASE_URL;

// Expose GROK_API_KEY globally
window.GROK_API_KEY = GROK_API_KEY; // expose globally