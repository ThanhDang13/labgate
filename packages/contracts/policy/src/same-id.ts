export function sameId<Value>(left: Value | null | undefined, right: Value | null | undefined): boolean {
  return left !== null && left !== undefined && right !== null && right !== undefined && left === right;
}
