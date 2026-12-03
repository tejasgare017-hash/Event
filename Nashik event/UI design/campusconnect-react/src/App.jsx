import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Compass, LoaderCircle, MapPin, Menu, Search, Sparkles, TicketCheck, Users, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const USER_ID = import.meta.env.VITE_USER_ID;
const headers = USER_ID ? { 'X-User-Id': USER_ID } : {};
const colors = ['lavender', 'peach', 'mint', 'blue'];
const descriptions = [
  'Meet curious minds, share bold ideas, and build something that matters.',
  'Learn practical skills from people who love what they do.',
  'Find your community, make something together, and leave inspired.',
  'A fresh perspective, new connections, and a great campus evening.'
];

async function request(path, options = {}) {
  let response;
  try { response = await fetch(`${API}${path}`, { ...options, headers: { ...headers, ...options.headers } }); }
  catch { throw new Error(`Could not reach the CampusConnect API at ${API}. Start the backend and check VITE_API_URL.`); }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const message = detail === 'DUPLICATE_REGISTRATION' ? 'You’re already registered for this event.' : detail === 'EVENT_FULL' ? 'This event has just filled up.' : typeof detail === 'string' ? detail : 'Something went wrong. Please try again.';
    throw new Error(message);
  }
  return data;
}

function eventDate(event) {
  const raw = event.starts_at || event.start_time || event.event_date || event.date;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}
function shortDate(date) { return date ? { month: date.toLocaleDateString('en', { month: 'short' }).toUpperCase(), day: date.toLocaleDateString('en', { day: '2-digit' }), full: date.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }) } : null; }
function eventPlace(event) { return event.location || event.venue || event.place || 'Campus venue'; }
function eventType(event, i) { return event.category || event.type || ['Community', 'Workshop', 'Campus life', 'Technology'][i % 4]; }
function eventTime(date) { return date ? date.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }) : 'Time to be announced'; }

