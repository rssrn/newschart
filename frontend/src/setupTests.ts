// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
// The /vitest entry point is what augments vitest's Assertion type; the bare
// '@testing-library/jest-dom' import only carries the Jest-global types.
import '@testing-library/jest-dom/vitest';
import { expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';
import type { AxeMatchers } from 'vitest-axe/matchers';

// vitest-axe's bundled extend-expect is a no-op at runtime and only augments the
// legacy `Vi.Assertion` namespace, which vitest no longer uses — so we register
// the matcher and augment vitest's current Assertion interface ourselves.
expect.extend(axeMatchers as never);

// Type params must match vitest 5's own declaration (`Assertion<R, T>`) exactly,
// or the interfaces fail to merge (TS2428).
declare module 'vitest' {
  /* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type */
  interface Assertion<R, T> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type */
}

// jsdom does not implement scrollIntoView; stub it so components that call it
// inside layout effects (e.g. the active date chip) don't throw during tests.
if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// jsdom does not implement canvas; stub getContext so d3-geo doesn't
// log "Not implemented" noise on every test that renders a map.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = () => null;
}

