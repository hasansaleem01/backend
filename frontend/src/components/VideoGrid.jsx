export function formatDuration(seconds = 0) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, "0")}`
}

export function formatDate(dateStr) {
  if (!dateStr) return ""
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  })
}

export default function VideoGrid({ videos, onSelectVideo, onSelectChannel, emptyMessage }) {
  if (!videos?.length) {
    return <div className="empty-state">{emptyMessage || "No videos found."}</div>
  }

  return (
    <div className="video-grid">
      {videos.map((video) => (
        <article
          key={video._id}
          className="video-card"
          onClick={() => onSelectVideo(video._id)}
        >
          <div className="thumb-wrap">
            <img src={video.thumbnail} alt={video.title} loading="lazy" />
            <span className="duration-badge">{formatDuration(video.duration)}</span>
          </div>
          <div className="video-card-body">
            {video.owner?.avatar && (
              <img
                className="avatar"
                src={video.owner.avatar}
                alt={video.owner.username || "Creator"}
                onClick={(e) => {
                  if (video.owner?.username && onSelectChannel) {
                    e.stopPropagation()
                    onSelectChannel(video.owner.username)
                  }
                }}
              />
            )}
            <div className="video-meta">
              <h3 className="video-title">{video.title}</h3>
              {video.owner?.username && (
                <span
                  className="link-subtle"
                  onClick={(e) => {
                    if (onSelectChannel) {
                      e.stopPropagation()
                      onSelectChannel(video.owner.username)
                    }
                  }}
                >
                  @{video.owner.username}
                </span>
              )}
              <span className="muted">
                {video.views ?? 0} views{video.createdAt ? ` · ${formatDate(video.createdAt)}` : ""}
              </span>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
