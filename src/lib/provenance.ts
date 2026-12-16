/**
 * Dr. GForm Provenance & Invisible Watermarking Module
 * Copyright (c) 2026 Krishna Mohan Kumar. All rights reserved.
 */

const ZERO_WIDTH_ZERO = '\u200B'; // Zero-width space
const ZERO_WIDTH_ONE = '\u200C';  // Zero-width non-joiner
const ZERO_WIDTH_SEP = '\u200D';  // Zero-width joiner
const ZERO_WIDTH_BOUND = '\uFEFF'; // Byte-order mark boundary

declare const __DR_GFORM_BUILD_TIME__: string;
declare const __DR_GFORM_PROVENANCE_ID__: string;

export interface ProvenanceMetadata {
  product: string;
  provenanceId: string;
  owner: string;
  buildTime: string;
  fingerprint: string;
}

function computeSimpleHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getProvenanceMetadata(): ProvenanceMetadata {
  const owner =
    import.meta.env.VITE_PROVENANCE_OWNER || 'Krishna Mohan Kumar';
  const provenanceId =
    typeof __DR_GFORM_PROVENANCE_ID__ !== 'undefined'
      ? __DR_GFORM_PROVENANCE_ID__
      : 'dr-gform-origin-v1';
  const buildTime =
    typeof __DR_GFORM_BUILD_TIME__ !== 'undefined'
      ? __DR_GFORM_BUILD_TIME__
      : 'dev';

  const raw = `Dr.GForm|${provenanceId}|${owner}|${buildTime}`;
  return {
    product: 'Dr. GForm',
    provenanceId,
    owner,
    buildTime,
    fingerprint: computeSimpleHash(raw),
  };
}

/**
 * Encodes an invisible zero-width steganographic watermark into any string
 * (e.g., exported reports, configuration backups, or DOM metadata).
 */
export function encodeZeroWidthWatermark(payload: string): string {
  const binary = Array.from(payload)
    .map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(ZERO_WIDTH_SEP);

  const encoded = binary
    .split('')
    .map((bit) => {
      if (bit === '0') return ZERO_WIDTH_ZERO;
      if (bit === '1') return ZERO_WIDTH_ONE;
      return ZERO_WIDTH_SEP;
    })
    .join('');

  return `${ZERO_WIDTH_BOUND}${encoded}${ZERO_WIDTH_BOUND}`;
}

/**
 * Extracts and decodes an invisible zero-width watermark from text.
 * Returns null if no valid watermark is found.
 */
export function decodeZeroWidthWatermark(text: string): string | null {
  const start = text.indexOf(ZERO_WIDTH_BOUND);
  const end = text.lastIndexOf(ZERO_WIDTH_BOUND);
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  const slice = text.slice(start + 1, end);
  const chunks = slice.split(ZERO_WIDTH_SEP);
  try {
    const chars = chunks.map((chunk) => {
      const bits = chunk
        .split('')
        .map((c) => {
          if (c === ZERO_WIDTH_ZERO) return '0';
          if (c === ZERO_WIDTH_ONE) return '1';
          return '';
        })
        .join('');
      if (bits.length !== 8) {
        throw new Error('Invalid watermark chunk');
      }
      return String.fromCharCode(parseInt(bits, 2));
    });
    return chars.join('');
  } catch {
    return null;
  }
}

/**
 * Injects an invisible, non-intrusive provenance watermark into the DOM
 * and freezes a read-only provenance descriptor on `window`.
 */
export function attachProvenanceWatermark(): string {
  const meta = getProvenanceMetadata();
  const signature = `dr-gform:${meta.fingerprint}:${meta.owner}`;
  const invisibleMark = encodeZeroWidthWatermark(signature);

  if (typeof document !== 'undefined') {
    document.documentElement.dataset.provenance = meta.fingerprint;
    const existing = document.getElementById('dr-gform-provenance');
    if (!existing) {
      const marker = document.createElement('span');
      marker.id = 'dr-gform-provenance';
      marker.setAttribute('aria-hidden', 'true');
      marker.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;user-select:none;';
      marker.textContent = invisibleMark;
      document.body.appendChild(marker);
    }
  }

  if (
    typeof window !== 'undefined' &&
    !Object.prototype.hasOwnProperty.call(window, '__DR_GFORM_PROVENANCE__')
  ) {
    Object.defineProperty(window, '__DR_GFORM_PROVENANCE__', {
      value: Object.freeze(meta),
      writable: false,
      configurable: false,
      enumerable: false,
    });
  }

  return invisibleMark;
}
