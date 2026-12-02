#!/usr/bin/env bash

set -e

# Default to cleaning everything if no argument provided
TARGET="${1:-all}"

case "$TARGET" in
  dist)
    echo "Cleaning dist directories..."
    find . -type d -name "dist" -not -path "*/node_modules/*" -exec rm -rf {} + 2>/dev/null || true
    echo "  done"
    ;;

  node_modules)
    echo "Cleaning node_modules..."
    find . -type d -name "node_modules" -exec rm -rf {} + 2>/dev/null || true
    echo "  done"
    echo ""
    echo "To reinstall dependencies, run:"
    echo "  pnpm install"
    ;;

  cache)
    echo "Cleaning Nx cache..."
    rm -rf .nx/cache tmp 2>/dev/null || true
    echo "  done"
    ;;

  all)
    echo "Cleaning monorepo..."
    echo ""

    echo "Removing dist directories..."
    find . -type d -name "dist" -not -path "*/node_modules/*" -exec rm -rf {} + 2>/dev/null || true
    echo "  done"

    echo "Removing node_modules..."
    find . -type d -name "node_modules" -exec rm -rf {} + 2>/dev/null || true
    echo "  done"

    echo "Cleaning Nx cache..."
    rm -rf .nx/cache 2>/dev/null || true
    echo "  done"

    echo ""
    echo "Clean complete!"
    echo ""
    echo "To reinstall dependencies, run:"
    echo "  pnpm install"
    ;;

  *)
    echo "Usage: pnpm clean [target]"
    echo ""
    echo "Targets:"
    echo "  dist         - Remove all dist directories"
    echo "  node_modules - Remove all node_modules directories"
    echo "  cache        - Remove Nx cache"
    echo "  all          - Clean everything (default)"
    echo ""
    echo "Examples:"
    echo "  pnpm clean dist"
    echo "  pnpm clean cache"
    echo "  pnpm clean"
    exit 1
    ;;
esac