function App() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [active, setActive] = useState('Explore Events');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All events');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState('');
  const [selected, setSelected] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);

  const loadEvents = useCallback(async (term = '') => {
    setLoading(true); setError('');
    try { setEvents(await request(`/api/events${term ? `?search=${encodeURIComponent(term)}` : ''}`)); }
    catch (e) { setEvents([]); setError(e.message); }
    finally { setLoading(false); }
  }, []);
  const loadRegistrations = useCallback(async () => {
    try { setRegistrations(await request('/api/me/registrations')); }
    catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { loadEvents(); loadRegistrations(); }, [loadEvents, loadRegistrations]);
  useEffect(() => { const t = setTimeout(() => loadEvents(query.trim()), 300); return () => clearTimeout(t); }, [query, loadEvents]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const categories = useMemo(() => ['All events', ...new Set(events.map((event, i) => eventType(event, i)))], [events]);
  const shown = useMemo(() => events.filter((event, i) => category === 'All events' || eventType(event, i) === category), [events, category]);
  const registeredIds = new Set(registrations.map(r => r.events?.id || r.event_id).filter(Boolean));

  async function openEvent(event) {
    setSelected({ event, loading: true, details: null });
    try { const details = await request(`/api/events/${event.id}`); setSelected({ event, loading: false, details }); }
    catch (e) { setSelected({ event, loading: false, details: null, error: e.message }); }
  }
  async function register(event) {
    setBusy(event.id); setError('');
    try { await request('/api/registrations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event_id: event.id }) }); setToast('You’re on the list! Your spot is confirmed.'); await Promise.all([loadEvents(query.trim()), loadRegistrations()]); if (selected?.event.id === event.id) openEvent(event); }
    catch (e) { setToast(e.message); }
    finally { setBusy(''); }
  }
  function navigate(name) { setActive(name); setMobileNav(false); if (name === 'Explore Events') loadEvents(query.trim()); else loadRegistrations(); }

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#home" onClick={e => { e.preventDefault(); navigate('Explore Events'); }}><span className="brand-mark"><Sparkles size={19} strokeWidth={2.3}/></span><span>campus<span className="brand-accent">connect</span></span></a>
      <button className="mobile-toggle icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X/> : <Menu/>}</button>
      <nav className={mobileNav ? 'nav-links open' : 'nav-links'}><button className={active === 'Explore Events' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('Explore Events')}><Compass size={17}/>Explore Events</button><button className={active === 'My Registrations' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('My Registrations')}><TicketCheck size={17}/>My Registrations{registrations.length > 0 && <span className="nav-count">{registrations.length}</span>}</button></nav>
      <div className="profile-pill"><span className="avatar">S</span><span>Student</span><ChevronDown size={15}/></div>
    </header>
    <main className="main-content">
      <div className="breadcrumb"><span>CampusConnect</span><span className="crumb-slash">/</span><strong>{active}</strong></div>
      {active === 'Explore Events' ? <>
        <section className="hero"><div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/>YOUR CAMPUS, YOUR COMMUNITY</span><h1>Find your next<br/><span>campus experience.</span></h1><p>Big ideas, new friends, and memories in the making.<br className="desktop-break"/> It all starts with showing up.</p><a className="hero-link" href="#events" onClick={e => { e.preventDefault(); document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore events <ArrowRight size={17}/></a></div><div className="hero-art" aria-hidden="true"><div className="sun-orb"/><span className="sparkle s1">✳</span><span className="sparkle s2">✦</span><div className="art-card card-back"><span>GOOD THINGS</span><strong>happen<br/>together</strong><div className="face-row"><i>☺</i><i>✺</i><i>◉</i><b>+12</b></div></div><div className="art-card card-front"><span className="mini-tag">YOU’RE INVITED</span><div className="art-event-title">Ideas grow<br/><em>here.</em></div><div className="art-event-meta"><span>✳ &nbsp;Campus collective</span><span>↗ &nbsp;See what’s on</span></div></div><div className="art-caption"><div className="caption-avatars"><b>J</b><b>M</b><b>A</b></div><span>made for <strong>you</strong></span></div></div></section>
        <section className="events-section" id="events"><div className="section-heading"><div><span className="eyebrow muted">A LITTLE SOMETHING FOR EVERYONE</span><h2>What’s happening</h2><p>Make room in your calendar for something good.</p></div><div className="event-count"><span>{events.length.toString().padStart(2, '0')}</span> events to explore</div></div>
          <div className="toolbar"><div className="filters">{categories.map(c => <button key={c} onClick={() => setCategory(c)} className={category === c ? 'filter-chip selected' : 'filter-chip'}>{c}</button>)}</div><label className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find your thing…" aria-label="Search events"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}</label></div>
          {error && <ErrorBanner message={error} retry={() => loadEvents(query.trim())}/>}
          {loading ? <div className="loading-state"><LoaderCircle className="spin"/><span>Finding the good stuff…</span></div> : shown.length ? <div className="event-grid">{shown.map((event, i) => <EventCard key={event.id} event={event} index={i} registered={registeredIds.has(event.id)} onOpen={() => openEvent(event)}/>)}</div> : <EmptyState search={query} onReset={() => { setQuery(''); setCategory('All events'); }}/ >}
        </section>
      </> : <section className="registrations-page"><div className="section-heading"><div><span className="eyebrow muted">YOUR UPCOMING PLANS</span><h2>My Registrations</h2><p>All the good things you’ve said yes to.</p></div><div className="event-count"><span>{registrations.length.toString().padStart(2, '0')}</span> saved for you</div></div>{error && <ErrorBanner message={error} retry={loadRegistrations}/ >}{registrations.length ? <div className="event-grid">{registrations.map((r, i) => <EventCard key={r.id} event={r.events || { id: r.event_id, title: 'Campus event' }} index={i} registered onOpen={() => r.events?.id && openEvent(r.events)}/>)}</div> : <EmptyState registrations onExplore={() => navigate('Explore Events')}/>}</section>}
      <footer className="footer"><span className="footer-brand"><Sparkles size={15}/> campusconnect</span><span>Good things happen when we show up.</span><span>Made for campus life <span className="heart">♥</span></span></footer>
    </main>
    {selected && <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close icon-button" onClick={() => setSelected(null)} aria-label="Close"><X/></button><div className={`detail-art ${colors[(events.findIndex(e => e.id === selected.event.id) + 4) % 4]}`}><span className="detail-art-mark">✳</span><span className="detail-art-label">CAMPUSCONNECT PRESENTS</span><h2>{selected.event.title}</h2></div><div className="detail-body"><span className="eyebrow muted">{eventType(selected.event, 0).toUpperCase()}</span><h2 id="detail-title">{selected.event.title}</h2><p className="detail-description">{selected.details?.description || selected.event.description || descriptions[0]}</p><div className="detail-facts"><span><CalendarDays/>{shortDate(eventDate(selected.event))?.full || 'Date to be announced'}</span><span><Clock3/>{eventTime(eventDate(selected.event))}</span><span><MapPin/>{eventPlace(selected.event)}</span><span><Users/>{selected.details ? `${selected.details.seats_left} seats left` : selected.event.capacity ? `${selected.event.capacity} seats` : 'Open to campus'}</span></div>{selected.error && <p className="inline-error">{selected.error}</p>}<button className="primary-button full-button" disabled={selected.loading || busy === selected.event.id || selected.event.status !== 'open' || registeredIds.has(selected.event.id)} onClick={() => register(selected.event)}>{busy === selected.event.id ? <><LoaderCircle className="spin"/> Saving your spot…</> : registeredIds.has(selected.event.id) ? <><Check/> You’re registered</> : selected.event.status !== 'open' ? 'Registration closed' : <>{selected.loading ? 'Loading event…' : 'Count me in'} <ArrowRight/></>}</button><span className="modal-note"><Sparkles size={14}/> Good plans look good on you.</span></div></section></div>}
    {toast && <div className="toast" role="status"><span className="toast-check"><Check size={16}/></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15}/></button></div>}
  </div>;
}

function EventCard({ event, index, registered, onOpen }) {
  const date = eventDate(event); const d = shortDate(date); const color = colors[index % colors.length]; const status = event.status || 'open';
  return <article className="event-card"><button className={`event-art ${color}`} onClick={onOpen} aria-label={`View ${event.title}`}><div className="event-art-shapes"><span className="shape-circle"/><span className="shape-star">✳</span><span className="shape-blob"/></div><span className="art-type">{eventType(event, index)}</span><span className="art-title">{event.title}</span><span className="art-artists">CAMPUSCONNECT&nbsp; · &nbsp;NASHIK</span>{d && <span className="date-sticker"><b>{d.month}</b><strong>{d.day}</strong></span>}</button><div className="event-card-content"><div className="card-meta"><span className="category-label"><span className={`category-dot ${color}`}/>{eventType(event, index)}</span><span className={status === 'open' ? 'status-label' : 'status-label closed'}><i/>{status === 'open' ? 'Open' : 'Closed'}</span></div><button className="event-title" onClick={onOpen}>{event.title}</button><div className="event-subtitle"><MapPin size={14}/><span>{eventPlace(event)}</span></div><div className="card-bottom"><span className="capacity"><Users size={14}/>{event.capacity ? `${event.capacity} spots` : 'Everyone welcome'}</span>{registered ? <span className="registered-mark"><Check size={14}/> You’re in</span> : <button className="text-button" onClick={onOpen}>Details <ArrowRight size={15}/></button>}</div></div></article>;
}
function EmptyState({ search, registrations, onReset, onExplore }) { return <div className="empty-state"><span className="empty-icon">{registrations ? '✳' : '⌕'}</span><h3>{registrations ? 'Your calendar is wide open.' : search ? 'Nothing on the calendar yet.' : 'A little quiet around here.'}</h3><p>{registrations ? 'Find something that sounds like you and save your spot.' : search ? 'Try another search and see what turns up.' : 'Check back soon. The next good thing is just around the corner.'}</p>{registrations ? <button className="primary-button" onClick={onExplore}>Explore events <ArrowRight size={16}/></button> : search && <button className="secondary-button" onClick={onReset}>Clear search</button>}</div>; }
function ErrorBanner({ message, retry }) { return <div className="error-banner"><span>{message}</span><button onClick={retry}>Try again</button></div>; }

export default App;
