# Deployment Instructions

## GitHub Pages Deployment

1. **Create GitHub Repository**
   - Go to https://github.com/new
   - Name: `kids-playground-finder-sg`
   - Set as Public
   - Don't initialize with README

2. **Connect Local Repository**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/kids-playground-finder-sg.git
   git branch -M main
   git push -u origin main
   ```

3. **Enable GitHub Pages**
   - Go to repository Settings
   - Find "Pages" section
   - Source: Deploy from a branch
   - Branch: main
   - Save

4. **Access Your Site**
   Your site will be live at: `https://YOUR_USERNAME.github.io/kids-playground-finder-sg/`

## Important Configuration

Before deployment, update the Google Maps API key in `index.html`:
- Find: `YOUR_API_KEY`
- Replace with: Your actual Google Maps API key

## Custom Domain (Optional)

If you want to use a custom domain:
1. Add a `CNAME` file with your domain name
2. Configure DNS settings with your domain provider
3. Update GitHub Pages settings with custom domain

## Troubleshooting

- Ensure all files are committed and pushed
- Check that `index.html` is in the root directory
- Verify GitHub Pages is enabled in repository settings
- Clear browser cache if changes don't appear immediately
