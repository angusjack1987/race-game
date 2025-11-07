# Deployment Guide - Race Game

## Quick Deployment Options

### Option 1: GitHub Pages (Free & Easy) ⭐ RECOMMENDED

**Steps:**

1. **Create a GitHub account** (if you don't have one): https://github.com/

2. **Create a new repository**:
   - Go to https://github.com/new
   - Name it: `race-game` (or any name you like)
   - Make it **Public** (required for free GitHub Pages)
   - Don't initialize with README

3. **Upload your files**:
   ```bash
   cd /Users/angus.lindsay/Test
   
   # Initialize git (if not already done)
   git init
   
   # Add all files
   git add index.html settings.html css/ js/ images/ fonts/
   
   # Commit
   git commit -m "Race Game - Initial commit"
   
   # Connect to GitHub (replace YOUR_USERNAME with your GitHub username)
   git remote add origin https://github.com/YOUR_USERNAME/race-game.git
   git branch -M main
   git push -u origin main
   ```

4. **Enable GitHub Pages**:
   - Go to your repository on GitHub
   - Click **Settings** tab
   - Scroll down to **Pages** section
   - Under "Source", select **main** branch and **/ (root)**
   - Click **Save**
   - Wait 1-2 minutes, then visit: `https://YOUR_USERNAME.github.io/race-game/`

---

### Option 2: Netlify (Drag & Drop - Easiest!)

1. **Go to**: https://app.netlify.com/
2. **Sign up** (free, can use GitHub account)
3. **Click**: "Add new site" → "Deploy manually"
4. **Drag and drop** your entire project folder
5. **Done!** Your site is live at: `https://random-name.netlify.app`

**To update**: Just drag and drop again!

---

### Option 3: Vercel (Fast & Modern)

1. **Go to**: https://vercel.com/
2. **Sign up** (free, can use GitHub account)
3. **Click**: "Add New Project"
4. **Import** your GitHub repository (or upload files)
5. **Deploy** - takes ~30 seconds!

---

## ⚠️ IMPORTANT: Google Maps API Key Setup

Before deploying, you MUST update your API key restrictions:

1. **Go to**: https://console.cloud.google.com/
2. **Navigate to**: APIs & Services → Credentials
3. **Click** your API key
4. **Under "Application restrictions"**:
   - Select **"HTTP referrers (web sites)"**
   - Click **"Add an item"** and add:
     ```
     https://YOUR_USERNAME.github.io/*
     https://*.netlify.app/*
     https://*.vercel.app/*
     http://localhost:*
     ```
5. **Click "Save"**

**Note**: Replace `YOUR_USERNAME` with your actual GitHub username if using GitHub Pages.

---

## File Checklist

Make sure these files are included:
- ✅ `index.html`
- ✅ `settings.html`
- ✅ `css/styles.css`
- ✅ `js/app.js`
- ✅ `js/settings.js`
- ✅ `images/car.svg`
- ✅ `images/motorbike.svg`
- ✅ `images/bicycle.svg`
- ✅ `fonts/` (optional - can be empty)

---

## Quick Start Commands

**For GitHub Pages:**

```bash
cd /Users/angus.lindsay/Test

# Create .gitignore (exclude unnecessary files)
cat > .gitignore << EOF
node_modules/
.env
*.log
.DS_Store
EOF

# Initialize git
git init
git add .
git commit -m "Race Game deployment"

# Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/race-game.git
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in repository settings!

---

## Testing Locally First

Before deploying, test locally:

```bash
cd /Users/angus.lindsay/Test
python3 -m http.server 8000
```

Visit: http://localhost:8000

---

## Troubleshooting

**Maps not loading?**
- Check API key restrictions include your domain
- Verify APIs are enabled (Maps JavaScript API, Geocoding API, Directions API)
- Check browser console for errors

**404 errors?**
- Make sure all file paths are correct
- Check that `css/`, `js/`, and `images/` folders are included

**Settings page not working?**
- Ensure `settings.html` is in the root directory
- Check that paths are relative (not absolute)

---

## Recommended: GitHub Pages

**Why?**
- Free forever
- Easy to update (just push changes)
- Custom domain support
- Reliable hosting

Your site will be live at: `https://YOUR_USERNAME.github.io/race-game/`

