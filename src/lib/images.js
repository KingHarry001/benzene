import imageCompression from 'browser-image-compression'

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

// ---- Compression (runs in the browser, before upload) ----
// Tweak these two numbers to trade quality for size.
export const MAX_SIZE_MB = 0.6        // target file size
export const MAX_DIMENSION = 1800     // longest side in pixels

export async function compress(file) {
  if (!file.type.startsWith('image/')) throw new Error('Not an image')
  return imageCompression(file, {
    maxSizeMB: MAX_SIZE_MB,
    maxWidthOrHeight: MAX_DIMENSION,
    useWebWorker: true,
    initialQuality: 0.82,
    fileType: 'image/jpeg',
  })
}

// ---- Upload to Cloudinary (unsigned preset) ----
export async function uploadToCloudinary(file, folder) {
  const body = new FormData()
  body.append('file', file)
  body.append('upload_preset', PRESET)
  if (folder) body.append('folder', folder)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body })
  if (!res.ok) throw new Error('Cloudinary upload failed: ' + (await res.text()))
  const data = await res.json()
  return { url: data.secure_url, publicId: data.public_id }
}

// ---- Delivery: Cloudinary resizes + optimises on the fly, so grids load fast ----
export function thumb(url, w = 500) {
  return url?.replace('/upload/', `/upload/w_${w},c_limit,q_auto,f_auto/`)
}
// For an entry: use the pre-made local thumbnail if there is one, else Cloudinary
export function thumbOf(e, w = 500) {
  return e.thumb_url || thumb(e.image_url, w)
}
export function full(url) {
  return url?.replace('/upload/', '/upload/q_auto,f_auto/')
}
