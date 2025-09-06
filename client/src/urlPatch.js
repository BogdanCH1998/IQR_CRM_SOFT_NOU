// 🔧 Patch pentru URL: permite new URL('/api/...') fără bază
(function patchURLForRelativePaths() {
  if (typeof window === 'undefined' || !window.URL) return;

  const NativeURL = window.URL;
  const defaultBase = window.location.origin + '/';

  function PatchedURL(input, base) {
    if (base === undefined && typeof input === 'string' && input.startsWith('/')) {
      return new NativeURL(input, defaultBase);
    }
    return new NativeURL(input, base);
  }

  try {
    PatchedURL.createObjectURL = NativeURL.createObjectURL?.bind(NativeURL);
    PatchedURL.revokeObjectURL = NativeURL.revokeObjectURL?.bind(NativeURL);
  } catch {}
  PatchedURL.prototype = NativeURL.prototype;

  // eslint-disable-next-line no-global-assign
  window.URL = PatchedURL;
})();
