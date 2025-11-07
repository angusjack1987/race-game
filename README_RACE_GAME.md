# Race Game - Melbourne & Sydney

A web-based race game where vehicles compete along real roads in Melbourne or Sydney using Google Maps.

## Setup Instructions

### 1. Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Maps JavaScript API
   - Geocoding API
   - Directions API
4. Create credentials (API Key)
5. Restrict the API key to your domain (e.g., `yourdomain.com/*`)
6. Open `index.html` and replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key

### 2. Font Files (Optional)

The app uses UberMove fonts. You can:
- Download UberMove fonts from Uber's website or use similar fonts
- Place the font files in the `fonts/` directory:
  - `UberMove-Regular.woff`
  - `UberMove-Bold.woff`
  - `UberMove-Light.woff`
- Or modify `css/styles.css` to use system fonts

### 3. Vehicle Icons (Optional)

Place vehicle icons in the `images/` directory:
- `uber_car_logo.png` (64x64px recommended)
- `uber_motorbike_logo.png` (64x64px recommended)
- `uber_bicycle_logo.png` (64x64px recommended)

If icons are missing, the app will use default Google Maps markers.

### 4. Firebase Setup (Optional)

Firebase integration is disabled by default. To enable:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Get your Firebase config from Project Settings
5. Go to Settings page and enable Firebase
6. Enter your Firebase configuration
7. Add Firebase SDK scripts to `index.html` and `settings.html`:

```html
<!-- Add before closing </body> tag -->
<script src="https://www.gstatic.com/firebasejs/9.x.x/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/9.x.x/firebase-firestore.js"></script>
```

### 5. Deployment

#### GitHub Pages
1. Push your code to a GitHub repository
2. Go to Settings > Pages
3. Select source branch (usually `main`)
4. Your site will be available at `https://username.github.io/repository-name`

#### Netlify
1. Drag and drop the project folder to Netlify
2. Or connect your GitHub repository
3. Netlify will automatically deploy

**Important:** Update your Google Maps API key restrictions to allow your deployment domain.

## File Structure

```
my-race-app/
├── index.html          # Main race page
├── settings.html       # Settings page
├── css/
│   └── styles.css      # All styles
├── js/
│   ├── app.js          # Main race logic
│   └── settings.js     # Settings management
├── fonts/              # Font files (optional)
└── images/             # Vehicle icons (optional)
```

## Features

- ✅ Real-time race along actual roads
- ✅ Random finish lines in Melbourne or Sydney
- ✅ Vehicle customization (car, motorbike, bicycle)
- ✅ Participant management
- ✅ Winner announcements with confetti
- ✅ Persistent storage (localStorage)
- ✅ Optional Firebase sync
- ✅ Responsive design

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Troubleshooting

### Map not loading
- Check that your Google Maps API key is correct
- Verify API restrictions allow your domain
- Ensure Maps JavaScript API is enabled

### Routes not calculating
- Check that Directions API is enabled
- Verify Geocoding API is enabled
- Check browser console for errors

### Vehicles not moving
- Check browser console for JavaScript errors
- Ensure all JavaScript files are loaded correctly
- Verify Google Maps API is initialized

## License

Free to use and modify.


