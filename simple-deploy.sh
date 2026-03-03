#!/bin/bash

# Simple GitHub deployment script
# Usage: ./simple-deploy.sh YOUR_GITHUB_USERNAME

if [ $# -eq 0 ]; then
    echo "Usage: $0 YOUR_GITHUB_USERNAME"
    echo "Example: $0 johnsmith"
    exit 1
fi

USERNAME=$1
REPO_NAME="kids-playground-finder-sg"

echo "🚀 Deploying to GitHub as $USERNAME..."

# Add remote origin
echo "🔗 Setting up remote repository..."
git remote add origin https://github.com/$USERNAME/$REPO_NAME.git 2>/dev/null || true

# Push to GitHub
echo "📤 Pushing code to GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ Success! Your repository is now on GitHub."
    echo ""
    echo "🌐 Next steps:"
    echo "1. Visit: https://github.com/$USERNAME/$REPO_NAME"
    echo "2. Go to Settings → Pages"
    echo "3. Set Source to 'Deploy from a branch' → 'main'"
    echo "4. Your site will be live at:"
    echo "   https://$USERNAME.github.io/$REPO_NAME/"
    echo ""
    echo "⚠️  Don't forget to add your Google Maps API key to index.html!"
else
    echo "❌ Deployment failed. Please check:"
    echo "1. Is your GitHub username correct?"
    echo "2. Do you have internet connection?"
    echo "3. Are you logged into GitHub?"
fi