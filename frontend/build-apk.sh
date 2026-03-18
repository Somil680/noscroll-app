#!/bin/bash

# NoScroll APK Build Script
# This script builds the Android APK for NoScroll app

set -e

echo "🚀 NoScroll APK Builder"
echo "======================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Change to frontend directory
cd /app/frontend

echo "📋 Step 1: Checking Android project..."
if [ ! -d "android" ]; then
    echo -e "${YELLOW}Android project not found. Running expo prebuild...${NC}"
    npx expo prebuild --platform android --clean
else
    echo -e "${GREEN}✓ Android project exists${NC}"
fi

echo ""
echo "📦 Step 2: Installing dependencies..."
yarn install

echo ""
echo "🔧 Step 3: Building APK..."
echo -e "${YELLOW}Choose build type:${NC}"
echo "1) Debug APK (faster, for testing)"
echo "2) Release APK (optimized, for distribution)"
read -p "Enter choice [1-2]: " choice

cd android

case $choice in
    1)
        echo -e "${YELLOW}Building DEBUG APK...${NC}"
        ./gradlew assembleDebug
        
        APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
        if [ -f "$APK_PATH" ]; then
            echo ""
            echo -e "${GREEN}✅ SUCCESS!${NC}"
            echo ""
            echo "📱 APK Location:"
            echo "   $PWD/$APK_PATH"
            echo ""
            echo "📊 APK Size: $(du -h $APK_PATH | cut -f1)"
            echo ""
            echo "🔧 To install on device:"
            echo "   adb install $APK_PATH"
        else
            echo -e "${RED}❌ Build failed - APK not found${NC}"
            exit 1
        fi
        ;;
    2)
        echo -e "${YELLOW}Building RELEASE APK...${NC}"
        ./gradlew assembleRelease
        
        APK_PATH="app/build/outputs/apk/release/app-release-unsigned.apk"
        if [ -f "$APK_PATH" ]; then
            echo ""
            echo -e "${GREEN}✅ SUCCESS!${NC}"
            echo ""
            echo "📱 APK Location:"
            echo "   $PWD/$APK_PATH"
            echo ""
            echo "📊 APK Size: $(du -h $APK_PATH | cut -f1)"
            echo ""
            echo -e "${YELLOW}⚠️  Note: This is an UNSIGNED APK${NC}"
            echo "   For production, you need to sign it with a release key"
            echo ""
            echo "🔧 To install on device:"
            echo "   adb install $APK_PATH"
        else
            echo -e "${RED}❌ Build failed - APK not found${NC}"
            exit 1
        fi
        ;;
    *)
        echo -e "${RED}Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo "🎉 Build complete!"
echo ""
echo "Next steps:"
echo "1. Transfer APK to your Android device"
echo "2. Enable 'Install from Unknown Sources'"
echo "3. Install the APK"
echo "4. Enable Accessibility Service in Settings"
echo "5. Start testing!"
echo ""
echo "📖 Full guide: /app/PHASE2_BUILD_GUIDE.md"
