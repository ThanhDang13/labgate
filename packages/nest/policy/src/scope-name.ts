export function defaultScopeName(request: unknown, instance: object): string {
  if (typeof request === "object" && request !== null) {
    const name = request.constructor?.name;
    if (name && name !== "Object") return name;
  }
  return instance.constructor.name;
}
