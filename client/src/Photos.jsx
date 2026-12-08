import React, { useState } from 'react';

const FALLBACK = '/images/contemporary-house.jpg';
const photosOf = l => (l.images && l.images.length ? l.images : [FALLBACK]);

/* One cover photo, filling its (positioned) parent. */
export function Photo({ listing, src, alt, eager = false }) {
  return (
    <img
      className="photo"
      src={src || photosOf(listing)[0]}
      alt={alt ?? listing.title}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={e => { if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK; }}
    />
  );
}

export function PhotoCount({ listing }) {
  const n = photosOf(listing).length;
  if (n < 2) return null;
  return (
    <span className="photo-count" aria-label={`${n} photos`}>
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      {n}
    </span>
  );
}

/* Detail-page gallery: large photo with arrows and counter, thumbnails below. */
export function Gallery({ listing, children }) {
  const photos = photosOf(listing);
  const [i, setI] = useState(0);
  const step = d => setI(x => (x + d + photos.length) % photos.length);
  return (
    <div className="gallery-wrap">
      <div
        className="gallery"
        tabIndex={photos.length > 1 ? 0 : undefined}
        onKeyDown={e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}
        aria-roledescription="carousel"
        aria-label={`Photos of ${listing.title}`}
      >
        <Photo listing={listing} src={photos[i]} alt={`${listing.title}, photo ${i + 1} of ${photos.length}`} eager />
        {children}
        {photos.length > 1 && (
          <>
            <button className="g-nav prev" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
            <button className="g-nav next" onClick={() => step(1)} aria-label="Next photo">›</button>
            <span className="g-count">{i + 1} / {photos.length}</span>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="thumbs">
          {photos.map((p, k) => (
            <button key={p + k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`Show photo ${k + 1}`} aria-current={k === i}>
              <Photo listing={listing} src={p} alt="" eager />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
