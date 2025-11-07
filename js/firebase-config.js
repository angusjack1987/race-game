// Firebase Configuration
// To enable Firebase, fill in your Firebase config values below and set enabled to true
// To disable Firebase, set enabled to false

const FIREBASE_CONFIG = {
    enabled: true, // Set to true to enable Firebase
    
    // Get these values from Firebase Console:
    // 1. Go to https://console.firebase.google.com/
    // 2. Select your project
    // 3. Click gear icon → Project settings
    // 4. Scroll to "Your apps" → Web app → Copy config values
    
    apiKey: "AIzaSyD4YQeQ43ENNQ0pVLlGIGUYdH4dys6a84U",
    authDomain: "driver-6afc8.firebaseapp.com",
    projectId: "driver-6afc8",
    storageBucket: "driver-6afc8.firebasestorage.app",
    messagingSenderId: "948372865673",
    appId: "1:948372865673:web:1ba08d8524a8d056937c58"
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FIREBASE_CONFIG;
}

