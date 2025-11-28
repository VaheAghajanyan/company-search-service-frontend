// API Configuration
// Change this when deploying to server
export const API_CONFIG = {
    // Base URL for backend API
    BASE_URL: 'http://localhost:8080',

    // Helper function to get full API endpoint
    getEndpoint: (path) => {
        return `${API_CONFIG.BASE_URL}${path}`;
    }
};

export default API_CONFIG;
