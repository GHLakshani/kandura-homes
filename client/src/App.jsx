import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';
import { Photo, PhotoCount, Gallery } from './Photos.jsx';
import Icon from './Icons.jsx';

/* Cities, property types and agents come from GET /api/meta */
const MetaContext = createContext({ cities: [], types: [], agents: {} });
const useMeta = () => useContext(MetaContext);

/* ---------- helpers ---------- */
const nf = new Intl.NumberFormat('en-LK');
const short = n => (n >= 1e6 ? `${(n / 1e6).toFixed(n % 1e6 ? 1 : 0)}M` : nf.format(n));
export const fmtPrice = l =>
  l.priceUnit === 'perch' ? `LKR ${short(l.price)} / perch`
  : l.purpose === 'Rent' ? `LKR ${nf.format(l.price)} / month`
  : `LKR ${short(l.price)}`;
const totalValue = l => (l.priceUnit === 'perch' ? l.price * l.land : l.price);
const niceDate = s => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function load(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } }
function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage unavailable */ } }

function useHashRoute() {
  const read = () => (window.location.hash || '#home').slice(1);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
const go = r => { window.location.hash = r; };

const EMPTY_FILTERS = { q: '', purpose: 'Any', type: 'Any', city: 'Any', min: '', max: '', beds: 0, sort: 'newest' };

/* ---------- small pieces ---------- */
function Specs({ l }) {
  if (l.type === 'Land') return <span><Icon name="land" size={16} />{l.land} perches</span>;
  return (
    <>
      {l.beds > 0 && <span><Icon name="bed" size={16} />{l.beds} {l.beds === 1 ? 'bed' : 'beds'}</span>}
      <span><Icon name="bath" size={16} />{l.baths} {l.baths === 1 ? 'bath' : 'baths'}</span>
      <span><Icon name="area" size={16} />{nf.format(l.size)} sq ft</span>
    </>
  );
}

function Heart({ on, onClick }) {
  return (
    <button className={`heart ${on ? 'on' : ''}`} onClick={e => { e.stopPropagation(); onClick(); }} aria-pressed={on} aria-label={on ? 'Remove from saved' : 'Save property'}>
      <Icon name="heart" size={19} />
    </button>
  );
}

function Card({ l, saved, toggleSave }) {
  return (
    <article className="card" onClick={() => go(`property-${l.id}`)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && go(`property-${l.id}`)}>
      <div className="card-img">
        <Photo listing={l} />
        <div className="card-tags">
          <span className={`tag ${l.purpose === 'Rent' ? 'rent' : ''}`}>For {l.purpose.toLowerCase()}</span>
          {l.status !== 'Active' && <span className="tag status">{l.status}</span>}
        </div>
        <PhotoCount listing={l} />
        <Heart on={saved.includes(l.id)} onClick={() => toggleSave(l.id)} />
      </div>
      <div className="card-body">
        <p className="price">{fmtPrice(l)}</p>
        <h3>{l.title}</h3>
        <p className="loc"><Icon name="pin" size={15} />{l.city}<span className="type-pill">{l.type}</span></p>
        <p className="specs"><Specs l={l} /></p>
      </div>
    </article>
  );
}

function Logo() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="18" height="18"><path d="M5 15.5 16 6l11 9.5V27H19v-7h-6v7H5z" fill="currentColor" /></svg>
    </span>
  );
}

/* ---------- header / footer ---------- */
function useScrolled(px = 24) {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > px);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [px]);
  return s;
}

