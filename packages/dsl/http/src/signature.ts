import type { HttpMethod } from "./types";

/**
 * Normalize path by converting specific params to generic placeholders.
 * /auth/:userId/posts/:postId → /auth/:id/posts/:id
 */
export function normalizePath(path: string): string {
  return path.replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g, ":id");
}

/**
 * Generate route signature for collision detection.
 * Combines method + version + normalized path.
 */
export function createSignature(method: HttpMethod, version: string, path: string): string {
  const normalized = normalizePath(path);
  return `${method} /${version}${normalized}`;
}
