// Configuration for image paths
export const IMAGE_CONFIG = {
    // Images will be served from the public folder
    // You need to copy/symlink your image folder to: frontend/public/images

    // Helper function to get image path from public folder
    getImagePath: (imagePath) => {
        if (!imagePath) return null;

        // Remove 'image' prefix if it exists and normalize slashes
        let cleanPath = imagePath.replace(/\\/g, '/');

        // If path starts with 'image/', remove it
        if (cleanPath.startsWith('image/')) {
            cleanPath = cleanPath.substring(6);
        }

        // Return path relative to public folder
        return `/images/${cleanPath}`;
    }
};

export default IMAGE_CONFIG;
