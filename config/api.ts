// API Configuration

// local version url  http://10.0.2.2:7300/api | https://cribnotesnapper.cribnote.co/api
export const API_CONFIG = {
  BASE_URL: 'http://10.0.2.2:7400/api', // Production API URL
  ENDPOINTS: {
    LOGIN: '/login',
    LOGOUT: '/logout',
    USER: '/user',
    
    // New Document Stack endpoints
    DOCUMENT_STACKS: '/document-stacks',
    DOCUMENT_STACK_DETAIL: (id: number) => `/document-stacks/${id}`,
    
    // New Document Submission endpoints
    DOCUMENT_SUBMISSIONS: '/document-submissions',
    DOCUMENT_SUBMISSION_DETAIL: (id: number) => `/document-submissions/${id}`,
    DOCUMENT_SUBMISSION_EXCEL: (id: number) => `/document-submissions/${id}/download-excel`,
    
    // Legacy endpoints (for backward compatibility)
    SUBMISSIONS: '/submissions',
    SUBMISSION_DETAIL: (id: number) => `/submissions/${id}`,
    SUBMISSION_STATUS: (id: number) => `/submissions/${id}/status`,
    SUBMISSION_PURCHASE_ORDER: (id: number) => `/submissions/${id}/purchase-order`,
    SUBMISSION_LINK_PURCHASE_ORDER: (id: number) => `/submissions/${id}/link-purchase-order`,
    STATS: '/submissions/stats',
    PURCHASE_ORDERS_SEARCH: '/purchase-orders/search',
    PURCHASE_ORDER_DETAIL: (id: number) => `/purchase-orders/${id}`,
  },
};

// Helper function to get full endpoint URL
export const getApiUrl = (endpoint: string) => {

  return `${API_CONFIG.BASE_URL}${endpoint}`;

};