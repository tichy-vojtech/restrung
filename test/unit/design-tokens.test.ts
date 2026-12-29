import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Guards the color tokens. A new color cannot ship if it is unreadable
 * against the backgrounds it is used on, in either theme.
 */

const TEXT = 4.5;
const NON_TEXT = 3;

/** [foreground, background, minimum WCAG contrast ratio] */
const PAIRS: [foreground: string, background: string, minimum: number][] = [
  ['text', 'canvas', TEXT],
  ['text', 'surface', TEXT],
  ['text', 'surface-muted', TEXT],
  ['text-muted', 'canvas', TEXT],
  ['text-muted', 'surface', TEXT],
  ['text-muted', 'surface-muted', TEXT],

  ['on-accent', 'accent', TEXT],
  ['on-accent', 'accent-hover', TEXT],
  ['accent-text', 'canvas', TEXT],
  ['accent-text', 'surface', TEXT],
  ['accent-text', 'surface-muted', TEXT],

  ['on-danger', 'danger-solid', TEXT],
  ['on-danger', 'danger-solid-hover', TEXT],
  ['danger-text', 'canvas', TEXT],
  ['danger-text', 'surface', TEXT],

  ['danger-text', 'danger-surface', TEXT],
  ['success-text', 'success-surface', TEXT],
  ['warning-text', 'warning-surface', TEXT],
  ['info-text', 'info-surface', TEXT],
  ['text', 'danger-surface', TEXT],
  ['text', 'success-surface', TEXT],
  ['text', 'warning-surface', TEXT],
  ['text', 'info-surface', TEXT],

  // Control edges and the focus indicator are non-text content.
  ['border-strong', 'canvas', NON_TEXT],
  ['border-strong', 'surface', NON_TEXT],
  ['danger-solid', 'surface', NON_TEXT],
  ['focus', 'canvas', NON_TEXT],
  ['focus', 'surface', NON_TEXT],
];

const css = readFileSync(new URL('../../app/assets/css/tokens.css', import.meta.url), 'utf8');

const themes = {
  light: parseTheme(':root'),
  dark: parseTheme('.dark'),
};

function parseTheme(selector: string): Map<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  const tokens = new Map<string, string>();

  for (const [, name, value] of block.matchAll(/--([a-z-]+):\s*([^;]+);/g)) {
    if (name && value) {
      tokens.set(name, value.trim());
    }
  }

  return tokens;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort(
    (a, b) => b - a,
  ) as [number, number];

  return (lighter + 0.05) / (darker + 0.05);
}

function color(theme: Map<string, string>, token: string): string {
  const value = theme.get(token);

  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) {
    throw new Error(`Token --${token} must be a six-digit hex color, got "${value}".`);
  }

  return value;
}

describe('design tokens', () => {
  it('defines the same tokens in both themes', () => {
    expect([...themes.dark.keys()].sort()).toEqual([...themes.light.keys()].sort());
  });

  describe.each(Object.entries(themes))('%s theme', (_name, theme) => {
    it.each(PAIRS)('%s on %s has a contrast of at least %d:1', (foreground, background, min) => {
      expect(contrast(color(theme, foreground), color(theme, background))).toBeGreaterThanOrEqual(
        min,
      );
    });
  });
});
