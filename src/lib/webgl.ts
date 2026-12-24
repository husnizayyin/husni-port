let cachedWebGLSupport: boolean | null = null;

/**
 * Safely checks whether a WebGL context can be created in the current browser
 * without triggering THREE.WebGLRenderer's internal console.error logs.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    if (gl && 'getExtension' in gl) {
      const loseCtx = (gl as WebGLRenderingContext).getExtension(
        'WEBGL_lose_context'
      );
      loseCtx?.loseContext();
    }

    cachedWebGLSupport = Boolean(gl);
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}
