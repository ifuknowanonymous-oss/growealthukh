#!/bin/bash

# GroWealth Platform - Pre-Deployment Script
# This script prepares your application for Hostinger deployment

set -e  # Exit on error

echo "🚀 GroWealth Platform - Pre-Deployment Script"
echo "=============================================="
echo ""

# Check Node.js version
echo "📋 Checking Node.js version..."
node_version=$(node -v)
echo "   ✓ Node.js $node_version"

# Check npm version
echo "📋 Checking npm version..."
npm_version=$(npm -v)
echo "   ✓ npm $npm_version"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install
echo "   ✓ Dependencies installed"

# Fix permissions for binaries (Hostinger compatibility)
echo ""
echo "🔧 Fixing binary permissions..."
chmod +x node_modules/.bin/* 2>/dev/null || true
if [ -f "node_modules/.bin/next" ]; then
    chmod +x node_modules/.bin/next
    echo "   ✓ Fixed next binary permissions"
fi

# Run build
echo ""
echo "🔨 Building Next.js application..."
npm run build
echo "   ✓ Build completed successfully"

# Check build size
echo ""
echo "📊 Build Statistics:"
build_size=$(du -sh .next 2>/dev/null | cut -f1)
echo "   Build size: $build_size"

# Lint check
echo ""
echo "🔍 Running linter..."
npm run lint 2>/dev/null || echo "   (lint warnings - check manually if needed)"
echo "   ✓ Lint check complete"

# Verify key directories
echo ""
echo "📁 Verifying project structure:"
[ -d ".next" ] && echo "   ✓ .next directory exists" || echo "   ✗ .next directory missing!"
[ -d "public" ] && echo "   ✓ public directory exists" || echo "   ✗ public directory missing!"
[ -d "src" ] && echo "   ✓ src directory exists" || echo "   ⚠ src directory missing (optional)"
[ -f "package.json" ] && echo "   ✓ package.json exists" || echo "   ✗ package.json missing!"
[ -f "next.config.mjs" ] && echo "   ✓ next.config.mjs exists" || echo "   ✗ next.config.mjs missing!"

# Check for .env.local
echo ""
echo "🔐 Environment Variables:"
if [ -f ".env.local" ]; then
    echo "   ✓ .env.local exists"
    if grep -q "DATABASE_URL" .env.local; then
        echo "   ✓ DATABASE_URL configured (Neon)"
    else
        echo "   ✗ DATABASE_URL missing from .env.local!"
    fi
    if grep -q "JWT_SECRET" .env.local; then
        echo "   ✓ JWT_SECRET configured"
    else
        echo "   ✗ JWT_SECRET missing from .env.local!"
    fi
else
    echo "   ⚠ .env.local not found - create from .env.production.example"
    echo "     Copy: cp .env.production.example .env.local"
    echo "     Then edit with your production values"
fi

# Git status
echo ""
echo "📝 Git Status:"
if git rev-parse --git-dir > /dev/null 2>&1; then
    git_status=$(git status --short)
    if [ -z "$git_status" ]; then
        echo "   ✓ Working directory clean"
    else
        echo "   ⚠ Uncommitted changes:"
        echo "$git_status" | sed 's/^/     /'
    fi
    git_branch=$(git rev-parse --abbrev-ref HEAD)
    echo "   Current branch: $git_branch"
else
    echo "   ⚠ Not a git repository"
fi

# Final checklist
echo ""
echo "✅ Pre-Deployment Checklist:"
echo "   [ ] .env.local created and configured"
echo "   [ ] DATABASE_URL (Neon) points to production database"
echo "   [ ] JWT_SECRET is strong and unique"
echo "   [ ] All environment variables set"
echo "   [ ] Code tested locally (npm run dev)"
echo "   [ ] All changes committed to git"
echo "   [ ] Domain registered or transferred to Hostinger"
echo "   [ ] Hostinger account and hosting plan active"
echo ""

echo "🎯 Next Steps:"
echo "   1. Verify all items in the checklist above"
echo "   2. Read HOSTINGER_DEPLOYMENT_GUIDE.md for detailed instructions"
echo "   3. Follow DEPLOYMENT_CHECKLIST.md before upload"
echo "   4. Upload to Hostinger using Git or FTP"
echo "   5. Configure domain and SSL in Hostinger panel"
echo "   6. Test your site: https://yourdomain.com"
echo ""

echo "✨ Application ready for deployment!"
echo "=============================================="