function Header({ route, savedCount, theme, toggleTheme, hasHero }) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();
  const overHero = hasHero && !scrolled && !open;
  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    if (!open) return;
    const esc = e => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);
  const link = (r, label, icon, badge) => (
    <a href={`#${r}`} className={route === r ? 'active' : ''} aria-current={route === r ? 'page' : undefined}>
      <Icon name={icon} size={17} />{label}{badge ? <span className="badge">{badge}</span> : null}
    </a>
  );
  return (
    <header className={`top ${overHero ? 'over-hero' : ''} ${scrolled ? 'scrolled' : ''} ${open ? 'menu-open' : ''}`}>
      <div className="top-inner">
        <a href="#home" className="logo" aria-label="Kandura Homes home">
          <Logo />
          <span>Kandura<b>Homes</b></span>
        </a>
        <nav className={open ? 'open' : ''} aria-label="Main">
          <div className="nav-links">
            {link('listings', 'Browse', 'grid')}
            {link('saved', 'Saved', 'heart', savedCount)}
            {link('admin', 'Dashboard', 'chart')}
          </div>
          <a href="#listings" className="btn small nav-cta">Find a home <Icon name="arrow" size={16} /></a>
        </nav>
        <button className="theme-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
        <button className={`menu-btn ${open ? 'x' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="foot">
      <div className="foot-inner">
        <div className="foot-brand">
          <p className="logo"><Logo /><span>Kandura<b>Homes</b></span></p>
          <p className="muted">Houses, apartments, villas and land across Sri Lanka, listed by local agents who know every street.</p>
        </div>
        <div>
          <p className="foot-h">Explore</p>
          <a href="#listings">All properties</a>
          <a href="#saved">Saved homes</a>
          <a href="#admin">Agent dashboard</a>
        </div>
        <div>
          <p className="foot-h">Visit</p>
          <p className="muted">42 Ward Place, Colombo 7<br />Mon–Sat, 9am–6pm</p>
        </div>
        <div>
          <p className="foot-h">Contact</p>
          <a href="mailto:hello@kandurahomes.lk"><Icon name="mail" size={15} /> hello@kandurahomes.lk</a>
          <a href="tel:+94115550100"><Icon name="phone" size={15} /> +94 11 555 0100</a>
        </div>
        <p className="demo-note">© {new Date().getFullYear()} Kandura Homes · Demo project: a fictional agency, all listings are sample data.</p>
      </div>
    </footer>
  );
}

/* ---------- pages ---------- */
function Home({ listings, saved, toggleSave, setFilters }) {
  const { cities: CITIES, types: TYPES, agents } = useMeta();
  const [q, setQ] = useState({ purpose: 'Sale', city: 'Any', type: 'Any' });
  const featured = listings.filter(l => l.featured && l.status === 'Active');
  const search = e => { e.preventDefault(); setFilters({ ...EMPTY_FILTERS, ...q }); go('listings'); };
  const hero = listings.find(l => l.id === 103) || listings[0];
  if (!hero) return <section className="band empty"><h2>No properties listed yet</h2><a className="btn" href="#admin">Add a listing</a></section>;
  const live = listings.filter(l => l.status !== 'Sold');
  const cityCards = CITIES.map(c => {
    const inCity = live.filter(l => l.city === c);
    return { c, n: inCity.length, img: (inCity.find(l => l.featured) || inCity[0] || listings.find(l => l.city === c))?.images?.[0] };
  }).filter(x => x.img);
  return (
    <>
      <section className="hero">
        <img className="hero-bg" src={hero.images?.[0]} alt="" />
        <div className="hero-shade" />
        <div className="hero-inner">
          <p className="eyebrow"><span className="dot" />{live.length} homes available across Sri Lanka</p>
          <h1>Find a home that<br />feels like <em>yours</em>.</h1>
          <p className="lead">Villas by the beach, apartments in Colombo and bungalows in the hills, listed by local agents who know every street.</p>
          <form className="search" onSubmit={search}>
            <div className="seg" role="radiogroup" aria-label="Buy or rent">
              {['Sale', 'Rent'].map(p => (
                <button type="button" key={p} role="radio" aria-checked={q.purpose === p} className={q.purpose === p ? 'on' : ''} onClick={() => setQ({ ...q, purpose: p })}>{p === 'Sale' ? 'Buy' : 'Rent'}</button>
              ))}
            </div>
            <div className="search-fields">
              <label><span><Icon name="pin" size={15} /> Location</span>
                <select id="hero-city" value={q.city} onChange={e => setQ({ ...q, city: e.target.value })}>
                  <option value="Any">Anywhere</option>{CITIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label><span><Icon name="home" size={15} /> Property type</span>
                <select id="hero-type" value={q.type} onChange={e => setQ({ ...q, type: e.target.value })}>
                  <option value="Any">All types</option>{TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </label>
              <button className="btn search-btn" type="submit"><Icon name="search" size={18} />Search</button>
            </div>
          </form>
          <dl className="hero-stats">
            <div><dt>Listings</dt><dd>{live.length}</dd></div>
            <div><dt>Cities</dt><dd>{CITIES.length}</dd></div>
            <div><dt>Local agents</dt><dd>{Object.keys(agents).length}</dd></div>
          </dl>
        </div>
        <button className="hero-feature" onClick={() => go(`property-${hero.id}`)}>
          <span className="hf-label">Featured</span>
          <b>{hero.title}</b>
          <span className="hf-price">{fmtPrice(hero)} <Icon name="arrow" size={16} /></span>
        </button>
      </section>

      <section className="band">
        <div className="section-head">
          <div>
            <p className="kicker">Hand-picked</p>
            <h2>Featured properties</h2>
          </div>
          <a href="#listings" className="link-arrow">View all {listings.length} listings <Icon name="arrow" size={16} /></a>
        </div>
        <div className="grid">{featured.map(l => <Card key={l.id} l={l} saved={saved} toggleSave={toggleSave} />)}</div>
      </section>

      <section className="band">
        <div className="section-head">
          <div>
            <p className="kicker">Explore</p>
            <h2>Browse by city</h2>
          </div>
        </div>
        <div className="city-row">
          {cityCards.map(({ c, n, img }) => (
            <button key={c} className="city" onClick={() => { setFilters({ ...EMPTY_FILTERS, city: c }); go('listings'); }}>
              <img src={img} alt="" loading="lazy" />
              <span className="city-txt"><b>{c}</b><span>{n} {n === 1 ? 'listing' : 'listings'}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="band steps">
        <div className="section-head">
          <div>
            <p className="kicker">Simple process</p>
            <h2>How it works</h2>
          </div>
        </div>
        <div className="three">
          <div className="step"><span className="step-ico"><Icon name="search" size={22} /></span><span className="step-n">01</span><h3>Search and filter</h3><p>Narrow down by city, type, price and bedrooms, and save the ones you like.</p></div>
          <div className="step"><span className="step-ico"><Icon name="chat" size={22} /></span><span className="step-n">02</span><h3>Enquire in one step</h3><p>Send the agent a message from any listing and get a viewing time back.</p></div>
          <div className="step"><span className="step-ico"><Icon name="calc" size={22} /></span><span className="step-n">03</span><h3>Plan the numbers</h3><p>Use the built-in loan calculator to see the monthly cost before you visit.</p></div>
        </div>
      </section>

      <section className="band cta-band">
        <div className="cta">
          <div>
            <h2>Selling or letting a property?</h2>
            <p>List it with Kandura Homes and reach buyers and tenants across Sri Lanka.</p>
          </div>
          <a href="#admin" className="btn light">List a property <Icon name="arrow" size={16} /></a>
        </div>
      </section>
    </>
  );
}

function Listings({ listings, filters, setFilters, saved, toggleSave }) {
  const { cities: CITIES, types: TYPES } = useMeta();
  const f = filters;
  const set = (k, v) => setFilters({ ...f, [k]: v });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Filtering and sorting run on the server: GET /api/listings?...
  // `listings` is a dependency so admin changes show up straight away.
  useEffect(() => {
    let live = true;
    setLoading(true);
    const t = setTimeout(() => {
      api.listings(f)
        .then(r => { if (live) { setResults(r); setError(''); } })
        .catch(e => live && setError(e.message))
        .finally(() => live && setLoading(false));
    }, 200);
    return () => { live = false; clearTimeout(t); };
  }, [f, listings]);
  const unit = f.purpose === 'Rent' ? 'LKR thousands / month' : f.purpose === 'Sale' ? 'LKR millions' : 'LKR M to buy, K/month to rent';

  return (
    <section className="band listings">
      <div className="page-head">
        <p className="kicker">Browse</p>
        <h1 className="page-title">{f.purpose === 'Rent' ? 'Properties for rent' : f.purpose === 'Sale' ? 'Properties for sale' : 'All properties'}</h1>
      </div>
      <div className="list-layout">
        <aside className="filters" aria-label="Filters">
          <p className="filters-h"><span><Icon name="search" size={17} /> Filters</span><button className="text-btn" onClick={() => setFilters(EMPTY_FILTERS)}>Reset</button></p>
          <label>Keyword<input id="f-q" value={f.q} onChange={e => set('q', e.target.value)} placeholder="e.g. pool, sea view" /></label>
          <label>Buy or rent
            <select id="f-purpose" value={f.purpose} onChange={e => set('purpose', e.target.value)}><option>Any</option><option value="Sale">Buy</option><option value="Rent">Rent</option></select>
          </label>
          <label>Type<select id="f-type" value={f.type} onChange={e => set('type', e.target.value)}><option>Any</option>{TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
          <label>City<select id="f-city" value={f.city} onChange={e => set('city', e.target.value)}><option>Any</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
          <fieldset>
            <legend>Price ({unit})</legend>
            <div className="pair">
              <input id="f-min" inputMode="numeric" value={f.min} onChange={e => set('min', e.target.value.replace(/\D/g, ''))} placeholder="Min" aria-label="Minimum price" />
              <input id="f-max" inputMode="numeric" value={f.max} onChange={e => set('max', e.target.value.replace(/\D/g, ''))} placeholder="Max" aria-label="Maximum price" />
            </div>
          </fieldset>
          <fieldset>
            <legend>Bedrooms</legend>
            <div className="chips">{[0, 2, 3, 4].map(b => <button key={b} className={f.beds === b ? 'on' : ''} onClick={() => set('beds', b)}>{b ? `${b}+` : 'Any'}</button>)}</div>
          </fieldset>
        </aside>
        <div>
          <div className="results-bar">
            <p aria-live="polite">{loading ? 'Searching…' : <><b>{results.length}</b> {results.length === 1 ? 'property' : 'properties'} found</>}</p>
            <label className="inline">Sort
              <select id="f-sort" value={f.sort} onChange={e => set('sort', e.target.value)}>
                <option value="newest">Newest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="size">Largest first</option>
              </select>
            </label>
          </div>
          {error ? <p className="error" role="alert">{error}</p>
            : loading && !results.length ? null
            : results.length
            ? <div className="grid">{results.map(l => <Card key={l.id} l={l} saved={saved} toggleSave={toggleSave} />)}</div>
            : <div className="empty"><span className="empty-ico"><Icon name="search" size={26} /></span><h3>No properties match those filters</h3><p>Try a wider price range or another city.</p><button className="btn" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button></div>}
        </div>
      </div>
    </section>
  );
}

function Mortgage({ price }) {
  const [down, setDown] = useState(30);
  const [rate, setRate] = useState(11.5);
  const [years, setYears] = useState(20);
  const loan = price * (1 - down / 100);
  const r = rate / 1200, n = years * 12;
  const monthly = r ? (loan * r) / (1 - (1 + r) ** -n) : loan / n;
  return (
    <div className="panel calc">
      <h3>Loan calculator</h3>
      <p className="big">LKR {nf.format(Math.round(monthly))}<small> / month</small></p>
      <p className="muted">Loan of LKR {short(Math.round(loan))} over {years} years</p>
      <label>Down payment: {down}%<input id="m-down" type="range" min="10" max="80" value={down} onChange={e => setDown(+e.target.value)} /></label>
      <label>Interest rate: {rate}%<input id="m-rate" type="range" min="6" max="18" step="0.25" value={rate} onChange={e => setRate(+e.target.value)} /></label>
      <label>Term: {years} years<input id="m-years" type="range" min="5" max="30" value={years} onChange={e => setYears(+e.target.value)} /></label>
      <p className="tiny">Estimate only. Rates vary by bank.</p>
    </div>
  );
}

function Enquiry({ l, onSend }) {
  const [form, setForm] = useState({ name: '', email: '', message: `Hi, I'm interested in "${l.title}". Is it available for a viewing?` });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const agent = useMeta().agents[l.agent] || { name: 'Kandura Homes', phone: '+94 11 555 0100' };
  const submit = async e => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) { setErr('Please add your name and a valid email.'); return; }
    setBusy(true);
    try {
      await onSend({ ...form, listingId: l.id });
      setSent(true); setErr('');
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="panel">
      <p className="panel-kicker">Listing agent</p>
      <div className="agent"><span className="avatar">{agent.name.split(' ').map(w => w[0]).join('')}</span><div><b>{agent.name}</b><p className="muted">Kandura Homes</p></div><a className="call" href={`tel:${agent.phone.replace(/\s/g, '')}`} aria-label={`Call ${agent.name}`}><Icon name="phone" size={18} /></a></div>
      {sent ? (
        <div className="sent"><span className="sent-ico"><Icon name="check" size={22} /></span><h3>Enquiry sent</h3><p>It has been saved on the server and appears in the agent dashboard.</p><a href="#admin" className="link-arrow">Open dashboard <Icon name="arrow" size={16} /></a></div>
      ) : (
        <form onSubmit={submit} noValidate>
          <label>Your name<input id="e-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input id="e-email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <label>Message<textarea id="e-msg" rows="4" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
          {err && <p className="error" role="alert">{err}</p>}
          <button className="btn wide" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
        </form>
      )}
    </div>
  );
}

