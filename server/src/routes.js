import { Router } from 'express';
import { db } from './db.js';
import { CITIES, TYPES, AGENTS } from './seed.js';

const router = Router();
const PURPOSES = ['Sale', 'Rent'];
const STATUSES = ['Active', 'Pending', 'Sold'];
const today = () => new Date().toISOString().slice(0, 10);
const bad = (res, error) => res.status(400).json({ error });

/* ---------- meta ---------- */
router.get('/meta', (_req, res) => res.json({ cities: CITIES, types: TYPES, agents: AGENTS }));

/* ---------- listings ---------- */
// GET /api/listings?q=&purpose=&type=&city=&min=&max=&beds=&sort=&includeSold=1
// min/max are in LKR millions for sale and LKR thousands for rent (as in the UI).
router.get('/listings', (req, res) => {
  const { q = '', purpose = 'Any', type = 'Any', city = 'Any', min = '', max = '', beds = 0, sort = 'newest', includeSold } = req.query;
  const scale = l => (l.purpose === 'Rent' ? 1e3 : 1e6);
  const needle = String(q).toLowerCase();
  let r = db.listings
    .filter(l => includeSold || l.status !== 'Sold')
    .filter(l => purpose === 'Any' || l.purpose === purpose)
    .filter(l => type === 'Any' || l.type === type)
    .filter(l => city === 'Any' || l.city === city)
    .filter(l => !Number(beds) || l.beds >= Number(beds))
    .filter(l => !min || l.price >= Number(min) * scale(l))
    .filter(l => !max || l.price <= Number(max) * scale(l))
    .filter(l => !needle || `${l.title} ${l.city} ${l.type} ${l.features.join(' ')}`.toLowerCase().includes(needle));
  const sorters = {
    newest: (a, b) => b.listed.localeCompare(a.listed),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    size: (a, b) => b.size - a.size,
  };
  if (sorters[sort]) r = [...r].sort(sorters[sort]);
  res.json(r);
});

router.get('/listings/:id', (req, res) => {
  const l = db.listings.find(x => x.id === Number(req.params.id));
  if (!l) return res.status(404).json({ error: 'Listing not found' });
  res.json(l);
});

router.post('/listings', (req, res) => {
  const b = req.body || {};
  const title = String(b.title || '').trim();
  const price = Number(b.price);
  if (!title) return bad(res, 'Title is required.');
  if (!(price > 0)) return bad(res, 'Price must be a positive number.');
  if (!TYPES.includes(b.type)) return bad(res, 'Unknown property type.');
  if (!PURPOSES.includes(b.purpose)) return bad(res, 'Purpose must be Sale or Rent.');
  if (!CITIES.includes(b.city)) return bad(res, 'Unknown city.');

  const id = Math.max(100, ...db.listings.map(l => l.id)) + 1;
  const walls = ['#f4efe6', '#e6eef5', '#f6e9d8', '#eef3e8'];
  const listing = {
    id, title, type: b.type, purpose: b.purpose, city: b.city, price,
    beds: Number(b.beds) || 0, baths: Number(b.baths) || 0, size: Number(b.size) || 0, land: Number(b.land) || 0,
    year: new Date().getFullYear(), status: 'Active', featured: false, listed: today(),
    agent: AGENTS[b.agent] ? b.agent : 'ap',
    features: ['New listing'], desc: 'Details to follow. Contact the agent for a viewing.',
    scene: { sky: 'day', wall: walls[id % 4], roof: '#9b4a32', palms: b.city === 'Galle' || b.city === 'Negombo' },
  };
  db.update(s => { s.listings.unshift(listing); });
  res.status(201).json(listing);
});

router.patch('/listings/:id', (req, res) => {
  const id = Number(req.params.id);
  const l = db.listings.find(x => x.id === id);
  if (!l) return res.status(404).json({ error: 'Listing not found' });
  const { status, featured } = req.body || {};
  if (status !== undefined && !STATUSES.includes(status)) return bad(res, 'Status must be Active, Pending or Sold.');
  db.update(() => {
    if (status !== undefined) l.status = status;
    if (featured !== undefined) l.featured = Boolean(featured);
  });
  res.json(l);
});

router.delete('/listings/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!db.listings.some(l => l.id === id)) return res.status(404).json({ error: 'Listing not found' });
  db.update(s => { s.listings = s.listings.filter(l => l.id !== id); });
  res.status(204).end();
});

/* ---------- enquiries ---------- */
router.get('/enquiries', (_req, res) => res.json(db.enquiries));

router.post('/enquiries', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const email = String(b.email || '').trim();
  const message = String(b.message || '').trim();
  const listingId = Number(b.listingId);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return bad(res, 'Please add your name and a valid email.');
  if (!db.listings.some(l => l.id === listingId)) return bad(res, 'Unknown listing.');
  const enquiry = { id: Date.now(), listingId, name, email, message: message.slice(0, 2000), date: today() };
  db.update(s => { s.enquiries.unshift(enquiry); });
  res.status(201).json(enquiry);
});

export default router;
