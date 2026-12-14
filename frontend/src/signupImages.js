// Leave room for text fields and multipart boundaries under Vercel's 4.5 MB limit.
const imageBudget = 4_000_000

async function resize(file, maxEdge, budget) {
  if (file.size <= budget) return file

  try {
    const bitmap = await createImageBitmap(file)
    try {
      const canvas = document.createElement("canvas")
      const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.85))
      if (blob && blob.size <= budget) {
        // Browsers without WebP encoding fall back to PNG.
        const extension = blob.type === "image/webp" ? "webp" : "png"
        return new File([blob], "profile." + extension, { type: blob.type })
      }
    } finally {
      bitmap.close()
    }
  } catch {
    // Decoding or canvas encoding can fail for unsupported formats.
  }
  throw new Error("Could not resize your images. Choose images under 4 MB combined.")
}

export async function prepareSignupImages(avatar, cover) {
  if (avatar.size + (cover?.size ?? 0) <= imageBudget) return [avatar, cover]

  const avatarBudget = imageBudget - Math.min(cover?.size ?? 0, 3_000_000)
  const smallAvatar = await resize(avatar, 768, avatarBudget)
  const smallCover = cover && await resize(cover, 1920, imageBudget - smallAvatar.size)
  return [smallAvatar, smallCover]
}