function Detail({ id, listings, saved, toggleSave, addEnquiry }) {
  const l = listings.find(x => x.id === id);
  if (!l) return <section className="band empty"><h2>That listing isn't available</h2><a className="btn" href="#listings">Back to listings</a></section>;
  const similar = listings.filter(x => x.id !== l.id && x.status !== 'Sold' && (x.type === l.type || x.city === l.city)).slice(0, 3);
  return (
    <section className="band detail">
      <div><a href="#listings" className="back"><Icon name="arrow" size={16} className="flip" /> Back to listings</a></div>
      <div className="detail-head">
        <div>
          <h1>{l.title}</h1>
          <p className="detail-meta"><span className={`tag inline ${l.purpose === 'Rent' ? 'rent' : ''}`}>For {l.purpose.toLowerCase()}</span><span><Icon name="pin" size={15} />{l.city}</span><span>{l.type}</span><span>Listed {niceDate(l.listed)}</span></p>
        </div>
        <div className="head-right">
          <p className="price xl">{fmtPrice(l)}</p>
          <Heart on={saved.includes(l.id)} onClick={() => toggleSave(l.id)} />
        </div>
      </div>
      <Gallery key={l.id} listing={l}>{l.status !== 'Active' && <span className="tag status">{l.status}</span>}</Gallery>
      <div className="detail-grid">
        <div>
          <dl className="facts">
            {l.type !== 'Land' && <><div><Icon name="bed" size={20} /><dt>Bedrooms</dt><dd>{l.beds || '–'}</dd></div><div><Icon name="bath" size={20} /><dt>Bathrooms</dt><dd>{l.baths}</dd></div><div><Icon name="area" size={20} /><dt>Floor area</dt><dd>{nf.format(l.size)} sq ft</dd></div></>}
            <div><Icon name="land" size={20} /><dt>Land</dt><dd>{l.land ? `${l.land} perches` : 'Apartment'}</dd></div>
            {l.year > 0 && <div><Icon name="key" size={20} /><dt>Built</dt><dd>{l.year}</dd></div>}
          </dl>
          <h2>About this property</h2>
          <p>{l.desc}</p>
          <h2>Features</h2>
          <ul className="features">{l.features.map(x => <li key={x}><Icon name="check" size={16} />{x}</li>)}</ul>
          {l.priceUnit === 'perch' && <p className="panel note">Total for {l.land} perches: <b>LKR {short(totalValue(l))}</b></p>}
        </div>
        <div className="side">
          <Enquiry key={l.id} l={l} onSend={addEnquiry} />
          {l.purpose === 'Sale' && <Mortgage price={totalValue(l)} />}
        </div>
      </div>
      {similar.length > 0 && (<><h2 className="similar-h">Similar properties</h2><div className="grid">{similar.map(x => <Card key={x.id} l={x} saved={saved} toggleSave={toggleSave} />)}</div></>)}
    </section>
  );
}

