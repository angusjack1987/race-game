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

### Option 2b: Netlify (Automatic Git Deployment - Recommended!)

**Set up once, then updates are automatic!**

#### Step 1: Initialize Git Repository (Already Done!)

Your repository has been initialized. Next steps:

#### Step 2: Create GitHub Repository

1. **Go to**: https://github.com/new
2. **Repository name**: `race-game` (or any name you prefer)
3. **Visibility**: Choose Public or Private
4. **DO NOT** initialize with README, .gitignore, or license
5. **Click**: "Create repository"

#### Step 3: Connect Local Repository to GitHub

After creating the GitHub repo, GitHub will show you commands. Run these in your terminal:

```bash
cd /Users/angus.lindsay/Test

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/race-game.git

# Push to GitHub
git push -u origin main
```

**Note**: If you haven't set up Git credentials, you may need to:
- Use a Personal Access Token instead of password
- Or set up SSH keys

#### Step 4: Connect Netlify to GitHub

1. **Go to**: https://app.netlify.com/
2. **Click**: "Add new site" → "Import an existing project"
3. **Choose**: "Deploy with GitHub"
4. **Authorize Netlify** to access your GitHub account (if prompted)
5. **Select repository**: Choose `race-game` (or your repo name)
6. **Configure build settings**:
   - **Build command**: Leave empty (no build needed for static site)
   - **Publish directory**: `/` (root directory)
7. **Click**: "Deploy site"

#### Step 5: Verify Deployment

- Netlify will automatically deploy your site
- You'll see a deployment log showing progress
- When complete, your site will be live at: `https://random-name.netlify.app`
- You can change the site name in Netlify settings

#### Step 6: Automatic Updates

Now, whenever you make changes:

```bash
# Make your changes to files
# Then commit and push:
git add .
git commit -m "Your commit message"
git push
```

**Netlify will automatically detect the push and redeploy your site!**

**Benefits of Git Deployment:**
- ✅ Automatic deployments on every push
- ✅ Deployment history and rollback options
- ✅ Preview deployments for pull requests
- ✅ No manual drag-and-drop needed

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

**For Netlify Git Deployment:**

```bash
cd /Users/angus.lindsay/Test

# Git is already initialized! Just connect to GitHub:

# Add GitHub remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/race-game.git

# Push to GitHub
git push -u origin main
```

Then connect Netlify to your GitHub repository (see Option 2b above).

**For GitHub Pages:**

```bash
cd /Users/angus.lindsay/Test

# Git is already initialized! Just connect to GitHub:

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

**Git push errors?**
- Make sure you've created the GitHub repository first
- Verify your GitHub username is correct in the remote URL
- If using HTTPS, you may need a Personal Access Token instead of password
- Check: `git remote -v` to verify remote is set correctly

**Netlify deployment fails?**
- Check build logs in Netlify dashboard
- Verify publish directory is set to `/` (root)
- Make sure build command is empty (no build needed)
- Check that all files are committed and pushed to GitHub

---

## Recommended: GitHub Pages

**Why?**
- Free forever
- Easy to update (just push changes)
- Custom domain support
- Reliable hosting

Your site will be live at: `https://YOUR_USERNAME.github.io/race-game/`

