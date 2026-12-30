const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB before compression

export interface PreparedCropImage {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png';
  thumbnailDataUrl: string;
  fileName: string;
}

export function validateCropImageFile(file: File): string | null {
  const validType =
    ALLOWED_TYPES.has(file.type.toLowerCase()) ||
    ALLOWED_EXTENSIONS.test(file.name);
  if (!validType) {
    return 'INVALID_FORMAT';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'FILE_TOO_LARGE';
  }
  return null;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode selected image.'));
    img.src = src;
  });
}

export async function prepareCropImage(file: File): Promise<PreparedCropImage> {
  const rawUrl = await readAsDataUrl(file);
  const img = await loadImage(rawUrl);

  // Full analysis copy capped at 1024px max side for fast, sharp Gemini vision analysis
  const maxDim = 1024;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas unavailable.');
  }
  ctx.drawImage(img, 0, 0, w, h);

  const mimeType: 'image/jpeg' | 'image/png' =
    file.type.toLowerCase() === 'image/png' ? 'image/png' : 'image/jpeg';
  const dataUrl = canvas.toDataURL(
    mimeType,
    mimeType === 'image/jpeg' ? 0.85 : undefined
  );
  const base64 = dataUrl.split(',')[1] ?? '';

  // Compact thumbnail for persistent localStorage disease history
  const thumbMax = 240;
  const tRatio = Math.min(thumbMax / w, thumbMax / h, 1);
  const tw = Math.max(1, Math.round(w * tRatio));
  const th = Math.max(1, Math.round(h * tRatio));
  const tCanvas = document.createElement('canvas');
  tCanvas.width = tw;
  tCanvas.height = th;
  const tCtx = tCanvas.getContext('2d');
  if (tCtx) {
    tCtx.drawImage(canvas, 0, 0, tw, th);
  }
  const thumbnailDataUrl = tCanvas.toDataURL('image/jpeg', 0.65);

  return {
    dataUrl,
    base64,
    mimeType,
    thumbnailDataUrl,
    fileName: file.name,
  };
}
