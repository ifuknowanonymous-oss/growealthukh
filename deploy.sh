#!/bin/bash
# Hostinger Deployment Script
# Run this on the server after extracting ZIP and installing npm packages

echo "=========================================="
echo "GroWealth - Hostinger Deployment Script"
echo "=========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js v18+ from Hostinger control panel or use:"
    echo "curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash"
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo "✓ npm version: $(npm --version)"

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "❌ .env.local file not found!"
    echo "Please create .env.local with the following variables:"
    echo ""
    echo "DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
    echo "JWT_SECRET=YOUR_SECRET_KEY_HERE"
    echo "NEXT_PUBLIC_APP_URL=https://your-domain.com"
    echo ""
    exit 1
fi

echo "✓ .env.local file found"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Fix permissions for binaries (Hostinger compatibility)
echo ""
echo "Fixing binary permissions..."
chmod +x node_modules/.bin/* 2>/dev/null || true
if [ -f "node_modules/.bin/next" ]; then
    chmod +x node_modules/.bin/next
    echo "✓ Fixed next binary permissions"
fi

# Build project
echo ""
echo "Building application..."
npm run build
if [ $? -eq 0 ]; then
    echo "✓ Build successful"
else
    echo "❌ Build failed"
    exit 1
fi

# Install PM2 globally (if not already installed)
echo ""
echo "Checking PM2..."
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    npm install -g pm2
fi

# Start with PM2
echo ""
echo "Starting application with PM2..."
pm2 delete growealth 2>/dev/null || true
pm2 start "npm start" --name "growealth"

if [ $? -eq 0 ]; then
    echo "✓ Application started successfully"
    
    # Save PM2 config
    pm2 save
    pm2 startup
    
    echo ""
    echo "=========================================="
    echo "✅ DEPLOYMENT COMPLETE!"
    echo "=========================================="
    echo ""
    echo "Your application is running at:"
    echo "→ https://your-domain.com"
    echo ""
    echo "Useful commands:"
    echo "  pm2 logs growealth       # View logs"
    echo "  pm2 monit growealth      # Monitor CPU/Memory"
    echo "  pm2 restart growealth    # Restart app"
    echo "  pm2 stop growealth       # Stop app"
    echo ""
else
    echo "❌ Failed to start application"
    exit 1
fi
