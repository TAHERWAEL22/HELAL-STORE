/**
 * Shrinks a product photo in the browser before it is uploaded.
 *
 * The order matters, and it is the order that saves the bytes:
 *   1. resize first so the longest side lands on MAX_LONG_SIDE — pixel count is
 *      the biggest lever on file size;
 *   2. then re-encode as WebP at WEBP_QUALITY;
 *   3. if either step fails, or the result is not smaller, keep the original.
 *
 * Do not raise WEBP_QUALITY to 1: on Android Chrome a WebP encode at quality 1
 * is lossless and the file can end up several times larger than the source.
 */

export const MAX_LONG_SIDE = 1024;
export const WEBP_QUALITY = 0.8;

/** Image types we leave alone: animation and vector art gain nothing here. */
const SKIP_TYPES = ['image/gif', 'image/svg+xml'];

export async function compressImageFile(
  file: File,
  maxLongSide: number = MAX_LONG_SIDE,
  quality: number = WEBP_QUALITY
): Promise<File> {
  if (!file.type.startsWith('image/') || SKIP_TYPES.includes(file.type)) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const longest = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(1, maxLongSide / longest);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      return file;
    }
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    let blob = await toBlob(canvas, 'image/webp', quality);
    let extension = 'webp';

    // Safari before 14 ignores the WebP request and hands back a PNG.
    if (!blob || blob.type !== 'image/webp') {
      blob = await toBlob(canvas, 'image/jpeg', 0.85);
      extension = 'jpg';
    }

    if (!blob || blob.size === 0 || blob.size >= file.size) return file;

    const name = `${file.name.replace(/\.[^.]+$/, '')}.${extension}`;
    return new File([blob], name, {
      type: blob.type,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

/**
 * Compresses the file a file input holds and puts the result back on the same
 * input, so an existing `<form action={serverAction}>` submits the small file
 * without any other change.
 */
export async function compressInputFile(
  input: HTMLInputElement
): Promise<void> {
  const file = input.files?.[0];
  if (!file) return;

  const compressed = await compressImageFile(file);
  if (compressed === file) return;

  const transfer = new DataTransfer();
  transfer.items.add(compressed);
  input.files = transfer.files;
}
