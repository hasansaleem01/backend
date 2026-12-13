const API_BASE = import.meta.env.VITE_API_URL || "/api/v1"

const TOKEN_KEY = "vt_access_token"
const REFRESH_KEY = "vt_refresh_token"

export const tokenStore = {
  getAccess: () => localStorage.getItem(TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set(accessToken, refreshToken) {
    if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken)
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
  }
}

let refreshPromise = null

async function refreshTokens() {
  if (refreshPromise) return refreshPromise

  const refreshToken = tokenStore.getRefresh()
  refreshPromise = (async () => {
    const res = await fetch(`${API_BASE}/users/refresh-token`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(refreshToken ? { refreshToken } : {})
    })

    if (!res.ok) {
      tokenStore.clear()
      throw new Error("Session expired")
    }

    const payload = await res.json()
    const { accessToken, refreshToken: nextRefresh } = payload?.data || {}
    tokenStore.set(accessToken, nextRefresh)
    return accessToken
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

async function request(path, options = {}, retried = false) {
  const { body, headers = {}, ...rest } = options
  const isFormData = body instanceof FormData
  const accessToken = tokenStore.getAccess()

  const finalHeaders = {
    ...(isFormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...headers
  }

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: finalHeaders,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    ...rest
  })

  if (
    res.status === 401 &&
    !retried &&
    !path.startsWith("/users/login") &&
    !path.startsWith("/users/register") &&
    !path.startsWith("/users/refresh-token") &&
    tokenStore.getRefresh()
  ) {
    try {
      await refreshTokens()
      return request(path, options, true)
    } catch {
      // Fall through and surface original 401 error
    }
  }

  const contentType = res.headers.get("content-type") || ""
  const data = contentType.includes("application/json") ? await res.json() : null

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`)
    error.status = res.status
    throw error
  }

  return data
}

export const healthApi = {
  check: () => request("/healthcheck")
}

export const authApi = {
  register: (formData) => request("/users/register", { method: "POST", body: formData }),
  login: async (credentials) => {
    const res = await request("/users/login", { method: "POST", body: credentials })
    tokenStore.set(res?.data?.accessToken, res?.data?.refreshToken)
    return res
  },
  logout: async () => {
    try {
      return await request("/users/logout", { method: "POST" })
    } finally {
      tokenStore.clear()
    }
  },
  getCurrentUser: () => request("/users/current-user"),
  updateAccount: (data) => request("/users/update-account", { method: "PATCH", body: data }),
  changePassword: (data) => request("/users/change-password", { method: "POST", body: data }),
  updateAvatar: (formData) => request("/users/avatar", { method: "PATCH", body: formData }),
  updateCoverImage: (formData) => request("/users/cover-image", { method: "PATCH", body: formData }),
  getChannelProfile: (username) => request(`/users/channel/${encodeURIComponent(username)}`),
  getWatchHistory: () => request("/users/history")
}

export const videoApi = {
  getAll: (params = {}) => {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") search.set(k, v)
    })
    const qs = search.toString()
    return request(`/videos${qs ? `?${qs}` : ""}`)
  },
  getById: (videoId) => request(`/videos/${videoId}`),
  publish: (formData) => request("/videos", { method: "POST", body: formData }),
  update: (videoId, formData) => request(`/videos/${videoId}`, { method: "PATCH", body: formData }),
  remove: (videoId) => request(`/videos/${videoId}`, { method: "DELETE" }),
  togglePublish: (videoId) => request(`/videos/toggle/publish/${videoId}`, { method: "PATCH" })
}

export const commentApi = {
  getByVideo: (videoId, page = 1, limit = 20) =>
    request(`/comments/${videoId}?page=${page}&limit=${limit}`),
  add: (videoId, content) => request(`/comments/${videoId}`, { method: "POST", body: { content } }),
  update: (commentId, content) =>
    request(`/comments/c/${commentId}`, { method: "PATCH", body: { content } }),
  remove: (commentId) => request(`/comments/c/${commentId}`, { method: "DELETE" })
}

export const likeApi = {
  toggleVideo: (videoId) => request(`/likes/toggle/v/${videoId}`, { method: "POST" }),
  toggleComment: (commentId) => request(`/likes/toggle/c/${commentId}`, { method: "POST" }),
  toggleTweet: (tweetId) => request(`/likes/toggle/t/${tweetId}`, { method: "POST" }),
  getLikedVideos: () => request("/likes/videos")
}

export const subscriptionApi = {
  toggle: (channelId) => request(`/subscriptions/c/${channelId}`, { method: "POST" }),
  getChannelSubscribers: (channelId) => request(`/subscriptions/c/${channelId}`),
  getSubscribedChannels: (subscriberId) => request(`/subscriptions/u/${subscriberId}`)
}

export const tweetApi = {
  create: (content) => request("/tweets", { method: "POST", body: { content } }),
  getUserTweets: (userId) => request(`/tweets/user/${userId}`),
  update: (tweetId, content) => request(`/tweets/${tweetId}`, { method: "PATCH", body: { content } }),
  remove: (tweetId) => request(`/tweets/${tweetId}`, { method: "DELETE" })
}

export const playlistApi = {
  create: (data) => request("/playlist", { method: "POST", body: data }),
  getUserPlaylists: (userId) => request(`/playlist/user/${userId}`),
  getById: (playlistId) => request(`/playlist/${playlistId}`),
  addVideo: (videoId, playlistId) =>
    request(`/playlist/add/${videoId}/${playlistId}`, { method: "PATCH" }),
  removeVideo: (videoId, playlistId) =>
    request(`/playlist/remove/${videoId}/${playlistId}`, { method: "PATCH" }),
  update: (playlistId, data) => request(`/playlist/${playlistId}`, { method: "PATCH", body: data }),
  remove: (playlistId) => request(`/playlist/${playlistId}`, { method: "DELETE" })
}

export const dashboardApi = {
  getStats: () => request("/dashboard/stats"),
  getVideos: () => request("/dashboard/videos")
}
