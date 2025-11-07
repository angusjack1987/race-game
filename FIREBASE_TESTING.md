# Firebase Testing Guide

## Quick Test Steps

### 1. Enable Firebase

Edit `js/firebase-config.js` and set:
```javascript
enabled: true
```

Make sure your Firebase config values are filled in (they should be already).

### 2. Open Browser Console

1. Open your race game website
2. Press **F12** (or right-click → Inspect → Console tab)
3. Look for these messages:
   - ✅ `Firebase initialized successfully`
   - ✅ `Firebase Status: { enabled: true, ... }`

### 3. Test Participants Storage

**Test 1: Add a participant**
1. Go to Settings page
2. Add a participant (e.g., "Test User")
3. Check browser console - should see:
   - ✅ `Participants saved to Firebase: X participants`

**Test 2: Check Firebase Console**
1. Go to https://console.firebase.google.com/
2. Select your project: `driver-6afc8`
3. Click **Firestore Database** in left menu
4. You should see:
   - Collection: `participants`
   - Document: `master`
   - Fields: `participants` (array), `updatedAt` (timestamp)
5. Click on `master` document to see your participants list

**Test 3: Bulk add participants**
1. In Settings, use "Bulk Add Participants"
2. Enter: `Alice, Bob, Charlie`
3. Click "Add All Participants"
4. Check console - should see Firebase save message
5. Check Firebase Console - participants should appear

### 4. Test Winners Storage

**Test 1: Run a race**
1. Add some participants to race
2. Start a race
3. Wait for winner
4. Check browser console - should see:
   - ✅ `Winner saved to Firebase: [name] | Document ID: [id]`

**Test 2: Check Firebase Console**
1. Go to Firebase Console → Firestore Database
2. You should see:
   - Collection: `winners`
   - Multiple documents (one per winner)
   - Each document has: `name` (string), `date` (timestamp)
3. Click on a winner document to see details

**Test 3: Run multiple races**
1. Run 3-5 races
2. Each winner should create a new document in `winners` collection
3. Check Firebase Console - should see multiple winner documents

### 5. Test Cross-Device Sync

**Test 1: Two browsers**
1. Open race game in Browser A (Chrome)
2. Add participants
3. Open race game in Browser B (Firefox) or another device
4. Participants should appear automatically!

**Test 2: Real-time updates**
1. Open race game in two browser windows side-by-side
2. Add a participant in Window 1
3. Window 2 should update automatically (check console for sync message)

---

## What Gets Stored in Firebase

### Collection: `participants`
- **Document ID**: `master`
- **Fields**:
  - `participants`: Array of participant objects
    - `name`: String
    - `photo`: String (base64) or null
    - `vehicleType`: String ('car', 'motorbike', 'bicycle')
  - `updatedAt`: Timestamp (auto-updated)

### Collection: `winners`
- **Document ID**: Auto-generated (unique per winner)
- **Fields**:
  - `name`: String (winner's name)
  - `date`: Timestamp (when they won)

---

## Console Messages to Look For

### ✅ Success Messages:
- `Firebase initialized successfully`
- `Participants saved to Firebase: X participants`
- `Winner saved to Firebase: [name] | Document ID: [id]`
- `Participants synced from Firebase: X participants`

### ❌ Error Messages:
- `Firebase SDK not loaded` - Check if Firebase scripts are in HTML
- `Firebase initialization error` - Check config values
- `Firebase save error` - Check Firestore rules
- `Firebase listener error` - Check internet connection

---

## Troubleshooting

### Firebase not initializing?
1. Check `js/firebase-config.js` - is `enabled: true`?
2. Check all config values are filled in
3. Check browser console for errors
4. Verify Firestore Database is enabled in Firebase Console

### Data not saving?
1. Check Firestore Security Rules:
   - Go to Firebase Console → Firestore Database → Rules
   - Should allow read/write (for testing):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```
2. Check browser console for error messages
3. Verify internet connection

### Winners not appearing?
1. Check browser console after a race finishes
2. Look for `Winner saved to Firebase` message
3. Check Firebase Console → Firestore → `winners` collection
4. Make sure race actually completed (winner was announced)

### Participants not syncing?
1. Check console for sync messages
2. Verify Firebase is enabled (`enabled: true`)
3. Check both devices have internet connection
4. Look for `Participants synced from Firebase` in console

---

## Quick Verification Checklist

- [ ] Firebase config has `enabled: true`
- [ ] Browser console shows "Firebase initialized successfully"
- [ ] Adding participant shows "Participants saved to Firebase"
- [ ] Firebase Console shows `participants/master` document
- [ ] Running race shows "Winner saved to Firebase"
- [ ] Firebase Console shows `winners` collection with documents
- [ ] Opening on second device shows participants automatically

---

## Viewing Data in Firebase Console

1. **Go to**: https://console.firebase.google.com/
2. **Select project**: `driver-6afc8`
3. **Click**: Firestore Database (left menu)
4. **View collections**:
   - `participants` → `master` → See all participants
   - `winners` → See all winner documents

You can also edit/delete data directly in Firebase Console for testing!

