/**
 * A short id that is unique on this device, for things the user creates
 * locally (such as a saved address) before the backend gives them real ids.
 */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
