# 🚀 MANUAL GITHUB DEPLOYMENT INSTRUCTIONS

## Step 1: Create GitHub Repository

1. Go to https://github.com/new
2. Fill in the form:
   - **Repository name**: `kids-playground-finder-sg`
   - **Description**: "Singapore Kids Playground Finder - Find perfect playgrounds for children"
   - **Public**: ✓ (selected)
   - **Initialize this repository with a README**: ❌ (unchecked - we already have one)
3. Click **"Create repository"**

## Step 2: Connect Local Repository to GitHub

Run these commands in your terminal:

```bash
cd /Users/SG-370854/Qoder/kids-playground-finder

# Add the remote origin (replace YOUR_USERNAME with your actual GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/kids-playground-finder-sg.git

# Verify the remote was added
git remote -v

# Push the code to GitHub
git push -u origin main
```

## Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (gear icon)
3. Scroll down to **Pages** section
4. Under **Source**, select:
   - **Deploy from a branch** ✓
   - Branch: **main**
   - Folder: **/ (root)**
5. Click **Save**

## Step 4: Wait for Deployment

GitHub will automatically deploy your site. This usually takes 1-2 minutes.

## Step 5: Access Your Live Site

Your site will be available at:
```
https://YOUR_USERNAME.github.io/kids-playground-finder-sg/
```

## 🔧 Important Configuration

Before your site works fully, you need to add your Google Maps API key:

1. Open `index.html` in your code editor
2. Find this line:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places"></script>
   ```
3. Replace `YOUR_API_KEY` with your actual Google Maps API key
4. Commit and push the change:
   ```bash
   git add index.html
   git commit -m "Add Google Maps API key"
   git push
   ```

## 🆘 Troubleshooting

**If you get authentication errors:**
```bash
# Configure Git credentials
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Or use GitHub token for authentication
git remote set-url origin https://YOUR_TOKEN@github.com/YOUR_USERNAME/kids-playground-finder-sg.git
```

**If the site doesn't appear:**
1. Check that `index.html` is in the root directory
2. Verify GitHub Pages is enabled in Settings
3. Check the deployment status in Settings → Pages
4. Clear your browser cache

**Need a Google Maps API key?**
1. Go to https://console.cloud.google.com/
2. Create a new project or select existing one
3. Enable "Maps JavaScript API" and "Places API"
4. Create credentials → API Key
5. Copy the key and use it in step 4 above

## ✅ Success Checklist

- [ ] Repository created on GitHub
- [ ] Code pushed to GitHub
- [ ] GitHub Pages enabled
- [ ] Google Maps API key added
- [ ] Site accessible at yourusername.github.io/kids-playground-finder-sg
- [ ] All features working (search, filters, maps)

Your kids playground finder is now ready to help Singapore families find the perfect play spaces!