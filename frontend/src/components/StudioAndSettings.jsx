import { useEffect, useState } from "react"
import { authApi, dashboardApi, videoApi } from "../api/client.js"

export function DashboardView({ onSelectVideo, onOpenUpload, notify }) {
  const [stats, setStats] = useState(null)
  const [videos, setVideos] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [loading, setLoading] = useState(true)

  const loadStudio = async () => {
    setLoading(true)
    try {
      const [statsRes, vidRes] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getVideos()
      ])
      setStats(statsRes?.data || null)
      setVideos(vidRes?.data || [])
    } catch (err) {
      notify(err.message, "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudio()
  }, [])

  const handleTogglePublish = async (videoId) => {
    try {
      await videoApi.togglePublish(videoId)
      await loadStudio()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleDelete = async (videoId) => {
    try {
      await videoApi.remove(videoId)
      notify("Video deleted", "success")
      await loadStudio()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleSaveEdit = async (videoId) => {
    try {
      const formData = new FormData()
      if (editTitle.trim()) formData.append("title", editTitle.trim())
      if (editDescription.trim()) formData.append("description", editDescription.trim())
      await videoApi.update(videoId, formData)
      setEditingId(null)
      notify("Video updated", "success")
      await loadStudio()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  if (loading) return <div className="card">Loading studio...</div>

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Channel Studio</h1>
          <p className="page-subtitle">Analytics and video management</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenUpload}>
          + Upload Video
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="muted">Total Videos</div>
          <div className="stat-value">{stats?.totalVideos ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Total Views</div>
          <div className="stat-value">{stats?.totalViews ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Subscribers</div>
          <div className="stat-value">{stats?.totalSubscribers ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="muted">Total Likes</div>
          <div className="stat-value">{stats?.totalLikes ?? 0}</div>
        </div>
      </div>

      <div className="stack">
        <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Your Videos</h2>
        {videos.length === 0 ? (
          <div className="empty-state">You haven't uploaded any videos yet.</div>
        ) : (
          videos.map((v) => (
            <div key={v._id} className="card stack">
              <div className="row-between">
                <div className="action-row">
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    style={{
                      width: "96px",
                      height: "54px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      cursor: "pointer"
                    }}
                    onClick={() => onSelectVideo(v._id)}
                  />
                  <div>
                    <div style={{ fontWeight: 500 }}>{v.title}</div>
                    <div className="muted">
                      {v.views ?? 0} views · {v.likesCount ?? 0} likes
                    </div>
                  </div>
                </div>

                <div className="action-row">
                  <span className={`badge ${v.isPublished ? "published" : ""}`}>
                    {v.isPublished ? "Published" : "Unpublished"}
                  </span>
                  <button className="btn btn-sm" onClick={() => handleTogglePublish(v._id)}>
                    {v.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setEditingId(v._id)
                      setEditTitle(v.title)
                      setEditDescription(v.description)
                    }}
                  >
                    Edit
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(v._id)}>
                    Delete
                  </button>
                </div>
              </div>

              {editingId === v._id && (
                <div className="stack" style={{ paddingTop: "8px" }}>
                  <input
                    className="input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Title"
                  />
                  <textarea
                    className="textarea"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Description"
                  />
                  <div className="action-row">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleSaveEdit(v._id)}
                    >
                      Save Changes
                    </button>
                    <button className="btn btn-sm" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export function SettingsView({ currentUser, onUserUpdated, notify }) {
  const [fullname, setFullname] = useState(currentUser.fullname || "")
  const [email, setEmail] = useState(currentUser.email || "")
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [avatarFile, setAvatarFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)

  const handleAccountSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await authApi.updateAccount({ fullname: fullname.trim(), email: email.trim() })
      onUserUpdated(res.data)
      notify("Account details updated", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    try {
      await authApi.changePassword({ oldPassword, newPassword })
      setOldPassword("")
      setNewPassword("")
      notify("Password changed", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleAvatarUpload = async (e) => {
    e.preventDefault()
    if (!avatarFile) return
    try {
      const fd = new FormData()
      fd.append("avatar", avatarFile)
      const res = await authApi.updateAvatar(fd)
      onUserUpdated(res.data)
      setAvatarFile(null)
      notify("Avatar updated", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleCoverUpload = async (e) => {
    e.preventDefault()
    if (!coverFile) return
    try {
      const fd = new FormData()
      fd.append("coverImage", coverFile)
      const res = await authApi.updateCoverImage(fd)
      onUserUpdated(res.data)
      setCoverFile(null)
      notify("Cover image updated", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  return (
    <div className="stack" style={{ maxWidth: "620px" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Manage your profile and credentials</p>
        </div>
      </div>

      <form className="card stack" onSubmit={handleAccountSubmit}>
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>Profile Details</h2>
        <div className="field">
          <label>Full Name</label>
          <input
            className="input"
            value={fullname}
            onChange={(e) => setFullname(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>Email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <button className="btn btn-primary" type="submit">
            Save Details
          </button>
        </div>
      </form>

      <form className="card stack" onSubmit={handleAvatarUpload}>
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>Avatar</h2>
        <div className="action-row">
          <img className="avatar avatar-lg" src={currentUser.avatar} alt={currentUser.username} />
          <input
            className="input"
            type="file"
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
          />
          <button className="btn" type="submit" disabled={!avatarFile}>
            Update
          </button>
        </div>
      </form>

      <form className="card stack" onSubmit={handleCoverUpload}>
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>Cover Image</h2>
        {currentUser.coverImage && (
          <div className="channel-banner">
            <img src={currentUser.coverImage} alt="Cover" />
          </div>
        )}
        <div className="action-row">
          <input
            className="input"
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
          />
          <button className="btn" type="submit" disabled={!coverFile}>
            Update
          </button>
        </div>
      </form>

      <form className="card stack" onSubmit={handlePasswordSubmit}>
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>Change Password</h2>
        <div className="field">
          <label>Current Password</label>
          <input
            className="input"
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label>New Password</label>
          <input
            className="input"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <button className="btn btn-primary" type="submit">
            Change Password
          </button>
        </div>
      </form>
    </div>
  )
}
