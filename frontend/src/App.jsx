import { useEffect, useState } from "react"
import { authApi, healthApi, likeApi, tokenStore, videoApi } from "./api/client.js"
import AuthView from "./components/AuthView.jsx"
import VideoGrid from "./components/VideoGrid.jsx"
import VideoPlayerView from "./components/VideoPlayerView.jsx"
import UploadModal from "./components/UploadModal.jsx"
import {
  ChannelView,
  PlaylistsView,
  SubscriptionsView,
  TweetsView
} from "./components/CommunityViews.jsx"
import { DashboardView, SettingsView } from "./components/StudioAndSettings.jsx"

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "tweets", label: "Tweets" },
  { id: "playlists", label: "Playlists" },
  { id: "liked", label: "Liked Videos" },
  { id: "history", label: "History" },
  { id: "subscriptions", label: "Subscriptions" },
  { id: "studio", label: "Studio" },
  { id: "settings", label: "Settings" }
]

export default function App() {
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [apiStatus, setApiStatus] = useState("checking")
  const [view, setView] = useState("home")
  const [selectedVideoId, setSelectedVideoId] = useState(null)
  const [selectedChannel, setSelectedChannel] = useState(null)
  const [showUpload, setShowUpload] = useState(false)

  const [searchInput, setSearchInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [videos, setVideos] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [toast, setToast] = useState(null)

  const notify = (message, type = "info") => {
    setToast({ message, type })
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    healthApi
      .check()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"))

    const initAuth = async () => {
      try {
        if (tokenStore.getAccess() || tokenStore.getRefresh()) {
          const res = await authApi.getCurrentUser()
          setUser(res.data)
        }
      } catch {
        tokenStore.clear()
      } finally {
        setCheckingAuth(false)
      }
    }
    initAuth()
  }, [])

  const loadFeedVideos = async () => {
    if (!user) return
    setLoadingList(true)
    try {
      if (view === "home") {
        const res = await videoApi.getAll({ query: searchQuery, limit: 24 })
        setVideos(res?.data?.docs || [])
      } else if (view === "liked") {
        const res = await likeApi.getLikedVideos()
        setVideos(res?.data || [])
      } else if (view === "history") {
        const res = await authApi.getWatchHistory()
        setVideos(res?.data || [])
      }
    } catch (err) {
      notify(err.message, "error")
    } finally {
      setLoadingList(false)
    }
  }

  useEffect(() => {
    if (user && (view === "home" || view === "liked" || view === "history")) {
      loadFeedVideos()
    }
  }, [user, view, searchQuery])

  const handleNavigate = (nextView) => {
    setSelectedVideoId(null)
    setSelectedChannel(null)
    setView(nextView)
  }

  const handleOpenVideo = (videoId) => {
    setSelectedChannel(null)
    setSelectedVideoId(videoId)
    setView("watch")
  }

  const handleOpenChannel = (username) => {
    setSelectedVideoId(null)
    setSelectedChannel(username)
    setView("channel")
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchQuery(searchInput.trim())
    handleNavigate("home")
  }

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      // Clear local session regardless
    }
    setUser(null)
    setVideos([])
    handleNavigate("home")
    notify("Signed out", "info")
  }

  const renderMain = () => {
    if (view === "watch" && selectedVideoId) {
      return (
        <VideoPlayerView
          videoId={selectedVideoId}
          currentUser={user}
          onBack={() => handleNavigate("home")}
          onSelectChannel={handleOpenChannel}
          notify={notify}
        />
      )
    }

    if (view === "channel" && selectedChannel) {
      return (
        <ChannelView
          username={selectedChannel}
          currentUser={user}
          onSelectVideo={handleOpenVideo}
          onBack={() => handleNavigate("home")}
          notify={notify}
        />
      )
    }

    if (view === "tweets") {
      return <TweetsView currentUser={user} notify={notify} />
    }

    if (view === "playlists") {
      return (
        <PlaylistsView
          currentUser={user}
          onSelectVideo={handleOpenVideo}
          onSelectChannel={handleOpenChannel}
          notify={notify}
        />
      )
    }

    if (view === "subscriptions") {
      return (
        <SubscriptionsView
          currentUser={user}
          onSelectChannel={handleOpenChannel}
          notify={notify}
        />
      )
    }

    if (view === "studio") {
      return (
        <DashboardView
          onSelectVideo={handleOpenVideo}
          onOpenUpload={() => setShowUpload(true)}
          notify={notify}
        />
      )
    }

    if (view === "settings") {
      return <SettingsView currentUser={user} onUserUpdated={setUser} notify={notify} />
    }

    const titles = {
      home: searchQuery ? `Results for "${searchQuery}"` : "Latest Videos",
      liked: "Liked Videos",
      history: "Watch History"
    }

    return (
      <div className="stack">
        <div className="page-header">
          <div>
            <h1 className="page-title">{titles[view] || "Videos"}</h1>
          </div>
          {view === "home" && searchQuery && (
            <button
              className="btn btn-sm"
              onClick={() => {
                setSearchInput("")
                setSearchQuery("")
              }}
            >
              Clear search
            </button>
          )}
        </div>

        {loadingList ? (
          <div className="card">Loading videos...</div>
        ) : (
          <VideoGrid
            videos={videos}
            onSelectVideo={handleOpenVideo}
            onSelectChannel={handleOpenChannel}
            emptyMessage={
              view === "liked"
                ? "No liked videos yet."
                : view === "history"
                  ? "Your watch history is empty."
                  : "No published videos yet. Upload the first one!"
            }
          />
        )}
      </div>
    )
  }

  return (
    <div>
      <header className="topbar">
        <div className="action-row">
          <button className="brand" onClick={() => handleNavigate("home")}>
            <span className="brand-mark">V</span>
            <span>VideoTube</span>
          </button>
          <span className="status-pill" title="Backend API healthcheck">
            <span className={`status-dot ${apiStatus}`} />
            {apiStatus === "online" ? "API Connected" : apiStatus === "offline" ? "API Offline" : "..."}
          </span>
        </div>

        {user && (
          <form className="search-form" onSubmit={handleSearch}>
            <input
              className="search-input"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search videos..."
            />
          </form>
        )}

        <div className="topbar-actions">
          {user ? (
            <>
              <button className="btn btn-primary btn-sm" onClick={() => setShowUpload(true)}>
                + Upload
              </button>
              <button
                className="action-row"
                onClick={() => handleOpenChannel(user.username)}
                title="View your channel"
              >
                <img className="avatar" src={user.avatar} alt={user.username} />
              </button>
              <button className="btn btn-sm" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : null}
        </div>
      </header>

      {checkingAuth ? (
        <div className="auth-wrap">
          <div className="muted">Connecting to backend...</div>
        </div>
      ) : !user ? (
        <>
          {toast && (
            <div style={{ maxWidth: "420px", margin: "16px auto 0", padding: "0 20px" }}>
              <div className={`alert ${toast.type}`}>{toast.message}</div>
            </div>
          )}
          <AuthView onLoginSuccess={setUser} notify={notify} />
        </>
      ) : (
        <>
          <nav className="mobile-nav">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`btn btn-sm ${view === item.id ? "btn-primary" : ""}`}
                onClick={() => handleNavigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="app-shell">
            <aside className="sidebar">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  className={`nav-btn ${view === item.id ? "active" : ""}`}
                  onClick={() => handleNavigate(item.id)}
                >
                  {item.label}
                </button>
              ))}

              <div className="sidebar-footer">
                <div className="action-row">
                  <img className="avatar" src={user.avatar} alt={user.username} />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 500,
                        fontSize: "13px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {user.fullname}
                    </div>
                    <div className="muted">@{user.username}</div>
                  </div>
                </div>
              </div>
            </aside>

            <main className="main-content">
              {toast && <div className={`alert ${toast.type}`}>{toast.message}</div>}
              {renderMain()}
            </main>
          </div>

          {showUpload && (
            <UploadModal
              onClose={() => setShowUpload(false)}
              onUploaded={() => {
                if (view === "home") loadFeedVideos()
                else handleNavigate("home")
              }}
              notify={notify}
            />
          )}
        </>
      )}
    </div>
  )
}
