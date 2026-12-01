import { useState } from 'react'
import { featured, projects } from '../data/profile'
import type { Category, Featured } from '../types'
import { Chapter } from './Chapter'
import { Stack } from './Stack'
import { ContinuousTabs } from './watermelon/ContinuousTabs'

const FILTERS: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'All work' },
  { id: 'ai', label: 'AI products' },
  { id: 'vision', label: 'Computer vision' },
  { id: 'apps', label: 'Web apps' },
  { id: 'tools', label: 'Dev tools' },
  { id: 'games', label: 'Games & 3D' },
]

export function Projects() {
  const [filter, setFilter] = useState<'all' | Category>('all')
  const tabs = FILTERS.map((f) => ({ ...f, count: f.id === 'all' ? featured.length : featured.filter((x) => x.category === f.id).length })).filter((t) => t.count > 0)
  let shown = 0
  return (
    <Chapter id="work" numeral="I" title="Selected work" note="Products I have built and shipped, from AI agents in production to my own apps. Live links and source code included.">
      <div className="work-filter">
        <ContinuousTabs label="Filter selected work" tabs={tabs} active={filter} onChange={(id) => setFilter(id as 'all' | Category)} />
      </div>
      <div className="featured">
        {featured.map((f) => {
          // Rows stay mounted (just hidden) so the scroll-reveal observer keeps tracking them.
          const match = filter === 'all' || f.category === filter
          const flip = match && shown++ % 2 === 1
          return <FeaturedRow key={f.name} f={f} flip={flip} hidden={!match} />
        })}
      </div>

      <div className="workshop">
        <p className="eyebrow">From the workshop</p>
        <div className="projects">
          {projects.map((p) => (
            <article className="project spot" key={p.name} data-reveal>
              {p.image && <img src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} loading="lazy" />}
              <p className="meta">{p.kind}</p>
              <h3>{p.name}</h3>
              <p>{p.summary}</p>
              <Stack items={p.stack} />
              <p className="links-inline">
                {p.links.map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener">
                    {l.label} ↗
                  </a>
                ))}
              </p>
            </article>
          ))}
        </div>
      </div>
    </Chapter>
  )
}

function MediaPicture({ f }: { f: Featured }) {
  if (f.image) return <img src={f.image.src} width={f.image.width} height={f.image.height} alt={f.image.alt} loading="lazy" />
  if (!f.poster) return null
  return (
    <span className="poster" role="img" aria-label={`${f.poster.title}: ${f.poster.lines.join('. ')}`}>
      <span className="poster-title">{f.poster.title}</span>
      {f.poster.lines.map((l) => (
        <span className="poster-line" key={l}>
          {l}
        </span>
      ))}
    </span>
  )
}

/** Screenshot that links to the product, or, when the product has a demo clip, a play button that swaps in the video. */
function FeatMedia({ f }: { f: Featured }) {
  const [playing, setPlaying] = useState(false)
  if (!f.video) {
    return (
      <a className="feat-media" href={f.links[0].url} target="_blank" rel="noopener" tabIndex={-1}>
        <MediaPicture f={f} />
      </a>
    )
  }
  return (
    <div className={`feat-media has-video${playing ? ' is-playing' : ''}`}>
      {playing ? (
        // Started by a click, so it may play with sound; the video only downloads at this point.
        <video src={f.video.src} poster={f.image?.src} controls autoPlay playsInline aria-label={`${f.name} demo video`} />
      ) : (
        <>
          <MediaPicture f={f} />
          <button type="button" className="feat-play" onClick={() => setPlaying(true)} aria-label={f.video.label}>
            <span className="feat-play-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </span>
            <span className="feat-play-text">Watch the demo</span>
          </button>
        </>
      )}
    </div>
  )
}

function FeaturedRow({ f, flip, hidden }: { f: Featured; flip: boolean; hidden: boolean }) {
  return (
    <article className={`feat${flip ? ' feat-flip' : ''}`} id={f.name.split(' ')[0].toLowerCase()} data-reveal hidden={hidden}>
      <FeatMedia f={f} />
      <div className="feat-text">
        <p className="meta">
          {f.kind} · {f.credit}
        </p>
        <h3>{f.name}</h3>
        <p>{f.summary}</p>
        <ul className="feat-points">
          {f.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <Stack items={f.stack} />
        <p className="feat-links">
          {f.links.map((l, i) => (
            <a key={l.url} className={`btn small${i === 0 ? ' btn-primary' : ''}`} href={l.url} target="_blank" rel="noopener">
              {l.label} ↗
            </a>
          ))}
        </p>
      </div>
    </article>
  )
}
