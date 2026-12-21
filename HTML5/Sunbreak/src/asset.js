export function asset(file) {
  return window.embedded?.[file] || (window.staticBase || '') + file
}
