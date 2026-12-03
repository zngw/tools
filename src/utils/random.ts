let counter = 0;

export function generateRandomId() {
  counter += 1;
  return `c-input-${counter}-${Math.random().toString(36).slice(2, 8)}`;
}
