import { useEffect, useState } from "react"
import {
  authApi,
  likeApi,
  playlistApi,
  subscriptionApi,
  tweetApi,
  videoApi
} from "../api/client.js"
import VideoGrid, { formatDate } from "./VideoGrid.jsx"

export function TweetsView({ currentUser, notify }) {
  const [tweets, setTweets] = useState([])
  const [content, setContent] = useState("")
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState("")
  const [loading, setLoading] = useState(true)

  const loadTweets = async () => {
    setLoading(true)
    try {
      const res = await tweetApi.getUserTweets(currentUser._id)
      setTweets(res?.data || [])
    } catch (err) {
      notify(err.message, "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTweets()
  }, [currentUser._id])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    try {
      await tweetApi.create(content.trim())
      setContent("")
      await loadTweets()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleUpdate = async (tweetId) => {
    if (!editingText.trim()) return
    try {
      await tweetApi.update(tweetId, editingText.trim())
      setEditingId(null)
      await loadTweets()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleDelete = async (tweetId) => {
    try {
      await tweetApi.remove(tweetId)
      await loadTweets()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleLike = async (tweetId) => {
    try {
      const res = await likeApi.toggleTweet(tweetId)
      const liked = res?.data?.liked
      setTweets((prev) =>
        prev.map((t) =>
          t._id === tweetId
            ? { ...t, isLiked: liked, likesCount: (t.likesCount || 0) + (liked ? 1 : -1) }
            : t
        )
      )
    } catch (err) {
      notify(err.message, "error")
    }
  }

  return (
    <div className="stack" style={{ maxWidth: "720px" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tweets</h1>
          <p className="page-subtitle">Your short community posts</p>
        </div>
      </div>

      <form className="card stack" onSubmit={handleCreate}>
        <textarea
          className="textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share a quick update..."
        />
        <div className="row-between">
          <span className="muted">Posting as @{currentUser.username}</span>
          <button className="btn btn-primary" type="submit">
            Post Tweet
          </button>
        </div>
      </form>

      {loading ? (
        <div className="card">Loading tweets...</div>
      ) : tweets.length === 0 ? (
        <div className="empty-state">No tweets posted yet.</div>
      ) : (
        tweets.map((t) => (
          <div key={t._id} className="card stack">
            <div className="row-between">
              <div className="action-row">
                {t.owner?.avatar && (
                  <img className="avatar" src={t.owner.avatar} alt={t.owner.username} />
                )}
                <div>
                  <div style={{ fontWeight: 500 }}>{t.owner?.fullname || currentUser.fullname}</div>
                  <div className="muted">
                    @{t.owner?.username || currentUser.username} · {formatDate(t.createdAt)}
                  </div>
                </div>
              </div>
              <div className="action-row">
                <button
                  className={`btn btn-sm ${t.isLiked ? "btn-primary" : ""}`}
                  onClick={() => handleLike(t._id)}
                >
                  ♥ {t.likesCount ?? 0}
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => {
                    setEditingId(t._id)
                    setEditingText(t.content)
                  }}
                >
                  Edit
                </button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t._id)}>
                  Delete
                </button>
              </div>
            </div>

            {editingId === t._id ? (
              <div className="action-row">
                <input
                  className="input"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                />
                <button className="btn btn-sm btn-primary" onClick={() => handleUpdate(t._id)}>
                  Save
                </button>
                <button className="btn btn-sm" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </div>
            ) : (
              <p style={{ whiteSpace: "pre-wrap", color: "var(--text-secondary)" }}>{t.content}</p>
            )}
          </div>
        ))
      )}
    </div>
  )
}

export function PlaylistsView({ currentUser, onSelectVideo, onSelectChannel, notify }) {
  const [playlists, setPlaylists] = useState([])
  const [selectedPlaylist, setSelectedPlaylist] = useState(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(true)

  const loadPlaylists = async () => {
    setLoading(true)
    try {
      const res = await playlistApi.getUserPlaylists(currentUser._id)
      setPlaylists(res?.data || [])
    } catch (err) {
      notify(err.message, "error")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPlaylists()
  }, [currentUser._id])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim() || !description.trim()) return
    try {
      await playlistApi.create({ name: name.trim(), description: description.trim() })
      setName("")
      setDescription("")
      notify("Playlist created", "success")
      await loadPlaylists()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const openPlaylist = async (playlistId) => {
    try {
      const res = await playlistApi.getById(playlistId)
      setSelectedPlaylist(res.data)
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleDeletePlaylist = async (playlistId) => {
    try {
      await playlistApi.remove(playlistId)
      if (selectedPlaylist?._id === playlistId) setSelectedPlaylist(null)
      notify("Playlist deleted", "success")
      await loadPlaylists()
    } catch (err) {
      notify(err.message, "error")
    }
  }

  const handleRemoveVideo = async (videoId) => {
    if (!selectedPlaylist) return
    try {
      await playlistApi.removeVideo(videoId, selectedPlaylist._id)
      await openPlaylist(selectedPlaylist._id)
      await loadPlaylists()
      notify("Removed video from playlist", "success")
    } catch (err) {
      notify(err.message, "error")
    }
  }

  if (selectedPlaylist) {
    return (
      <div className="stack">
        <div className="row-between">
          <button className="btn btn-sm" onClick={() => setSelectedPlaylist(null)}>
            ← All Playlists
          </button>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => handleDeletePlaylist(selectedPlaylist._id)}
          >
            Delete Playlist
          </button>
        </div>

        <div className="card stack">
          <h1 className="page-title">{selectedPlaylist.name}</h1>
          <p className="page-subtitle">{selectedPlaylist.description}</p>
        </div>

        {selectedPlaylist.videos?.length ? (
          <div className="stack">
            <VideoGrid
              videos={selectedPlaylist.videos}
              onSelectVideo={onSelectVideo}
              onSelectChannel={onSelectChannel}
            />
            <div className="card stack">
              <div className="muted">Quick remove from playlist</div>
              {selectedPlaylist.videos.map((v) => (
                <div key={v._id} className="row-between">
                  <span>{v.title}</span>
                  <button className="btn btn-sm btn-danger" onClick={() => handleRemoveVideo(v._id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">No videos in this playlist yet.</div>
        )}
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Playlists</h1>
          <p className="page-subtitle">Organize saved videos</p>
        </div>
      </div>

      <form className="card stack" style={{ maxWidth: "540px" }} onSubmit={handleCreate}>
        <div className="field">
          <label>Playlist Name</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Watch Later"
            required
          />
        </div>
        <div className="field">
          <label>Description</label>
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Saved tutorials and talks"
            required
          />
        </div>
        <div>
          <button className="btn btn-primary" type="submit">
            Create Playlist
          </button>
        </div>
      </form>

      {loading ? (
        <div className="card">Loading playlists...</div>
      ) : playlists.length === 0 ? (
        <div className="empty-state">No playlists yet.</div>
      ) : (
        <div className="video-grid">
          {playlists.map((pl) => (
            <div key={pl._id} className="card stack">
              <div className="row-between">
                <h3 style={{ fontSize: "16px", fontWeight: 600 }}>{pl.name}</h3>
                <span className="badge">{pl.totalVideos ?? pl.videos?.length ?? 0} videos</span>
              </div>
              <p className="muted">{pl.description}</p>
              <div className="row-between" style={{ marginTop: "auto" }}>
                <button className="btn btn-sm btn-primary" onClick={() => openPlaylist(pl._id)}>
                  Open
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDeletePlaylist(pl._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function SubscriptionsView({ currentUser, onSelectChannel, notify }) {
  const [subscribed, setSubscribed] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const [subToRes, subsRes] = await Promise.all([
          subscriptionApi.getSubscribedChannels(currentUser._id),
          subscriptionApi.getChannelSubscribers(currentUser._id)
        ])
        if (!active) return
        setSubscribed(subToRes?.data || [])
        setSubscribers(subsRes?.data || [])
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
  }, [currentUser._id])

  if (loading) return <div className="card">Loading subscriptions...</div>

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Subscriptions</h1>
          <p className="page-subtitle">Channels you follow and your subscribers</p>
        </div>
      </div>

      <div className="card stack">
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>
          Subscribed Channels ({subscribed.length})
        </h2>
        {subscribed.length === 0 ? (
          <p className="muted">You haven't subscribed to any channels yet.</p>
        ) : (
          subscribed.map((item) => {
            const ch = item.channel
            if (!ch) return null
            return (
              <div key={item._id} className="row-between">
                <div className="action-row">
                  <img className="avatar" src={ch.avatar} alt={ch.username} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{ch.fullname}</div>
                    <div className="muted">@{ch.username}</div>
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => onSelectChannel(ch.username)}>
                  View Channel
                </button>
              </div>
            )
          })
        )}
      </div>

      <div className="card stack">
        <h2 style={{ fontSize: "15px", fontWeight: 600 }}>
          Your Subscribers ({subscribers.length})
        </h2>
        {subscribers.length === 0 ? (
          <p className="muted">No subscribers yet.</p>
        ) : (
          subscribers.map((item) => {
            const sub = item.subscriber
            if (!sub) return null
            return (
              <div key={item._id} className="row-between">
                <div className="action-row">
                  <img className="avatar" src={sub.avatar} alt={sub.username} />
                  <div>
                    <div style={{ fontWeight: 500 }}>{sub.fullname}</div>
                    <div className="muted">@{sub.username}</div>
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => onSelectChannel(sub.username)}>
                  View Profile
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export function ChannelView({ username, currentUser, onSelectVideo, onBack, notify }) {
  const [channel, setChannel] = useState(null)
  const [videos, setVideos] = useState([])
  const [tweets, setTweets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const chRes = await authApi.getChannelProfile(username)
        if (!active) return
        const ch = chRes.data
        setChannel(ch)

        if (ch?._id) {
          const [vidRes, twRes] = await Promise.all([
            videoApi.getAll({ userId: ch._id, limit: 24 }),
            tweetApi.getUserTweets(ch._id)
          ])
          if (!active) return
          setVideos(vidRes?.data?.docs || [])
          setTweets(twRes?.data || [])
        }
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
  }, [username])

  const handleSubscribe = async () => {
    if (!channel?._id) return
    try {
      const res = await subscriptionApi.toggle(channel._id)
      const subscribed = res?.data?.subscribed
      setChannel((prev) => ({
        ...prev,
        isSubscribed: subscribed,
        subscribersCount: (prev.subscribersCount || 0) + (subscribed ? 1 : -1)
      }))
    } catch (err) {
      notify(err.message, "error")
    }
  }

  if (loading) return <div className="card">Loading channel...</div>
  if (!channel) return <div className="empty-state">Channel not found.</div>

  const isOwn = channel._id === currentUser._id

  return (
    <div className="stack">
      <div>
        <button className="btn btn-sm" onClick={onBack}>
          ← Back
        </button>
      </div>

      <div className="card row-between">
        <div className="action-row">
          <img className="avatar avatar-lg" src={channel.avatar} alt={channel.username} />
          <div>
            <h1 className="page-title">{channel.fullname}</h1>
            <div className="muted">
              @{channel.username} · {channel.subscribersCount ?? 0} subscribers ·{" "}
              {channel.channelsSubscribedToCount ?? 0} subscribed
            </div>
          </div>
        </div>

        {!isOwn && (
          <button
            className={`btn ${channel.isSubscribed ? "" : "btn-primary"}`}
            onClick={handleSubscribe}
          >
            {channel.isSubscribed ? "Subscribed" : "Subscribe"}
          </button>
        )}
      </div>

      <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Videos</h2>
      <VideoGrid
        videos={videos}
        onSelectVideo={onSelectVideo}
        emptyMessage="This channel has no published videos."
      />

      {tweets.length > 0 && (
        <div className="stack">
          <h2 style={{ fontSize: "16px", fontWeight: 600 }}>Tweets</h2>
          {tweets.map((t) => (
            <div key={t._id} className="card stack">
              <div className="muted">{formatDate(t.createdAt)}</div>
              <p style={{ color: "var(--text-secondary)" }}>{t.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
