#!/usr/bin/env bash
set -euo pipefail

CLUSTER_NAME="labgate"
FORCE_PULL=false

while [[ $# -gt 0 ]]; do
  case $1 in
    --pull)
      FORCE_PULL=true
      shift
      ;;
    *)
      IMAGE="$1"
      shift
      ;;
  esac
done

if [ -z "${IMAGE:-}" ]; then
  echo "Usage: $0 [--pull] <image-name>"
  echo
  echo "Options:"
  echo "  --pull    Force pull even if image exists locally"
  echo
  echo "Examples:"
  echo "  $0 postgres:16-alpine"
  echo "  $0 --pull redis/redis-stack:latest"
  exit 1
fi

if [ "$FORCE_PULL" = true ]; then
  echo "→ Pulling $IMAGE (forced)..."
  docker pull "$IMAGE"
elif docker image inspect "$IMAGE" &> /dev/null; then
  echo "✓ $IMAGE already exists locally"
else
  echo "→ Pulling $IMAGE..."
  docker pull "$IMAGE"
fi

echo "→ Importing $IMAGE into k3d cluster '$CLUSTER_NAME'..."
k3d image import "$IMAGE" -c "$CLUSTER_NAME"

echo "✓ $IMAGE imported successfully"
