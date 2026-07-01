import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'
import './App.css'

type Post = {
  id: string
  user_id: string
  username: string
  content: string
  created_at: string
}

function AuthForm() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: username || email.split('@')[0] } },
      })
      if (error) setError(error.message)
      else setMessage('確認メールを送信しました。メール内のリンクを開いてログインしてください。')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="auth-card">
      <h1>つぶやき</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        {mode === 'signup' && (
          <input
            type="text"
            placeholder="ユーザー名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        )}
        <input
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="パスワード"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <button type="submit" disabled={loading}>
          {mode === 'login' ? 'ログイン' : 'サインアップ'}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {message && <p className="message">{message}</p>}
      <button
        className="link-button"
        onClick={() => {
          setMode(mode === 'login' ? 'signup' : 'login')
          setError(null)
          setMessage(null)
        }}
      >
        {mode === 'login' ? 'アカウントを作成する' : 'ログインはこちら'}
      </button>
    </div>
  )
}

function Timeline({ session }: { session: Session }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const fetchPosts = async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)
      if (!isMounted) return
      if (error) setError(error.message)
      else setPosts(data ?? [])
    }

    fetchPosts()

    return () => {
      isMounted = false
    }
  }, [])

  const handlePost = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return
    setPosting(true)
    setError(null)

    const username =
      (session.user.user_metadata?.username as string | undefined) ??
      session.user.email?.split('@')[0] ??
      '名無し'

    const { data, error } = await supabase
      .from('posts')
      .insert({ user_id: session.user.id, username, content: trimmed })
      .select()
      .single()

    if (error) setError(error.message)
    else {
      setPosts((current) => [data as Post, ...current])
      setContent('')
    }
    setPosting(false)
  }

  return (
    <div className="timeline-page">
      <header className="top-bar">
        <h1>つぶやき</h1>
        <button className="link-button" onClick={() => supabase.auth.signOut()}>
          ログアウト
        </button>
      </header>

      <form onSubmit={handlePost} className="post-form">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="いまどうしてる?"
          maxLength={140}
          rows={3}
        />
        <div className="post-form-footer">
          <span>{content.length} / 140</span>
          <button type="submit" disabled={posting || !content.trim()}>
            つぶやく
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.id} className="post-item">
            <div className="post-username">@{post.username}</div>
            <div className="post-content">{post.content}</div>
            <div className="post-time">
              {new Date(post.created_at).toLocaleString('ja-JP')}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) return null

  return (
    <div className="app-shell">
      {session ? <Timeline session={session} /> : <AuthForm />}
    </div>
  )
}

export default App
