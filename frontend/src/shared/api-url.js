const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

if (!API_URL) {
  throw new Error("VITE_API_URL must be set in frontend/.env");
}

export default API_URL;
