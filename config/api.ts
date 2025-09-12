// API Configuration
export const API_CONFIG = {
  BASE_URL: __DEV__
    ? 'http://10.0.2.2:7300/api'  // Development Laravel server
    : 'https://kograinsapi.cribnote.co/api', // Production API URL
  ENDPOINTS: {
    LOGIN: '/login',
    LOGOUT: '/logout',
    USER: '/user',
    SUBMISSIONS: '/submissions',
    SUBMISSION_DETAIL: (id: number) => `/submissions/${id}`,
    SUBMISSION_STATUS: (id: number) => `/submissions/${id}/status`,
    STATS: '/submissions/stats',
  },
};

// Helper function to get full endpoint URL
export const getApiUrl = (endpoint: string) => {
  
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};