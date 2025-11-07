# Netlify Git Deployment Setup Guide

## Quick Setup Steps

Your Git repository has been initialized! Follow these steps to set up automatic deployments.

---

## Step 1: Create GitHub Repository

1. **Go to**: https://github.com/new
2. **Repository name**: `race-game` (or any name you prefer)
3. **Description**: (optional) "Race Game - Melbourne & Sydney"
4. **Visibility**: 
   - **Public** (free, anyone can see code)
   - **Private** (free, only you can see code)
5. **Important**: 
   - ❌ DO NOT check "Add a README file"
   - ❌ DO NOT check "Add .gitignore"
   - ❌ DO NOT check "Choose a license"
6. **Click**: "Create repository"

---

## Step 2: Connect Local Repository to GitHub

After creating the repository, GitHub will show you setup instructions. Run these commands:

```bash
cd /Users/angus.lindsay/Test

# Add GitHub remote (replace YOUR_USERNAME with your actual GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/race-game.git

# Push your code to GitHub
git push -u origin main
```

**If you get authentication errors:**

### Option A: Use Personal Access Token (Recommended)

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Name it: "Netlify Deployment"
4. Select scopes: `repo` (full control of private repositories)
5. Click "Generate token"
6. Copy the token (you won't see it again!)
7. When Git asks for password, paste the token instead

### Option B: Use SSH (Alternative)

1. Generate SSH key: `ssh-keygen -t ed25519 -C "your_email@example.com"`
2. Add to GitHub: https://github.com/settings/keys
3. Use SSH URL: `git@github.com:YOUR_USERNAME/race-game.git`

---

## Step 3: Connect Netlify to GitHub

1. **Go to**: https://app.netlify.com/
2. **Sign in** (use GitHub account if possible)
3. **Click**: "Add new site" → "Import an existing project"
4. **Choose**: "Deploy with GitHub"
5. **Authorize Netlify**:
   - Click "Authorize Netlify"
   - Grant access to your GitHub account
   - You may need to authorize your organization if applicable
6. **Select repository**: 
   - Search for `race-game` (or your repo name)
   - Click on it
7. **Configure build settings**:
   - **Branch to deploy**: `main` (should be default)
   - **Build command**: Leave **empty** (no build needed)
   - **Publish directory**: `/` (root directory)
8. **Click**: "Deploy site"

---

## Step 4: Wait for Deployment

- Netlify will show a deployment log
- First deployment takes 1-2 minutes
- You'll see: "Site is live" when complete
- Your site URL: `https://random-name.netlify.app`

---

## Step 5: Customize Site Name (Optional)

1. Go to: Site settings → General → Site details
2. Click "Change site name"
3. Enter your preferred name (e.g., `race-game`)
4. Your new URL: `https://race-game.netlify.app`

---

## Step 6: Update Your Site

Now whenever you make changes:

```bash
# Make your changes to files
# Then commit and push:
cd /Users/angus.lindsay/Test
git add .
git commit -m "Description of your changes"
git push
```

**Netlify will automatically:**
- ✅ Detect the push
- ✅ Start a new deployment
- ✅ Update your live site
- ✅ Show deployment status in dashboard

---

## Verify Everything Works

### Test 1: Check Git Remote
```bash
cd /Users/angus.lindsay/Test
git remote -v
```
Should show your GitHub repository URL.

### Test 2: Check Git Status
```bash
git status
```
Should show "On branch main" and "nothing to commit" if everything is pushed.

### Test 3: Make a Test Change
1. Edit a file (e.g., add a comment to `index.html`)
2. Commit and push:
   ```bash
   git add .
   git commit -m "Test deployment"
   git push
   ```
3. Check Netlify dashboard - should show new deployment
4. Visit your site - changes should appear in 1-2 minutes

---

## Troubleshooting

### "Repository not found" error
- Check GitHub repository name is correct
- Verify you have access to the repository
- Make sure repository exists on GitHub

### "Authentication failed" error
- Use Personal Access Token instead of password
- Or set up SSH keys
- Check GitHub credentials are correct

### Netlify can't find repository
- Make sure you authorized Netlify to access GitHub
- Check repository visibility (public/private)
- Verify repository name matches exactly

### Deployment fails
- Check Netlify build logs
- Verify publish directory is `/`
- Make sure build command is empty
- Check that all files are committed to Git

### Changes not appearing
- Wait 1-2 minutes for deployment to complete
- Check Netlify deployment logs for errors
- Verify you pushed to `main` branch
- Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)

---

## Benefits of Git Deployment

✅ **Automatic**: Every push triggers a new deployment  
✅ **History**: See all deployments in Netlify dashboard  
✅ **Rollback**: Revert to any previous deployment with one click  
✅ **Preview**: Test changes before going live  
✅ **Team**: Multiple people can deploy by pushing to GitHub  
✅ **No Manual Steps**: No more drag-and-drop!

---

## Next Steps

1. ✅ Git repository initialized
2. ⏳ Create GitHub repository (Step 1)
3. ⏳ Connect to GitHub (Step 2)
4. ⏳ Connect Netlify (Step 3)
5. ⏳ Test deployment (Step 6)

Once complete, you'll have automatic deployments set up!

