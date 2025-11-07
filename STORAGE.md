# Storage Guide - Race Game

## How Storage Works

Your race game now has **two storage options**:

### 1. **localStorage (Built-in, Always Works)** ✅

**What it does:**
- Saves participants and winners **automatically** in your browser
- **Persists between sessions** - data stays when you close/reopen the website
- Works **offline** - no internet needed
- **Browser-specific** - each browser/device has its own data

**What gets saved:**
- ✅ Participant list (names, photos, vehicle types)
- ✅ Last winner
- ✅ Current race participants

**How it works:**
- Data is saved automatically when you:
  - Add/remove participants
  - Win a race
  - Make any changes
- Data loads automatically when you open the website

**No setup required** - it just works!

---

### 2. **Firebase (Optional, Cross-Device Sync)** 🔄

**What it does:**
- Syncs data **across all devices** (phone, tablet, computer)
- Real-time updates - changes appear instantly on all devices
- Cloud backup - data stored in Google's cloud
- Requires internet connection

**When to use:**
- If you want the same participant list on multiple devices
- If multiple people are managing participants
- If you want cloud backup

**Setup Steps:**

1. **Create Firebase Project:**
   - Go to https://console.firebase.google.com/
   - Click "Add project"
   - Follow the setup wizard
   - Enable **Firestore Database** (choose "Start in test mode")

2. **Get Your Firebase Config:**
   - In Firebase Console, click the gear icon ⚙️ → "Project settings"
   - Scroll down to "Your apps"
   - Click the web icon `</>` to add a web app
   - Copy the `firebaseConfig` values

3. **Enable Firebase in Your App:**
   - Go to Settings page in your race game
   - Check "Enable Firebase"
   - Paste your Firebase config values:
     - API Key
     - Auth Domain
     - Project ID
     - Storage Bucket
     - Messaging Sender ID
     - App ID
   - Click "Save Firebase Config"
   - The page will reload and Firebase will be active

4. **Set Firestore Rules (Important!):**
   - In Firebase Console → Firestore Database → Rules
   - Update rules to allow read/write:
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
   - Click "Publish"
   - ⚠️ **Note**: For production, add proper security rules!

---

## How It Works Together

**Default (localStorage only):**
- Data saves to your browser
- Works offline
- Persists between sessions
- Each device has separate data

**With Firebase enabled:**
- Data saves to **both** localStorage AND Firebase
- localStorage = fast local backup
- Firebase = cloud sync across devices
- If Firebase fails, falls back to localStorage
- Real-time sync when enabled

---

## Testing Storage

**Test localStorage:**
1. Add some participants
2. Close the browser
3. Reopen the website
4. Participants should still be there! ✅

**Test Firebase:**
1. Enable Firebase in Settings
2. Add participants on Device A
3. Open website on Device B
4. Participants should appear automatically! ✅

---

## Troubleshooting

**Data not persisting?**
- Check browser console for errors (F12)
- Make sure you're not in incognito/private mode
- Check that localStorage is enabled in browser settings

**Firebase not syncing?**
- Verify Firebase config is correct
- Check Firestore rules allow read/write
- Check browser console for Firebase errors
- Make sure internet connection is active

**Want to reset data?**
- Clear browser localStorage:
  - Open browser console (F12)
  - Type: `localStorage.clear()`
  - Refresh page

---

## Summary

✅ **localStorage**: Works automatically, no setup needed, persists between sessions
🔄 **Firebase**: Optional, enables cross-device sync, requires setup

**For most users**: localStorage is enough! It already saves everything and persists between sessions.

**For multi-device**: Enable Firebase to sync across phones, tablets, and computers.

