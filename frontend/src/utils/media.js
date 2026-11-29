export const getBackendBase = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");
  }
  if (typeof window !== "undefined" && window.location.hostname) {
    // Localhost on desktop
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:5000";
    }
    // Mobile device on same Wi-Fi / LAN IP (e.g. 192.168.1.15:5173)
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(window.location.hostname)) {
      return `http://${window.location.hostname}:5000`;
    }
    // Deployed production environment (e.g. Render, Vercel, Netlify)
    return "https://campus-connect-g02l.onrender.com";
  }
  return "https://campus-connect-g02l.onrender.com";
};

export const getMediaUrl = (url) => {
  if (!url) return null;
  // If already absolute or data URI
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  // If static public asset served directly by frontend
  if (
    url.startsWith("/colleges/") ||
    url.startsWith("/brand-logo") ||
    url.startsWith("/campus-connect-logo") ||
    url.startsWith("/alumni-mockup") ||
    url.startsWith("/banner-campus") ||
    url.startsWith("/sample_sheets")
  ) {
    return url;
  }
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${getBackendBase()}${cleanPath}`;
};
