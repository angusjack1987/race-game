# Firebase Configuration Guide

## Quick Setup

To enable Firebase, simply edit `js/firebase-config.js`:

1. **Set `enabled: true`**
2. **Fill in your Firebase config values**
3. **Save the file**

That's it! Firebase will be enabled automatically.

---

## Step-by-Step Instructions

### 1. Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click **"Add project"**
3. Enter project name (e.g., "race-game")
4. Follow setup wizard
5. Enable **Firestore Database**:
   - Click "Firestore Database" in left menu
   - Click "Create database"
   - Choose **"Start in test mode"** (for development)
   - Select a location

### 2. Get Your Firebase Config

1. In Firebase Console, click the **gear icon** ⚙️ → **"Project settings"**
2. Scroll down to **"Your apps"** section
3. Click the **web icon** `</>` to add a web app
4. Register app (name it "Race Game" or similar)
5. Copy the `firebaseConfig` values shown

### 3. Edit `js/firebase-config.js`

Open `js/firebase-config.js` and update:

```javascript
const FIREBASE_CONFIG = {
    enabled: true, // Change to true
    
    apiKey: "AIzaSy...", // Paste your API key
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

### 4. Set Firestore Security Rules

1. In Firebase Console → **Firestore Database** → **Rules**
2. Update rules to allow read/write:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // For testing only
    }
  }
}
```

3. Click **"Publish"**

⚠️ **Important**: For production, add proper security rules!

---

## Enable/Disable Firebase

**To enable:** Set `enabled: true` in `js/firebase-config.js`

**To disable:** Set `enabled: false` in `js/firebase-config.js`

---

## How It Works

- **Codebase config** (`js/firebase-config.js`) takes priority
- If codebase config is disabled, falls back to browser localStorage config (from Settings page)
- If both disabled, uses localStorage only (no Firebase)

---

## Testing

1. Edit `js/firebase-config.js` with your Firebase values
2. Set `enabled: true`
3. Refresh the website
4. Check browser console (F12) - should see "Firebase initialized successfully"
5. Add participants - they should sync to Firebase
6. Open website on another device - participants should appear!

---

## Troubleshooting

**Firebase not initializing?**
- Check browser console for errors
- Verify all config values are correct
- Make sure `enabled: true` is set
- Verify Firestore rules allow read/write

**Config not loading?**
- Make sure `js/firebase-config.js` is loaded before `app.js`
- Check file path is correct
- Verify no JavaScript errors in console

**Want to use Settings page instead?**
- Leave `enabled: false` in `js/firebase-config.js`
- Use Settings page to configure Firebase
- Config will be stored in browser localStorage only

