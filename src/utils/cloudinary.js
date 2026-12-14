import { v2 as cloudinary } from "cloudinary"
import { unlink } from "node:fs/promises"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.CLOUDIANRY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

const uploadonCloudinary = async (localFilePath) => {
  if (!localFilePath) return null
  try {
    return await cloudinary.uploader.upload(localFilePath, { resource_type: "auto" })
  } catch {
    return null
  } finally {
    await unlink(localFilePath).catch(() => {})
  }
}

export { uploadonCloudinary }
