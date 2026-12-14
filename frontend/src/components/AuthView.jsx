import { useState } from "react"
import { authApi } from "../api/client.js"
import { prepareSignupImages } from "../signupImages.js"

export default function AuthView({ onLoginSuccess, notify }) {
  const [mode, setMode] = useState("login")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Login fields
  const [identifier, setIdentifier] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Register fields
  const [fullname, setFullname] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [avatar, setAvatar] = useState(null)
  const [coverImage, setCoverImage] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const value = identifier.trim()
      const payload = value.includes("@")
        ? { email: value, password: loginPassword }
        : { username: value, password: loginPassword }
      const res = await authApi.login(payload)
      onLoginSuccess(res.data.user)
      notify("Signed in successfully", "success")
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError("")
    if (!avatar) {
      setError("Please select an avatar image")
      return
    }
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("fullname", fullname.trim())
      formData.append("username", username.trim())
      formData.append("email", email.trim())
      formData.append("password", password)
      const [avatarFile, coverFile] = await prepareSignupImages(avatar, coverImage)
      formData.append("avatar", avatarFile)
      if (coverFile) {
        formData.append("coverImage", coverFile)
      }
      await authApi.register(formData)
      notify("Account created. Please sign in.", "success")
      setIdentifier(username.trim())
      setLoginPassword("")
      setMode("login")
    } catch (err) {
      if (err.status === 413) {
        setError("Signup request too large. Try smaller images or remove the cover image.")
      } else if (err.status === 504 || err.status === 408) {
        setError("Signup timed out. Try signing in before submitting again.")
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div>
          <h1 className="page-title">Welcome to VideoTube</h1>
          <p className="page-subtitle">Minimalist dark video platform</p>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login")
              setError("")
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register")
              setError("")
            }}
          >
            Create Account
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}

        {mode === "login" ? (
          <form className="stack" onSubmit={handleLogin}>
            <div className="field">
              <label>Username or Email</label>
              <input
                className="input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="username or email"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form className="stack" onSubmit={handleRegister}>
            <div className="field">
              <label>Full Name</label>
              <input
                className="input"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                placeholder="Hasan Saleem"
                required
              />
            </div>
            <div className="field">
              <label>Username</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="hasan"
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
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <div className="field">
              <label>Avatar (required)</label>
              <input
                className="input"
                type="file"
                accept="image/*"
                onChange={(e) => setAvatar(e.target.files?.[0] || null)}
                required
              />
            </div>
            <div className="field">
              <label>Cover Image (optional)</label>
              <input
                className="input"
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
