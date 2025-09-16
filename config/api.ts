// API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://your-production-api.com/api', // Production API URL
  ENDPOINTS: {
    LOGIN: '/login',
    LOGOUT: '/logout',
    USER: '/user',
    SUBMISSIONS: '/submissions',
    SUBMISSION_DETAIL: (id: number) => `/submissions/${id}`,
    SUBMISSION_STATUS: (id: number) => `/submissions/${id}/status`,
    SUBMISSION_PURCHASE_ORDER: (id: number) => `/submissions/${id}/purchase-order`,
    STATS: '/submissions/stats',
  },
};

// Helper function to get full endpoint URL
export const getApiUrl = (endpoint: string) => {
  
  return `${API_CONFIG.BASE_URL}${endpoint}`;

};