import { useEffect, useRef, useState } from 'react'
import { Section, Reveal } from './Section.jsx'
import { prefersReducedMotion } from '../motion.js'
import Icon from './Icons.jsx'

const CHAPTERS = [
  { code: 'MAP', title: 'Attack surface', detail: 'Make every exposed asset visible.' },
  { code: 'DETECT', title: 'Signal correlation', detail: 'Turn endpoint and network noise into context.' },
  { code: 'CONTAIN', title: 'Early response', detail: 'Validate the signal and reduce the blast radius.' },
  { code: 'HARDEN', title: 'Secure by design', detail: 'Feed evidence back into stronger controls.' },
]

// Browsers only allow autoplay for muted video; the reel has no audio track anyway.
const shouldAutoplay = () => !prefersReducedMotion() && !navigator.connection?.saveData

export default function MotionReel() {
  const videoRef = useRef(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)

  // Plays while the reel is on screen and stops when it scrolls away, unless
  // the visitor paused it themselves.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !shouldAutoplay() || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) video.play().catch(() => {})
        } else if (!video.paused) {
          video.pause()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  const play = () => {
    userPaused.current = false
    videoRef.current?.play().catch(() => {})
  }
  const pause = () => {
    userPaused.current = true
    videoRef.current?.pause()
  }

  return (
    <Section id="motion" title="Active defense" note="18-second motion brief">
      <div className="motion-layout">
        <Reveal className="motion-copy">
          <p className="motion-kicker">MTHD / VISUAL PROTOCOL</p>
          <h3>A security story in four moves.</h3>
          <p>
            A short visual statement of how I approach security work: understand the edge, connect the
            evidence, contain risk early, and use every finding to harden the system.
          </p>

          <ol className="motion-sequence" aria-label="Motion brief chapters">
            {CHAPTERS.map((chapter, index) => (
              <li key={chapter.code}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{chapter.title}</strong>
                  <p>{chapter.detail}</p>
                </div>
                <i>{chapter.code}</i>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal as="figure" delay={1} className="motion-figure">
          <div className={`motion-screen ${playing ? 'is-playing' : ''}`}>
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="metadata"
              poster="/mthd-active-defense-poster.jpg"
              onPlay={() => {
                setPlaying(true)
                setStarted(true)
              }}
              onPause={() => setPlaying(false)}
              aria-label="MTHD active defense cybersecurity motion brief"
            >
              <source src="/mthd-active-defense.mp4" type="video/mp4" />
            </video>

            {!started && (
              <button type="button" className="motion-play" onClick={play} aria-label="Play active defense video">
                <Icon name="play" size={25} />
                <span>Play field reel</span>
                <small>00:18</small>
              </button>
            )}

            <div className="motion-corner motion-corner-top" aria-hidden="true" />
            <div className="motion-corner motion-corner-bottom" aria-hidden="true" />
          </div>
          <figcaption>
            <span>CONCEPT REEL / NO LIVE TELEMETRY</span>
            <button type="button" className="motion-toggle" onClick={playing ? pause : play}>
              <Icon name={playing ? 'pause' : 'play'} size={14} />
              {playing ? 'Pause reel' : 'Play reel'}
            </button>
          </figcaption>
        </Reveal>
      </div>
    </Section>
  )
}
