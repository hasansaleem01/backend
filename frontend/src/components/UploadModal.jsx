import { useState } from "react"
import { videoApi } from "../api/client.js"

export default function UploadModal({ onClose, onUploaded, notify }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [videoFile, setVideoFile] = useState(null)
  const [thumbnail, setThumbnail] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    if (!videoFile || !thumbnail) {
      setError("Both video file and thumbnail are required")
      return
    }
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("title", title.trim())
      formData.append("description", description.trim())
      formData.append("videoFile", videoFile)
      formData.append("thumbnail", thumbnail)
      const res = await videoApi.publish(formData)
      notify("Video published successfully", "success")
      onUploaded(res.data)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h2 style={{ fontSize: "17px", fontWeight: 600 }}>Publish Video</h2>
          <button className="btn btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label>Title</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Video title"
              required
            />
          </div>
          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your video..."
              required
            />
          </div>
          <div className="field">
            <label>Video File</label>
            <input
              className="input"
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              required
            />
          </div>
          <div className="field">
            <label>Thumbnail Image</label>
            <input
              className="input"
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Uploading to Cloudinary..." : "Publish"}
          </button>
        </form>
      </div>
    </div>
  )
}
