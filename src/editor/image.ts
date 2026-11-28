import { LIMITS } from '../shared/api';

const MAX_SIDE = 800;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Zmenší obrázok v prehliadači (dlhšia strana max. 800 px) a uloží ho ako WebP,
 * prípadne JPEG – fotky z mobilu tak majú desiatky kB namiesto megabajtov.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Vybraný súbor nie je obrázok.');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Tento obrázok sa nepodarilo otvoriť. Skús JPG alebo PNG.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; // priehľadné PNG → biele pozadie (JPEG priehľadnosť nemá)
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await toBlob(canvas, 'image/webp', 0.85);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.85);
  if (!blob) throw new Error('Obrázok sa nepodarilo spracovať.');
  if (blob.size > LIMITS.imageBytesMax) throw new Error('Obrázok je príliš veľký.');
  return blob;
}
