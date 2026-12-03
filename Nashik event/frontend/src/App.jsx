import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Compass, LoaderCircle, MapPin, Menu, Search, Sparkles, TicketCheck, Users, X } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const USER_ID = import.meta.env.VITE_USER_ID;
const headers = USER_ID ? { 'X-User-Id': USER_ID } : {};
const colors = ['lavender', 'peach', 'mint', 'blue'];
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
function eventPlace(event) { return event.location || event.venue || event.place || 'Location to be announced'; }
function eventType(event) {
  if (event.category || event.type) return event.category || event.type;
  const title = event.title || '';
  if (/\bai\b|artificial intelligence/i.test(title)) return 'AI';
  if (/robot/i.test(title)) return 'Robotics';
  if (/open source/i.test(title)) return 'Open Source';
  return 'Campus event';
}
function eventTime(date) { return date ? date.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }) : 'Time to be announced'; }

function App() {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(true);
  const [active, setActive] = useState('Explore Events');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All events');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registrationsError, setRegistrationsError] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState('');
  const [selected, setSelected] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const latestEventRequest = useRef(0);

  const loadEvents = useCallback(async (term = '') => {
    const requestId = ++latestEventRequest.current;
    setLoading(true); setError('');
    try {
      const result = await request(`/api/events${term ? `?search=${encodeURIComponent(term)}` : ''}`);
      if (requestId === latestEventRequest.current) setEvents(Array.isArray(result) ? result : []);
    } catch (e) {
      if (requestId === latestEventRequest.current) { setEvents([]); setError(e.message); }
    } finally {
      if (requestId === latestEventRequest.current) setLoading(false);
    }
  }, []);
  const loadRegistrations = useCallback(async () => {
    setRegistrationsLoading(true); setRegistrationsError('');
    try {
      const result = await request('/api/me/registrations');
      setRegistrations(Array.isArray(result) ? result : []);
    } catch (e) { setRegistrationsError(e.message); }
    finally { setRegistrationsLoading(false); }
  }, []);
  useEffect(() => { loadRegistrations(); }, [loadRegistrations]);
  useEffect(() => { const t = setTimeout(() => loadEvents(query.trim()), 300); return () => clearTimeout(t); }, [query, loadEvents]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const categories = useMemo(() => ['All events', ...new Set(events.map(eventType))], [events]);
  const shown = useMemo(() => events.filter(event => category === 'All events' || eventType(event) === category), [events, category]);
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
        <section className="events-section" id="events"><div className="section-heading"><div><span className="eyebrow muted">CAMPUSCONNECT</span><h1>Find your next campus experience.</h1><p>Discover upcoming events and save your seat.</p></div><div className="event-count"><span>{events.length.toString().padStart(2, '0')}</span> events to explore</div></div>
          <div className="toolbar"><div className="filters" role="group" aria-label="Filter events by category">{categories.map(c => <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)} className={category === c ? 'filter-chip selected' : 'filter-chip'}>{c}</button>)}</div><label className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find your thing…" aria-label="Search events"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}</label></div>
          {error && <ErrorBanner message={error} retry={() => loadEvents(query.trim())}/>}
          {loading ? <div className="loading-state"><LoaderCircle className="spin"/><span>Finding the good stuff…</span></div> : shown.length ? <div className="event-grid">{shown.map((event, i) => <EventCard key={event.id} event={event} index={i} registered={registeredIds.has(event.id)} onOpen={() => openEvent(event)}/>)}</div> : <EmptyState search={query} onReset={() => { setQuery(''); setCategory('All events'); }}/ >}
        </section>
      </> : <section className="registrations-page"><div className="section-heading"><div><span className="eyebrow muted">YOUR UPCOMING PLANS</span><h2>My Registrations</h2><p>All the good things you’ve said yes to.</p></div><div className="event-count"><span>{registrations.length.toString().padStart(2, '0')}</span> saved for you</div></div>{registrationsError && <ErrorBanner message={registrationsError} retry={loadRegistrations}/ >}{registrationsLoading ? <div className="loading-state"><LoaderCircle className="spin"/><span>Loading your registrations…</span></div> : registrationsError ? null : registrations.length ? <div className="registration-list">{registrations.map(r => { const event = r.events || { id: r.event_id, title: 'Campus event' }; const date = shortDate(eventDate(event)); return <button className="registration-row" key={r.id} onClick={() => event.id && openEvent(event)}><span className="registration-event"><strong>{event.title}</strong><span>{date?.full || 'Date to be announced'} · {eventPlace(event)}</span></span><span className="registered-mark"><Check size={14}/> Registered</span></button>; })}</div> : <EmptyState registrations onExplore={() => navigate('Explore Events')}/>}</section>}
      <footer className="footer"><span className="footer-brand"><Sparkles size={15}/> campusconnect</span><span>Good things happen when we show up.</span><span>Made for campus life <span className="heart">♥</span></span></footer>
    </main>
    {selected && <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && setSelected(null)}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><button className="modal-close icon-button" onClick={() => setSelected(null)} aria-label="Close"><X/></button><div className={`detail-art ${colors[(events.findIndex(e => e.id === selected.event.id) + 4) % 4]}`}><span className="detail-art-mark">✳</span><span className="detail-art-label">CAMPUSCONNECT PRESENTS</span><h2>{selected.event.title}</h2></div><div className="detail-body"><span className="eyebrow muted">{eventType(selected.event).toUpperCase()}</span><h2 id="detail-title">{selected.event.title}</h2><p className="detail-description">{selected.details?.description || selected.event.description || 'Details for this event have not been added yet.'}</p><div className="detail-facts"><span><CalendarDays/>{shortDate(eventDate(selected.event))?.full || 'Date to be announced'}</span><span><Clock3/>{eventTime(eventDate(selected.event))}</span><span><MapPin/>{eventPlace(selected.event)}</span><span><Users/>{selected.details ? `${selected.details.seats_left} seats left` : selected.event.capacity ? `${selected.event.capacity} seats` : 'Open to campus'}</span></div>{selected.error && <p className="inline-error">{selected.error}</p>}<button className="primary-button full-button" disabled={selected.loading || busy === selected.event.id || selected.event.status !== 'open' || registeredIds.has(selected.event.id)} onClick={() => register(selected.event)}>{busy === selected.event.id ? <><LoaderCircle className="spin"/> Saving your spot…</> : registeredIds.has(selected.event.id) ? <><Check/> You’re registered</> : selected.event.status !== 'open' ? 'Registration closed' : <>{selected.loading ? 'Loading event…' : 'Count me in'} <ArrowRight/></>}</button><span className="modal-note"><Sparkles size={14}/> Good plans look good on you.</span></div></section></div>}
    {toast && <div className="toast" role="status"><span className="toast-check"><Check size={16}/></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss"><X size={15}/></button></div>}
  </div>;
}

