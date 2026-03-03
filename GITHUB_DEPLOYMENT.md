# GitHub Pages Deployment Guide

## Quick Deployment Steps

1. **Create GitHub Repository**
   ```bash
   # Go to https://github.com/new
   # Repository name: kids-playground-finder-sg
   # Set as Public
   # Don't initialize with README
   ```

2. **Connect and Push**
   ```bash
   cd kids-playground-finder
   git remote add origin https://github.com/YOUR_USERNAME/kids-playground-finder-sg.git
   git branch -M main
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Repository Settings → Pages
   - Source: Deploy from branch
   - Branch: main
   - Save

4. **Your site will be live at:**
   `https://YOUR_USERNAME.github.io/kids-playground-finder-sg/`

## Configuration Required

**Important**: Add your Google Maps API key to `index.html`:
```html
<!-- Change this line in index.html -->
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places"></script>

<!-- To your actual API key -->
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places"></script>
```

## Features Included

✅ 15+ playgrounds covering all Singapore regions
✅ Advanced filtering by location, facilities, age groups
✅ Interactive Google Maps integration
✅ Mobile-responsive design
✅ Favorites system with local storage
✅ Performance optimized with caching
✅ Both free and paid playground options
✅ Indoor and outdoor facilities

## Custom Domain (Optional)

To use a custom domain:
1. Create `CNAME` file with your domain
2. Configure DNS with your domain provider
3. Update GitHub Pages settings

## Troubleshooting

- Ensure `index.html` is in repository root
- Check GitHub Pages is enabled
- Verify all files are committed
- Clear browser cache if needed