import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Intrinsic pixel size of an image that lives under /public, read from the
 * file bytes at build time. Used to put width/height on the inline <img>
 * tags inside blog content: those tags are authored HTML, not next/image,
 * so without explicit dimensions the browser cannot reserve space and the
 * paragraph below each image jumps when it decodes.
 *
 * Only the dimensions are read (WebP / PNG / JPEG headers), never the pixels.
 * Anything unreadable or unsupported returns null and the tag is left alone,
 * so a missing or remote file can never break the build.
 */

export type ImageSize = { width: number; height: number };

const cache = new Map<string, ImageSize | null>();

function webp(buf: Buffer): ImageSize | null {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF') return null;
  if (buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    // 24-bit little-endian canvas size minus one.
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (chunk === 'VP8 ') {
    // Lossy: 3-byte frame tag, then the 0x9d 0x01 0x2a start code.
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    }
    return null;
  }
  if (chunk === 'VP8L') {
    // Lossless: signature byte 0x2f, then 14-bit width and height minus one.
    if (buf[20] !== 0x2f) return null;
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function png(buf: Buffer): ImageSize | null {
  if (buf.length < 24) return null;
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function jpeg(buf: Buffer): ImageSize | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = buf[i + 1]!;
    // SOF0…SOF15 except the DHT/JPG/DAC markers carry the frame size.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) return null;
    i += 2 + len;
  }
  return null;
}

export function localImageSize(src: string): ImageSize | null {
  if (cache.has(src)) return cache.get(src)!;
  let size: ImageSize | null = null;
  try {
    // Only same-origin /public paths are readable; anything else is skipped.
    if (src.startsWith('/') && !src.startsWith('//')) {
      const clean = src.split('?')[0]!.split('#')[0]!;
      const file = path.join(process.cwd(), 'public', clean);
      const buf = fs.readFileSync(file);
      size = webp(buf) ?? png(buf) ?? jpeg(buf);
      if (size && (size.width <= 0 || size.height <= 0)) size = null;
    }
  } catch {
    size = null;
  }
  cache.set(src, size);
  return size;
}
