#!/bin/bash

# Test script for the Docker image
set -e

IMAGE_NAME="manxiangsu-tauri-arm64:latest"

echo "Testing Docker image: $IMAGE_NAME"

# Check if image exists
echo "1. Checking if image exists..."
if ! docker image inspect "$IMAGE_NAME" >/dev/null 2>&1; then
    echo "❌ Image not found. Please build it first."
    exit 1
fi
echo "✅ Image exists"

# Test basic run
echo "2. Testing basic run..."
if ! docker run --rm "$IMAGE_NAME" echo "Hello from Docker"; then
    echo "❌ Basic run failed"
    exit 1
fi
echo "✅ Basic run successful"

# Test Node.js
echo "3. Testing Node.js..."
if ! docker run --rm "$IMAGE_NAME" node --version; then
    echo "❌ Node.js test failed"
    exit 1
fi
echo "✅ Node.js works"

# Test npm
echo "4. Testing npm..."
if ! docker run --rm "$IMAGE_NAME" npm --version; then
    echo "❌ npm test failed"
    exit 1
fi
echo "✅ npm works"

# Test Rust
echo "5. Testing Rust..."
if ! docker run --rm "$IMAGE_NAME" rustc --version; then
    echo "❌ Rust test failed"
    exit 1
fi
echo "✅ Rust works"

# Test Cargo
echo "6. Testing Cargo..."
if ! docker run --rm "$IMAGE_NAME" cargo --version; then
    echo "❌ Cargo test failed"
    exit 1
fi
echo "✅ Cargo works"

echo "🎉 All tests passed! Docker image is working correctly." 