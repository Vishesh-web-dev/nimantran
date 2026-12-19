import { ALLOWED_MEDIA_TYPES, MEDIA_LIMITS, type MediaItem } from '@nimantran/shared';
import { api, ApiError } from './api';

const MAX_EDGE = 2400;

export type MediaKind = 'image' | 'video' | 'audio';

export const kindOfFile = (file: File): MediaKind | null => ALLOWED_MEDIA_TYPES[file.type] ?? null;

function loadElementMeta(file: File, tag: 'audio' | 'video'): Promise<{ duration?: number; width?: number; height?: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement(tag);
    const done = (v: { duration?: number; width?: number; height?: number }) => {
      URL.revokeObjectURL(url);
      resolve(v);
    };
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      const duration = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : undefined;
      if (el instanceof HTMLVideoElement) done({ duration, width: el.videoWidth || undefined, height: el.videoHeight || undefined });
      else done({ duration });
    };
    el.onerror = () => done({});
    setTimeout(() => done({}), 8000);
    el.src = url;
  });
}

async function imageSize(file: File): Promise<{ width?: number; height?: number }> {
  try {
    const bmp = await createImageBitmap(file);
    const size = { width: bmp.width, height: bmp.height };
    bmp.close();
    return size;
  } catch {
    // SVG and a few formats can't be decoded as bitmaps; fall back to <img>.
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.naturalWidth || undefined, height: img.naturalHeight || undefined });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({});
      };
      img.src = url;
    });
  }
}

/** Shrinks big photos before upload: max 2400px long edge as WebP. Keeps the original if that wouldn't help. */
export async function prepareImage(file: File): Promise<{ file: File; width?: number; height?: number }> {
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return { file, ...(await imageSize(file)) };
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    return { file, ...(await imageSize(file)) };
  }
  const longEdge = Math.max(bmp.width, bmp.height);
  const scale = longEdge > MAX_EDGE ? MAX_EDGE / longEdge : 1;
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  try {
    // Already small enough and already a web format: leave it alone.
    if (scale === 1 && (file.type === 'image/webp' || file.type === 'image/avif') ) return { file, width: bmp.width, height: bmp.height };
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { file, width: bmp.width, height: bmp.height };
    ctx.drawImage(bmp, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', 0.85));
    if (!blob || blob.type !== 'image/webp' || (scale === 1 && blob.size >= file.size)) {
      return { file, width: bmp.width, height: bmp.height };
    }
    const name = file.name.replace(/\.[^.]+$/, '') + '.webp';
    return { file: new File([blob], name, { type: 'image/webp' }), width, height };
  } finally {
    bmp.close();
  }
}

function postForm(url: string, form: FormData, onProgress?: (fraction: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new ApiError(xhr.status, 'UPLOAD', 'The upload was rejected by the file storage. Try a smaller file.'));
    };
    xhr.onerror = () => reject(new ApiError(0, 'NETWORK', 'The upload was interrupted. Check your connection and try again.'));
    xhr.send(form);
  });
}

/** presign → multipart POST (fields first, file last) → complete. */
export async function uploadMedia(
  file: File,
  invitationId: string,
  onProgress?: (fraction: number) => void,
): Promise<MediaItem> {
  const kind = kindOfFile(file);
  if (!kind) throw new Error(`“${file.name}” isn’t a supported file. Use JPG, PNG, WebP, MP4, MP3 or similar.`);

  let toSend = file;
  let meta: { width?: number; height?: number; duration?: number } = {};
  if (kind === 'image') {
    const prepared = await prepareImage(file);
    toSend = prepared.file;
    meta = { width: prepared.width, height: prepared.height };
  } else {
    const m = await loadElementMeta(file, kind === 'video' ? 'video' : 'audio');
    meta = { duration: m.duration, width: m.width, height: m.height };
  }
  if (toSend.size > MEDIA_LIMITS[kind]) {
    const mb = Math.round(MEDIA_LIMITS[kind] / 1024 / 1024);
    throw new Error(`“${file.name}” is too large. ${kind[0]!.toUpperCase() + kind.slice(1)} files can be up to ${mb} MB.`);
  }

  const { media, upload } = await api.presignMedia({
    invitationId,
    filename: toSend.name,
    contentType: toSend.type,
    size: toSend.size,
  });
  const form = new FormData();
  for (const [k, v] of Object.entries(upload.fields)) form.append(k, v);
  form.append('file', toSend);
  await postForm(upload.url, form, onProgress);

  const complete: { width?: number; height?: number; duration?: number } = {};
  if (kind === 'image' || kind === 'video') {
    if (meta.width) complete.width = meta.width;
    if (meta.height) complete.height = meta.height;
  }
  if (kind !== 'image' && meta.duration) complete.duration = meta.duration;
  return api.completeMedia(media.id, complete);
}
