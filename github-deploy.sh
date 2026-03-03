#!/bin/bash

echo "🚀 GitHub Deployment Assistant"
echo "=============================="

# Check if we're logged into GitHub
echo "Checking GitHub authentication..."
if ! gh auth status 2>/dev/null; then
    echo "❌ Not logged into GitHub CLI"
    echo "Please log in first:"
    echo "gh auth login"
    echo ""
    echo "Or manually create the repository and run:"
    echo "git remote add origin https://github.com/YOUR_USERNAME/kids-playground-finder-sg.git"
    echo "git push -u origin main"
    exit 1
fi

echo "✅ GitHub authenticated"

# Create repository
echo "Creating GitHub repository..."
gh repo create kids-playground-finder-sg --public --source=. --remote=origin --push

if [ $? -eq 0 ]; then
    echo "✅ Repository created and code pushed!"
    echo ""
    echo "🌐 Your site will be available at:"
    echo "https://$(gh api user | jq -r '.login').github.io/kids-playground-finder-sg/"
    echo ""
    echo "🔧 Next steps:"
    echo "1. Go to your repository Settings"
    echo "2. Navigate to Pages section"
    echo "3. Set Source to 'Deploy from a branch'"
    echo "4. Select 'main' branch"
    echo "5. Click Save"
    echo ""
    echo "⚠️  Remember to add your Google Maps API key to index.html"
else
    echo "❌ Failed to create repository"
    echo "Please create it manually at https://github.com/new"
fi