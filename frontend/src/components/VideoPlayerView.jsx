import { useEffect, useState } from "react"
import { commentApi, likeApi, playlistApi, subscriptionApi, videoApi } from "../api/client.js"
import { formatDate } from "./VideoGrid.jsx"

export default function VideoPlayerView({
  videoId,
  currentUser,
  onBack,
  onSelectChannel,
  notify
}) {
  const [video, setVideo] = useState(null)
  const [comments, setComments] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [selectedPlaylist, setSelectedPlaylist] = useState("")
  const [newComment, setNewComment] = useState("")
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState("")
  const [loading, setLoading] = useState(true)

  const loadComments = async () => {
    const res = await commentApi.getByVideo(videoId)
    setComments(res?.data?.docs || [])
  }

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [vidRes, comRes, plRes] = await Promise.all([
          videoApi.getById(videoId),
          commentApi.getByVideo(videoId),
          playlistApi.getUserPlaylists(currentUser._id)
        ])
        if (!active) return
        setVideo(vidRes.data)
        setComments(comRes?.data?.docs || [])
        const list = plRes?.data || []
        setPlaylists(list)
        if (list.length) setSelectedPlaylist(list[0]._id)
      } catch (err) {
        if (active) notify(err.message, "error")
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [videoId, currentUser._id])

  const handleToggleVideoLike = async () => {
    try {
      const res = await likeApi.toggleVideo(video._id)
      const liked = res?.data?.liked
      setVideo((prev) => ({
        ...prev,
        isLiked: liked,
        likesCount: (prev.likesCount || 0) + (liked ? 1 : -1)
      }))
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleToggleSubscribe = async () => {
    if (!video?.owner?._id) return
    try {
      const res = await subscriptionApi.toggle(video.owner._id)
      const subscribed = res?.data?.subscribed
      setVideo((prev) => ({
        ...prev,
        owner: {
          ...prev.owner,
          isSubscribed: subscribed,
          subscribersCount: (prev.owner.subscribersCount || 0) + (subscribed ? 1 : -1)
        }
      }))
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleSaveToPlaylist = async () => {
    if (!selectedPlaylist) return
    try {
      await playlistApi.addVideo(video._id, selectedPlaylist)
      notify("Added video to playlist", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    try {
      await commentApi.add(video._id, newComment.trim())
      setNewComment("")
      await loadComments()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleUpdateComment = async (commentId) => {
    if (!editingText.trim()) return
    try {
      await commentApi.update(commentId, editingText.trim())
      setEditingId(null)
      setEditingText("")
      await loadComments()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await commentApi.remove(commentId)
      await loadComments()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleToggleCommentLike = async (commentId) => {
    try {
      const res = await likeApi.toggleComment(commentId)
      const liked = res?.data?.liked
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId
            ? {
                ...c,
                isLiked: liked,
                likesCount: (c.likesCount || 0) + (liked ? 1 : -1)
              }
            : c
        )
      )
    } catch (err) {
      notify(err.message, "error")
    }
  }

  if (loading) return <div className="card">Loading video...</div>
  if (!video) return <div className="empty-state">Video unavailable.</div>

  const isOwnVideo = video.owner?._id === currentUser._id

  return (
    <div className="watch-layout">
      <div>
        <button className="btn btn-sm" onClick={onBack}>
          ← Back
        </button>
      </div>

      <video className="player-frame" controls autoPlay src={video.videoFile} />

      <div className="card stack">
        <h1 className="page-title">{video.title}</h1>
        <div className="watch-actions">
          <div className="action-row">
            {video.owner?.avatar && (
              <img className="avatar" src={video.owner.avatar} alt={video.owner.username} />
            )}
            <div>
              <button
                className="link-subtle"
                style={{ fontSize: "14px", fontWeight: 500, color: "var(--text)" }}
                onClick={() => video.owner?.username && onSelectChannel(video.owner.username)}
              >
                {video.owner?.fullname || video.owner?.username}
              </button>
              <div className="muted">
                @{video.owner?.username} · {video.owner?.subscribersCount ?? 0} subscribers
              </div>
            </div>
            {!isOwnVideo && (
              <button
                className={`btn btn-sm ${video.owner?.isSubscribed ? "" : "btn-primary"}`}
                onClick={handleToggleSubscribe}
              >
                {video.owner?.isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          <div className="action-row">
            <button
              className={`btn btn-sm ${video.isLiked ? "btn-primary" : ""}`}
              onClick={handleToggleVideoLike}
            >
              {video.isLiked ? "Liked" : "Like"} ({video.likesCount ?? 0})
            </button>

            {playlists.length > 0 && (
              <div className="action-row">
                <select
                  className="select"
                  style={{ width: "auto", padding: "5px 10px", fontSize: "12px" }}
                  value={selectedPlaylist}
                  onChange={(e) => setSelectedPlaylist(e.target.value)}
                >
                  {playlists.map((pl) => (
                    <option key={pl._id} value={pl._id}>
                      {pl.name}
                    </option>
                  ))}
                </select>
                <button className="btn btn-sm" onClick={handleSaveToPlaylist}>
                  + Playlist
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="muted">
          {video.views ?? 0} views · {formatDate(video.createdAt)}
        </div>
        <p style={{ whiteSpace: "pre-wrap", color: "var(--text-secondary)" }}>{video.description}</p>
      </div>

      <div className="card stack">
        <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Comments ({comments.length})</h2>

        <form className="row-between" onSubmit={handleAddComment}>
          <input
            className="input"
            style={{ flex: 1 }}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
          />
          <button className="btn btn-primary" type="submit">
            Comment
          </button>
        </form>

        {comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <div>
            {comments.map((c) => {
              const isOwner = c.owner?._id === currentUser._id
              return (
                <div key={c._id} className="comment-item">
                  {c.owner?.avatar && (
                    <img className="avatar" src={c.owner.avatar} alt={c.owner.username} />
                  )}
                  <div className="stack" style={{ flex: 1, gap: "6px" }}>
                    <div className="row-between">
                      <span style={{ fontWeight: 500, fontSize: "13px" }}>
                        @{c.owner?.username || "user"}{" "}
                        <span className="muted">· {formatDate(c.createdAt)}</span>
                      </span>
                      <div className="action-row">
                        <button
                          className={`btn btn-sm ${c.isLiked ? "btn-primary" : ""}`}
                          onClick={() => handleToggleCommentLike(c._id)}
                        >
                          ♥ {c.likesCount ?? 0}
                        </button>
                        {isOwner && (
                          <>
                            <button
                              className="btn btn-sm"
                              onClick={() => {
                                setEditingId(c._id)
                                setEditingText(c.content)
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteComment(c._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {editingId === c._id ? (
                      <div className="action-row">
                        <input
                          className="input"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                        />
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleUpdateComment(c._id)}
                        >
                          Save
                        </button>
                        <button className="btn btn-sm" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <p style={{ color: "var(--text-secondary)" }}>{c.content}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
