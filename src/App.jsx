import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Search, Play, ChevronRight, ArrowLeft, Clapperboard, Tv, CalendarDays, Layers3, Menu, X, AlertCircle, RefreshCw } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_BASE || 'https://anime-scraper.gogoapi2024.workers.dev'

function getSlug(item) {
  return item?.slug || String(item?.link || '').split('/').filter(Boolean).pop() || ''
}
function getTitle(item) {
  return item?.title || item?.name || 'Untitled Anime'
}
function getImage(item) {
  return item?.image || item?.poster || item?.thumbnail || ''
}
async function api(path) {
  const response = await fetch(`${API_BASE}${path}`)
  if (!response.ok) throw new Error(`API request failed (${response.status})`)
  return response.json()
}
function Header() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  function submit(e) {
    e.preventDefault()
    navigate(`/?q=${encodeURIComponent(query.trim())}#catalog`)
    setOpen(false)
  }
  return <header className="topbar">
    <div className="nav-wrap">
      <Link className="brand" to="/" onClick={() => setOpen(false)}><span className="brand-mark"><Play size={17} fill="currentColor" /></span><span>ANIME<span className="brand-accent">VERSE</span></span></Link>
      <nav className={open ? 'nav-links nav-open' : 'nav-links'}>
        <Link to="/" onClick={() => setOpen(false)}>Home</Link>
        <a href="/#catalog" onClick={() => setOpen(false)}>Explore</a>
        <a href="/#about" onClick={() => setOpen(false)}>About</a>
      </nav>
      <form className="nav-search" onSubmit={submit}><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search anime..." aria-label="Search anime"/><button type="submit">Search</button></form>
      <button className="mobile-menu" onClick={() => setOpen(v => !v)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
    </div>
  </header>
}
function Loading() { return <div className="state"><span className="loader"/><p>Loading anime universe...</p></div> }
function ErrorState({ message, retry }) { return <div className="state error-state"><AlertCircle size={30}/><h3>Could not load anime</h3><p>{message || 'Please check your connection and try again.'}</p>{retry && <button className="btn btn-outline" onClick={retry}><RefreshCw size={16}/> Try again</button>}</div> }
function AnimeCard({ anime }) {
  const slug = getSlug(anime)
  return <Link className="anime-card" to={slug ? `/anime/${slug}` : '#'} onClick={e => !slug && e.preventDefault()}>
    <div className="poster-wrap">{getImage(anime) ? <img src={getImage(anime)} alt={getTitle(anime)} loading="lazy"/> : <div className="poster-placeholder"><Clapperboard size={34}/></div>}<span className="poster-play"><Play size={18} fill="currentColor"/></span></div>
    <div className="card-info"><h3>{getTitle(anime)}</h3><span><Tv size={13}/> Anime series</span></div>
  </Link>
}
function Home() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState(new URLSearchParams(window.location.search).get('q') || '')
  async function load() {
    setLoading(true); setError('')
    try {
      const data = await api('/api/animes')
      const list = data.animes || data.results || data.data || []
      setItems(Array.isArray(list) ? list : [])
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    const onHash = () => setQuery(new URLSearchParams(window.location.search).get('q') || '')
    window.addEventListener('popstate', onHash)
    return () => window.removeEventListener('popstate', onHash)
  }, [])
  const filtered = useMemo(() => items.filter(x => getTitle(x).toLowerCase().includes(query.toLowerCase())), [items, query])
  return <>
    <section className="hero">
      <div className="hero-glow"/>
      <div className="hero-content"><div className="eyebrow"><span className="live-dot"/> YOUR NEXT ADVENTURE STARTS HERE</div><h1>Find your next<br/><span>anime obsession.</span></h1><p>Explore anime worlds, discover unforgettable stories and keep track of the episodes you love.</p><a className="btn btn-primary" href="#catalog">Explore anime <ChevronRight size={18}/></a><div className="hero-stats"><div><strong>{items.length || '—'}</strong><span>Titles available</span></div><div><strong>∞</strong><span>Stories to explore</span></div></div></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-card art-back"><span>ANIME</span><div className="art-sun"/></div><div className="art-card art-front"><div className="art-lines"/><div className="art-caption">DISCOVER<br/><b>NEW WORLDS</b></div></div><div className="floating-tag"><Play size={13} fill="currentColor"/> Start watching</div></div>
    </section>
    <main className="main-content" id="catalog">
      <div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Explore anime</h2><p>Pick a series and find your next favourite.</p></div><div className="catalog-count">{filtered.length} TITLES</div></div>
      <div className="catalog-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find an anime by name..."/></div>
      {loading ? <Loading/> : error ? <ErrorState message={error} retry={load}/> : filtered.length ? <div className="anime-grid">{filtered.map((anime, i) => <AnimeCard key={getSlug(anime) || i} anime={anime}/>)}</div> : <div className="empty"><Clapperboard size={30}/><h3>No anime found</h3><p>Try another title or clear your search.</p><button className="btn btn-outline" onClick={() => setQuery('')}>Clear search</button></div>}
    </main>
    <section className="about-strip" id="about"><div className="about-icon"><Layers3 size={24}/></div><div><h3>One place for your anime discoveries</h3><p>Browse series details and episode listings in a clean, easy-to-use experience.</p></div></section>
  </>
}
function AnimeDetail() {
  const { slug } = useParams()
  const [anime, setAnime] = useState(null)
  const [episodes, setEpisodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    Promise.all([api(`/api/anime/${encodeURIComponent(slug)}`), api(`/api/episodes/${encodeURIComponent(slug)}`)])
      .then(([detail, eps]) => { if (active) { setAnime(detail.anime || detail.data || detail); setEpisodes(eps.episodes || eps.data || []) } })
      .catch(e => active && setError(e.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [slug])
  if (loading) return <Loading/>
  if (error) return <main className="main-content"><ErrorState message={error}/></main>
  const data = anime || {}
  const title = getTitle(data)
  return <main className="detail-page">
    <Link to="/" className="back-link"><ArrowLeft size={16}/> Back to explore</Link>
    <section className="detail-hero">
      <div className="detail-poster">{getImage(data) ? <img src={getImage(data)} alt={title}/> : <div className="poster-placeholder"><Clapperboard size={42}/></div>}</div>
      <div className="detail-copy"><div className="eyebrow">ANIME DETAILS</div><h1>{title}</h1><p className="synopsis">{data.description || data.synopsis || 'Explore this anime series and browse its available episodes.'}</p><div className="meta-grid">{data.status && <div><span>Status</span><b>{data.status}</b></div>}{data.type && <div><span>Type</span><b>{data.type}</b></div>}{data.studio && <div><span>Studio</span><b>{data.studio}</b></div>}{data.released && <div><span>Released</span><b>{data.released}</b></div>}<div><span>Episodes</span><b>{episodes.length || data.totalEpisodes || '—'}</b></div></div>{Array.isArray(data.genres) && <div className="genre-list">{data.genres.slice(0,8).map(g => <span key={g}>{typeof g === 'string' ? g : g.name}</span>)}</div>}</div>
    </section>
    <section className="episodes-section"><div className="section-heading"><div><div className="eyebrow">CONTINUE THE STORY</div><h2>Episodes</h2><p>{episodes.length} episodes listed</p></div><div className="catalog-count"><CalendarDays size={14}/> EPISODE GUIDE</div></div>
      {episodes.length ? <div className="episode-list">{episodes.map((ep, i) => <a className="episode-row" key={ep.url || ep.link || i} href={ep.url || ep.link || '#'} target="_blank" rel="noreferrer"><span className="episode-number">{String(ep.epNum || ep.episode || i + 1).padStart(2,'0')}</span><span className="episode-title">{ep.title || `Episode ${ep.epNum || i + 1}`}</span><span className="episode-watch">Open episode <Play size={14}/></span></a>)}</div> : <div className="empty"><p>No episodes are currently available.</p></div>}
      <p className="source-note">Episode links open the source website in a new tab. Playback availability depends on the source provider.</p>
    </section>
  </main>
}
function NotFound() { return <main className="state"><h2>Page not found</h2><Link className="btn btn-primary" to="/">Return home</Link></main> }
export default function App() {
  return <div className="app-shell"><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/anime/:slug" element={<AnimeDetail/>}/><Route path="*" element={<NotFound/>}/></Routes><footer className="footer"><Link className="brand" to="/"><span className="brand-mark"><Play size={14} fill="currentColor"/></span><span>ANIME<span className="brand-accent">VERSE</span></span></Link><span>Discover stories. Explore worlds.</span><span>© {new Date().getFullYear()} AnimeVerse</span></footer></div>
}