# ManXiangSu Preact Project Makefile

.PHONY: help install convert dev build build-x86 build-arm64 build-all clean setup tauri-setup tauri-dev tauri-build tauri-build-arm64 tauri-build-optimized tauri-build-x86 tauri-build-appimage tauri-build-all-architectures

# Default target
help:
	@echo "ManXiangSu Preact Project Commands:"
	@echo ""
	@echo "  setup              - Complete setup (install + convert + test build)"
	@echo "  install            - Install dependencies"
	@echo "  convert            - Convert React to Preact (uses bye-react)"
	@echo "  dev                - Start development server"
	@echo "  build              - Build for current architecture"
	@echo "  build-x86          - Build for x86 architecture"
	@echo "  build-arm64        - Build for ARM64 architecture"
	@echo "  build-all          - Build for all architectures"
	@echo "  clean              - Clean build directories"
	@echo "  tauri-setup        - Show Tauri setup information"
	@echo "  tauri-dev          - Start Tauri development mode"
	@echo "  tauri-build        - Build Tauri for current platform"
	@echo "  tauri-build-arm64  - Build Tauri for ARM64"
	@echo "  tauri-build-optimized tauri-build-x86 tauri-build-appimage tauri-build-all-architectures - Build optimized Tauri for ARM64 (512MB target)"
	@echo "  help               - Show this help message"

# Complete setup workflow
setup:
	@echo "🚀 Running complete setup workflow..."
	@node scripts/setup-workflow.js

# Install dependencies
install:
	@echo "📦 Installing dependencies..."
	@npm install

# Convert React to Preact (uses bye-react)
convert:
	@echo "🔄 Converting React to Preact (using bye-react)..."
	@node scripts/convert-react-to-preact.js

# Start development server
dev:
	@echo "🚀 Starting development server..."
	@npm run dev

# Build for current architecture
build:
	@echo "🏗️  Building for current architecture..."
	@npm run build

# Build for x86
build-x86:
	@echo "🏗️  Building for x86 architecture..."
	@npm run build:x86

# Build for ARM64
build-arm64:
	@echo "🏗️  Building for ARM64 architecture..."
	@npm run build:arm64

# Build for all architectures
build-all:
	@echo "🏗️  Building for all architectures..."
	@npm run build:all

# Clean build directories
clean:
	@echo "🧹 Cleaning build directories..."
	@npm run clean
	@rm -rf dist-x86 dist-arm64 deployment build-report.json tauri-deployment

# Advanced build with reporting
build-advanced:
	@echo "🏗️  Running advanced build with reporting..."
	@node scripts/build-architectures.js

# Build specific architecture with advanced script
build-advanced-x86:
	@echo "🏗️  Building x86 with advanced script..."
	@node scripts/build-architectures.js x86

build-advanced-arm64:
	@echo "🏗️  Building ARM64 with advanced script..."
	@node scripts/build-architectures.js arm64

# Tauri commands
tauri-setup:
	@echo "🔧 Showing Tauri setup information..."
	@npm run tauri:setup

tauri-dev:
	@echo "🚀 Starting Tauri development mode..."
	@npm run tauri:dev

tauri-build:
	@echo "🏗️  Building Tauri for current platform..."
	@npm run tauri:build

tauri-build-arm64:
	@echo "🏗️  Building Tauri for ARM64..."
	@npm run tauri:build:arm64

tauri-build-optimized tauri-build-x86 tauri-build-appimage tauri-build-all-architectures:
	@echo "🏗️  Building optimized Tauri for ARM64 (512MB target)..."
	@npm run tauri:build:optimized 
tauri-build-x86:
@echo "🏗️  Building Tauri for x86 (with AppImage)..."
@npm run tauri:build:x86

tauri-build-appimage:
@echo "📦 Building AppImage for x86..."
@npm run tauri:build:appimage

tauri-build-all-architectures:
@echo "🌐 Building for all architectures (ARM64 + x86)..."
@npm run tauri:build:all-architectures