function EventCard({ event, index, registered, onOpen }) {
  const date = eventDate(event); const d = shortDate(date); const color = colors[index % colors.length]; const status = event.status || 'open';
  return <article className="event-card"><button className={`event-art ${color}`} onClick={onOpen} aria-label={`View ${event.title}`}><div className="event-art-shapes"><span className="shape-circle"/><span className="shape-star">✳</span><span className="shape-blob"/></div><span className="art-type">{eventType(event)}</span><span className="art-title">{event.title}</span><span className="art-artists">CAMPUSCONNECT&nbsp; · &nbsp;NASHIK</span>{d && <span className="date-sticker"><b>{d.month}</b><strong>{d.day}</strong></span>}</button><div className="event-card-content"><div className="card-meta"><span className="category-label"><span className={`category-dot ${color}`}/>{eventType(event)}</span><span className={status === 'open' ? 'status-label' : 'status-label closed'}><i/>{status === 'open' ? 'Open' : 'Closed'}</span></div><button className="event-title" onClick={onOpen}>{event.title}</button><div className="event-subtitle"><MapPin size={14}/><span>{eventPlace(event)}</span></div><div className="card-bottom"><span className="capacity"><Users size={14}/>{event.capacity ? `${event.capacity} spots` : 'Capacity not specified'}</span>{registered ? <span className="registered-mark"><Check size={14}/> You’re in</span> : <button className="text-button" onClick={onOpen}>Details <ArrowRight size={15}/></button>}</div></div></article>;
}
function EmptyState({ search, registrations, onReset, onExplore }) { return <div className="empty-state"><span className="empty-icon">{registrations ? '✳' : '⌕'}</span><h3>{registrations ? 'Your calendar is wide open.' : search ? 'Nothing on the calendar yet.' : 'A little quiet around here.'}</h3><p>{registrations ? 'Find something that sounds like you and save your spot.' : search ? 'Try another search and see what turns up.' : 'Check back soon. The next good thing is just around the corner.'}</p>{registrations ? <button className="primary-button" onClick={onExplore}>Explore events <ArrowRight size={16}/></button> : search && <button className="secondary-button" onClick={onReset}>Clear search</button>}</div>; }
function ErrorBanner({ message, retry }) { return <div className="error-banner"><span>{message}</span><button onClick={retry}>Try again</button></div>; }

export default App;
