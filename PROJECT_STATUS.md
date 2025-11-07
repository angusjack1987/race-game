# Race Game - Complete Project

## ✅ Project Status: COMPLETE

All files have been created and are ready to use!

## 📁 File Structure

```
/Users/angus.lindsay/Test/
├── index.html              ✅ Main race page
├── settings.html           ✅ Settings page  
├── css/
│   └── styles.css          ✅ All styles
├── js/
│   ├── app.js              ✅ Race logic & Google Maps
│   └── settings.js         ✅ Participant management
├── fonts/
│   └── README.md           📝 Instructions for fonts
├── images/
│   └── README.md           📝 Instructions for icons
└── README_RACE_GAME.md     📝 Full documentation
```

## 🚀 Quick Start

1. **Add Google Maps API Key**
   - Open `index.html`
   - Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key (line 8)

2. **Enable Required APIs**
   - Maps JavaScript API
   - Geocoding API
   - Directions API

3. **Optional: Add Fonts & Icons**
   - Place font files in `fonts/` directory (see `fonts/README.md`)
   - Place vehicle icons in `images/` directory (see `images/README.md`)
   - The app works without these - uses defaults

4. **Open in Browser**
   - Simply open `index.html` in a web browser
   - Or host on GitHub Pages/Netlify (see main README)

## ✨ Features Implemented

### Core Features ✅
- ✅ Google Maps integration with real roads
- ✅ Random finish lines in Melbourne or Sydney
- ✅ Vehicles start ~2km from finish
- ✅ Race duration: 10-15 seconds
- ✅ Randomized vehicle speeds
- ✅ Winner detection and announcement
- ✅ Confetti animation on winner
- ✅ Modal popup with Continue button
- ✅ Restart button (removes winner, keeps others)

### Vehicle Display ✅
- ✅ 64x64px vehicle markers
- ✅ Bottom of marker touches road
- ✅ Names displayed above vehicles
- ✅ Bold white text with black background
- ✅ Random vehicle types (car, motorbike, bicycle)
- ✅ 30% larger than default markers

### UI Features ✅
- ✅ "Currently Racing" display
- ✅ "Last Week's Winner" display
- ✅ Participant dropdown with "ADD ALL"
- ✅ Settings page for managing participants
- ✅ Settings opens in same tab with Back button
- ✅ Participants persist between reloads
- ✅ Winner removed from next race (stays in master list)
- ✅ Manual removal only via settings

### Technical ✅
- ✅ Vanilla HTML/CSS/JavaScript (no frameworks)
- ✅ Organized folder structure
- ✅ Google Maps API key placeholder
- ✅ Works offline (except Google Maps)
- ✅ Firebase config ready (optional, disabled by default)
- ✅ Responsive design

## 🎮 How to Play

1. **Add Participants**
   - Use dropdown to select participants
   - Click "Add Participant" or select "ADD ALL"
   - Or go to Settings to add/remove participants

2. **Start Race**
   - Click "Start Race" button
   - Watch vehicles race along real roads
   - Winner is announced automatically

3. **Continue/Restart**
   - Click "Continue" in winner modal
   - Click "Restart Race" to start new race (winner removed)

## 🔧 Configuration

### Google Maps API Key
Edit `index.html` line 8:
```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY_HERE&libraries=geometry,places"></script>
```

### Firebase (Optional)
1. Go to Settings page
2. Check "Enable Firebase"
3. Enter your Firebase config
4. Add Firebase SDK scripts (see main README)

## 📝 Notes

- The app uses localStorage for persistence
- All participants are stored locally
- Winner is tracked and displayed
- Maps zoom to back streets (not highways)
- Routes follow real roads via Google Directions API

## 🐛 Troubleshooting

**Map not loading?**
- Check API key is correct
- Verify APIs are enabled in Google Cloud Console
- Check browser console for errors

**Routes not working?**
- Ensure Directions API is enabled
- Check internet connection (required for Google Maps)

**Vehicles not moving?**
- Check browser console for JavaScript errors
- Ensure all files are in correct locations

## 📦 Ready to Deploy

The project is ready to be:
- Hosted on GitHub Pages
- Deployed to Netlify
- Served from any web server

Just remember to:
1. Add your Google Maps API key
2. Set API key restrictions in Google Cloud Console
3. (Optional) Add fonts and icons

---

**Enjoy your race game! 🏁**


