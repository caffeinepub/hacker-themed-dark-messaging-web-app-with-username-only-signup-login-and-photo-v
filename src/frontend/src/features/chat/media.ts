export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_AUDIO_SIZE = 10 * 1024 * 1024; // 10MB

const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const SUPPORTED_AUDIO_TYPES = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav'];

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: 'Unsupported image type. Please use JPEG, PNG, GIF, or WebP.' };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return { valid: false, error: `Image too large. Maximum size is ${MAX_IMAGE_SIZE / 1024 / 1024}MB.` };
  }

  return { valid: true };
}

export function validateAudioFile(file: File | Blob): { valid: boolean; error?: string } {
  if (!SUPPORTED_AUDIO_TYPES.includes(file.type)) {
    return { valid: false, error: 'Unsupported audio type.' };
  }

  if (file.size > MAX_AUDIO_SIZE) {
    return { valid: false, error: `Audio too large. Maximum size is ${MAX_AUDIO_SIZE / 1024 / 1024}MB.` };
  }

  return { valid: true };
}

export async function fileToUint8Array(file: File | Blob): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  return new Uint8Array(arrayBuffer);
}

export function createBlobUrl(bytes: Uint8Array, mimeType: string): string {
  // Create a new ArrayBuffer and copy the data to ensure proper typing
  const buffer = new ArrayBuffer(bytes.length);
  const view = new Uint8Array(buffer);
  view.set(bytes);
  const blob = new Blob([buffer], { type: mimeType });
  return URL.createObjectURL(blob);
}
