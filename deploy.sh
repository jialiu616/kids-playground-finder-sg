#!/bin/bash

# Deployment script for Kids Playground Finder to GitHub Pages

echo "🚀 Starting deployment process..."

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: index.html not found. Please run this script from the project root directory."
    exit 1
fi

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "🔧 Initializing git repository..."
    git init
    git add .
    git commit -m "Initial commit: Kids Playground Finder for Singapore"
fi

# Create GitHub repository (manual step - user needs to do this)
echo "📋 Please follow these steps to create your GitHub repository:"

echo "
1. Go to https://github.com/new
2. Repository name: kids-playground-finder-sg
3. Set to Public
4. Don't initialize with README (we already have one)
5. Click 'Create repository'

After creating the repository, run these commands:
"

echo "git remote add origin https://github.com/YOUR_USERNAME/kids-playground-finder-sg.git"
echo "git branch -M main"
echo "git push -u origin main"

echo "
Then enable GitHub Pages:
1. Go to your repository Settings
2. Scroll to 'Pages' section
3. Source: Deploy from a branch
4. Branch: main
5. Save

Your site will be available at: https://YOUR_USERNAME.github.io/kids-playground-finder-sg/

Note: You'll need to add your Google Maps API key to index.html for full functionality.
"

# Create deployment instructions file
cat > DEPLOYMENT_INSTRUCTIONS.md << 'EOF'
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
EOF

echo "📄 Created DEPLOYMENT_INSTRUCTIONS.md with detailed steps"

# Test local server one more time
echo "🧪 Testing local server..."
python3 -m http.server 8000 &

echo "
✅ Deployment preparation complete!
📁 Files ready for GitHub deployment
📄 Check DEPLOYMENT_INSTRUCTIONS.md for detailed steps
🌐 Local test server running on http://localhost:8000

Next steps:
1. Create GitHub repository as described above
2. Push code to GitHub
3. Enable GitHub Pages in repository settings
4. Add your Google Maps API key to index.html
"