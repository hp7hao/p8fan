#!/bin/bash

# Build script for ARM64 Tauri Docker image
# This script builds the Docker image and runs Tauri builds for ARM64

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="manxiangsu-tauri-arm64"
IMAGE_TAG="latest"
CONTAINER_NAME="manxiangsu-tauri-arm64-build"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Logging function
log() {
    local level=$1
    shift
    local message="$*"
    local timestamp=$(date '+%H:%M:%S')
    
    case $level in
        "info")
            echo -e "${BLUE}[${timestamp}] ℹ️  ${message}${NC}"
            ;;
        "success")
            echo -e "${GREEN}[${timestamp}] ✅ ${message}${NC}"
            ;;
        "warning")
            echo -e "${YELLOW}[${timestamp}] ⚠️  ${message}${NC}"
            ;;
        "error")
            echo -e "${RED}[${timestamp}] ❌ ${message}${NC}"
            ;;
    esac
}

# Check if Docker is available
check_docker() {
    log "info" "Checking Docker availability..."
    if ! command -v docker &> /dev/null; then
        log "error" "Docker is not installed or not in PATH"
        exit 1
    fi
    
    if ! docker info &> /dev/null; then
        log "error" "Docker daemon is not running"
        exit 1
    fi
    
    log "success" "Docker is available and running"
}

# Build the Docker image
build_image() {
    log "info" "Building ARM64 Docker image..."
    
    cd "$PROJECT_ROOT"
    
    # Build the image
    docker build \
        --platform linux/arm64 \
        -f Dockerfile.arm64 \
        -t "${IMAGE_NAME}:${IMAGE_TAG}" \
        .
    
    log "success" "Docker image built successfully: ${IMAGE_NAME}:${IMAGE_TAG}"
}

# Run the container for building
run_build() {
    local build_type=${1:-"release"}
    
    log "info" "Running ARM64 Tauri build (${build_type})..."
    
    # Stop and remove existing container if it exists
    docker stop "$CONTAINER_NAME" 2>/dev/null || true
    docker rm "$CONTAINER_NAME" 2>/dev/null || true
    
    # Create deployment directory if it doesn't exist
    mkdir -p "$PROJECT_ROOT/deployment/tauri/arm64"
    
    # Run the container
    docker run \
        --platform linux/arm64 \
        --name "$CONTAINER_NAME" \
        --rm \
        -v "$PROJECT_ROOT:/home/nonroot/app" \
        -v "$PROJECT_ROOT/deployment/tauri/arm64:/home/nonroot/app/deployment/tauri/arm64" \
        -e "TARGET_ARCH=arm64" \
        -e "NO_STRIP=true" \
        -e "CARGO_HTTP_MULTIPLEXING=false" \
        "${IMAGE_NAME}:${IMAGE_TAG}" \
        bash -c "
            cd /home/nonroot/app
            echo 'Installing dependencies...'
            bun install
            echo 'Building web application...'
            bun run build:arm64
            echo 'Building Tauri application...'
            bun tauri build
            echo 'Copying artifacts...'
            mkdir -p deployment/tauri/arm64
            cp -r src-tauri/target/aarch64-unknown-linux-gnu/release/bundle/* deployment/tauri/arm64/ 2>/dev/null || true
            echo 'Build completed successfully!'
        "
    
    log "success" "ARM64 Tauri build completed"
}

# Clean up Docker resources
cleanup() {
    log "info" "Cleaning up Docker resources..."
    
    # Remove the container if it exists
    docker stop "$CONTAINER_NAME" 2>/dev/null || true
    docker rm "$CONTAINER_NAME" 2>/dev/null || true
    
    # Remove the image
    docker rmi "${IMAGE_NAME}:${IMAGE_TAG}" 2>/dev/null || true
    
    log "success" "Cleanup completed"
}

# Show usage information
show_usage() {
    echo "Usage: $0 [COMMAND] [OPTIONS]"
    echo ""
    echo "Commands:"
    echo "  build-image    Build the ARM64 Docker image"
    echo "  build          Build the Tauri application (builds image if needed)"
    echo "  run            Run the container interactively"
    echo "  cleanup        Clean up Docker resources"
    echo "  help           Show this help message"
    echo ""
    echo "Options:"
    echo "  --debug        Build in debug mode"
    echo "  --release      Build in release mode (default)"
    echo ""
    echo "Examples:"
    echo "  $0 build-image"
    echo "  $0 build"
    echo "  $0 run"
    echo "  $0 cleanup"
}

# Main script logic
main() {
    local command=${1:-"help"}
    local build_type="release"
    
    # Parse options
    while [[ $# -gt 0 ]]; do
        case $1 in
            --debug)
                build_type="debug"
                shift
                ;;
            --release)
                build_type="release"
                shift
                ;;
            *)
                command="$1"
                shift
                ;;
        esac
    done
    
    case $command in
        "build-image")
            check_docker
            build_image
            ;;
        "build")
            check_docker
            # Check if image exists, build if not
            if ! docker image inspect "${IMAGE_NAME}:${IMAGE_TAG}" &> /dev/null; then
                log "warning" "Docker image not found, building it first..."
                build_image
            fi
            run_build "$build_type"
            ;;
        "run")
            check_docker
            # Check if image exists, build if not
            if ! docker image inspect "${IMAGE_NAME}:${IMAGE_TAG}" &> /dev/null; then
                log "warning" "Docker image not found, building it first..."
                build_image
            fi
            log "info" "Starting interactive container..."
            docker run \
                --platform linux/arm64 \
                --rm \
                -it \
                -v "$PROJECT_ROOT:/home/nonroot/app" \
                -v "$PROJECT_ROOT/deployment/tauri/arm64:/home/nonroot/app/deployment/tauri/arm64" \
                -e "TARGET_ARCH=arm64" \
                -e "NO_STRIP=true" \
                -e "CARGO_HTTP_MULTIPLEXING=false" \
                "${IMAGE_NAME}:${IMAGE_TAG}" \
                /bin/bash
            ;;
        "cleanup")
            cleanup
            ;;
        "help"|*)
            show_usage
            ;;
    esac
}

# Run main function with all arguments
main "$@" 