function Saved({ listings, saved, toggleSave }) {
  const list = listings.filter(l => saved.includes(l.id));
  return (
    <section className="band">
      <div className="page-head"><p className="kicker">Your shortlist</p><h1 className="page-title">Saved properties</h1></div>
      {list.length
        ? <div className="grid">{list.map(l => <Card key={l.id} l={l} saved={saved} toggleSave={toggleSave} />)}</div>
        : <div className="empty"><span className="empty-ico"><Icon name="heart" size={26} /></span><h3>Nothing saved yet</h3><p>Tap the heart on any listing to keep it here.</p><a className="btn" href="#listings">Browse properties</a></div>}
    </section>
  );
}

function Admin({ listings, enquiries, refresh }) {
  const { cities: CITIES, types: TYPES } = useMeta();
  const BLANK = { title: '', type: 'House', purpose: 'Sale', city: CITIES[0], price: '', beds: 3, baths: 2, size: '', land: '' };
  const [form, setForm] = useState(BLANK);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('listings');
  const active = listings.filter(l => l.status === 'Active');
  const saleValue = active.filter(l => l.purpose === 'Sale').reduce((s, l) => s + totalValue(l), 0);
  const kpis = [
    ['Active listings', active.length, 'home'],
    ['Pending or sold', listings.length - active.length, 'key'],
    ['For-sale stock value', `LKR ${(saleValue / 1e9).toFixed(2)}B`, 'chart'],
    ['Enquiries', enquiries.length, 'chat'],
  ];
  const run = async fn => {
    try { setErr(''); await fn(); await refresh(); } catch (ex) { setErr(ex.message); }
  };
  const setStatus = (id, status) => run(() => api.updateListing(id, { status }));
  const remove = (id, title) => { if (window.confirm(`Delete "${title}"?`)) run(() => api.deleteListing(id)); };
  const add = e => {
    e.preventDefault();
    setMsg('');
    if (!form.title.trim() || !Number(form.price)) { setErr('Add a title and a price.'); return; }
    run(async () => {
      const created = await api.createListing(form);
      setForm(BLANK); setMsg(`Listing #${created.id} published.`);
    });
  };
  const f = (k, v) => setForm({ ...form, [k]: v });

  return (
    <section className="band admin">
      <div className="page-head"><p className="kicker">Kandura Homes</p><h1 className="page-title">Agent dashboard</h1></div>
      <div className="kpis">{kpis.map(([k, v, ic]) => <div key={k} className="kpi"><span className="kpi-ico"><Icon name={ic} size={20} /></span><span>{k}</span><b>{v}</b></div>)}</div>
      <div>
      <div className="tabs" role="tablist">
        {[['listings', 'Listings'], ['enquiries', `Enquiries (${enquiries.length})`], ['add', 'Add listing']].map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      </div>

      {tab === 'listings' && (
        <div className="scroll">
          <table className="table">
            <thead><tr><th>Property</th><th>City</th><th>Type</th><th className="r">Price</th><th>Status</th><th></th></tr></thead>
            <tbody>{listings.map(l => (
              <tr key={l.id}>
                <td><a className="t-prop" href={`#property-${l.id}`}><span className="t-thumb"><Photo listing={l} alt="" /></span>{l.title}</a></td>
                <td>{l.city}</td><td>{l.type}</td>
                <td className="r nowrap">{fmtPrice(l)}</td>
                <td><select aria-label={`Status of ${l.title}`} className={`st ${l.status.toLowerCase()}`} value={l.status} onChange={e => setStatus(l.id, e.target.value)}>{['Active', 'Pending', 'Sold'].map(s => <option key={s}>{s}</option>)}</select></td>
                <td><button className="icon-btn" onClick={() => remove(l.id, l.title)} aria-label={`Delete ${l.title}`}>Delete</button></td>
              </tr>))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="enq">
          {enquiries.length ? enquiries.map(q => {
            const l = listings.find(x => x.id === q.listingId);
            return (
              <div key={q.id} className="panel">
                <p className="muted">{niceDate(q.date)} · about <a href={`#property-${q.listingId}`}>{l ? l.title : `#${q.listingId}`}</a></p>
                <p><b>{q.name}</b> <span className="muted">{q.email}</span></p>
                <p>{q.message}</p>
              </div>
            );
          }) : <p className="muted">No enquiries yet.</p>}
        </div>
      )}

      {tab === 'add' && (
        <form className="panel add" onSubmit={add}>
          <label className="span2">Title<input id="a-title" value={form.title} onChange={e => f('title', e.target.value)} placeholder="e.g. 3-bed house with garden" /></label>
          <label>Type<select id="a-type" value={form.type} onChange={e => f('type', e.target.value)}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></label>
          <label>Sale or rent<select id="a-purpose" value={form.purpose} onChange={e => f('purpose', e.target.value)}><option>Sale</option><option>Rent</option></select></label>
          <label>City<select id="a-city" value={form.city} onChange={e => f('city', e.target.value)}>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Price (LKR{form.purpose === 'Rent' ? ' / month' : ''})<input id="a-price" inputMode="numeric" value={form.price} onChange={e => f('price', e.target.value.replace(/\D/g, ''))} /></label>
          <label>Bedrooms<input id="a-beds" type="number" min="0" value={form.beds} onChange={e => f('beds', e.target.value)} /></label>
          <label>Bathrooms<input id="a-baths" type="number" min="0" value={form.baths} onChange={e => f('baths', e.target.value)} /></label>
          <label>Floor area (sq ft)<input id="a-size" inputMode="numeric" value={form.size} onChange={e => f('size', e.target.value.replace(/\D/g, ''))} /></label>
          <label>Land (perches)<input id="a-land" inputMode="numeric" value={form.land} onChange={e => f('land', e.target.value.replace(/\D/g, ''))} /></label>
          <div className="span2 row">
            <button className="btn" type="submit">Publish listing</button>
            {msg && <p className="ok" role="status">{msg}</p>}
          </div>
        </form>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <p className="tiny">Changes are saved by the Node.js API in server/data/db.json.</p>
    </section>
  );
}

/* ---------- app ---------- */
export default function App() {
  const route = useHashRoute();
  const [meta, setMeta] = useState(null);
  const [listings, setListings] = useState([]);
  const [saved, setSaved] = useState(() => load('kh-saved', [103, 102]));
  const [enquiries, setEnquiries] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loadError, setLoadError] = useState('');
  const [theme, setTheme] = useState(() => load('kh-theme', 'light'));
  useEffect(() => { document.documentElement.dataset.theme = theme; save('kh-theme', theme); }, [theme]);
  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

  // All listings (sold included) for home, detail, saved and dashboard pages.
  const refresh = useCallback(async () => {
    const [ls, eq] = await Promise.all([api.listings({ includeSold: 1, sort: 'newest' }), api.enquiries()]);
    setListings(ls); setEnquiries(eq);
  }, []);

  useEffect(() => {
    Promise.all([api.meta(), refresh()])
      .then(([m]) => setMeta(m))
      .catch(() => setLoadError('Could not reach the API. Start the server with "npm run dev" from the project root.'));
  }, [refresh]);

  useEffect(() => save('kh-saved', saved), [saved]);
  const toggleSave = id => setSaved(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const addEnquiry = async q => { await api.sendEnquiry(q); await refresh(); };

  if (!meta) {
    return (
      <>
        <Header route={route} savedCount={saved.length} theme={theme} toggleTheme={toggleTheme} />
        <main className="pad-top">
          <section className="band empty">
            {loadError ? <><h2>Something went wrong</h2><p className="error" role="alert">{loadError}</p></> : <p className="muted">Loading properties…</p>}
          </section>
        </main>
        <Footer />
      </>
    );
  }

  const isHome = !route.startsWith('property-') && !['listings', 'saved', 'admin'].includes(route);
  let page;
  if (route.startsWith('property-')) page = <Detail id={Number(route.slice(9))} listings={listings} saved={saved} toggleSave={toggleSave} addEnquiry={addEnquiry} />;
  else if (route === 'listings') page = <Listings listings={listings} filters={filters} setFilters={setFilters} saved={saved} toggleSave={toggleSave} />;
  else if (route === 'saved') page = <Saved listings={listings} saved={saved} toggleSave={toggleSave} />;
  else if (route === 'admin') page = <Admin listings={listings} enquiries={enquiries} refresh={refresh} />;
  else page = <Home listings={listings} saved={saved} toggleSave={toggleSave} setFilters={setFilters} />;

  return (
    <MetaContext.Provider value={meta}>
      <Header route={isHome ? 'home' : route} savedCount={saved.length} theme={theme} toggleTheme={toggleTheme} hasHero={isHome && listings.length > 0} />
      <main className={isHome && listings.length ? '' : 'pad-top'}>{page}</main>
      <Footer />
    </MetaContext.Provider>
  );
}
