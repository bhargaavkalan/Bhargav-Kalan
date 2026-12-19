import { useEffect, useRef, useState } from "react"

const TRACKS = [
  "/music/track-1.mp3",
  "/music/track-2.mp3",
  "/music/track-3.mp3",
  "/music/track-4.mp3",
  "/music/track-5.mp3",
  "/music/track-6.mp3",
  "/music/track-7.mp3",
  "/music/track-8.mp3",
  "/music/track-9.mp3",
]

const STORAGE_KEY = "bg-music-last-index"

function getShuffledTrackIndex(excludeIdx?: number): number {
  if (TRACKS.length <= 1) return 0
  let next = Math.floor(Math.random() * TRACKS.length)
  if (excludeIdx !== undefined && next === excludeIdx) {
    next = (next + 1 + Math.floor(Math.random() * (TRACKS.length - 1))) % TRACKS.length
  }
  return next
}

function getNextTrackIndex(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const prev = raw !== null ? parseInt(raw, 10) : -1
    const next = getShuffledTrackIndex(Number.isNaN(prev) || prev < 0 ? undefined : prev)
    window.localStorage.setItem(STORAGE_KEY, String(next))
    return next
  } catch {
    return getShuffledTrackIndex()
  }
}

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [trackIdx] = useState<number>(() => getNextTrackIndex())
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = 0.45

    let cleanedUp = false
    let pausedByVideo = false
    let fadeRafId: number | null = null
    const TARGET_VOLUME = 0.45
    const FADE_IN_MS = 800
    const FADE_OUT_MS = 450

    const cancelFade = () => {
      if (fadeRafId !== null) {
        window.cancelAnimationFrame(fadeRafId)
        fadeRafId = null
      }
    }

    const animateVolume = (toVolume: number, durationMs: number, onComplete?: () => void) => {
      cancelFade()
      const fromVolume = audio.volume
      const start = performance.now()
      const step = (now: number) => {
        if (cleanedUp || audio.paused) {
          fadeRafId = null
          return
        }
        const progress = Math.min(1, (now - start) / durationMs)
        audio.volume = fromVolume + (toVolume - fromVolume) * progress
        if (progress < 1) {
          fadeRafId = window.requestAnimationFrame(step)
        } else {
          fadeRafId = null
          onComplete?.()
        }
      }
      fadeRafId = window.requestAnimationFrame(step)
    }

    const fadeIn = () => animateVolume(TARGET_VOLUME, FADE_IN_MS)

    const fadeOutAndPause = () => {
      if (audio.paused) return
      pausedByVideo = true
      animateVolume(0, FADE_OUT_MS, () => {
        audio.pause()
        setIsPlaying(false)
      })
    }

    const isAnyUnmutedVideoPlaying = () => {
      const videos = document.querySelectorAll("video")
      for (const v of videos) {
        if (!v.paused && !v.ended && !v.muted && v.volume > 0) {
          return true
        }
      }
      return false
    }

    const syncWithVideos = () => {
      if (cleanedUp) return
      if (isAnyUnmutedVideoPlaying()) {
        if (!audio.paused && !pausedByVideo) {
          fadeOutAndPause()
        }
      } else if (pausedByVideo) {
        pausedByVideo = false
        tryPlay()
      }
    }

    const tryPlay = () => {
      if (cleanedUp || isAnyUnmutedVideoPlaying()) return
      audio.volume = 0
      audio
        .play()
        .then(() => {
          if (!cleanedUp) {
            setIsPlaying(true)
            fadeIn()
          }
        })
        .catch(() => {
          // Browser blocked autoplay until first user gesture
          if (!cleanedUp) setIsPlaying(false)
        })
    }

    tryPlay()

    const onFirstInteraction = () => {
      if (audio.paused && !cleanedUp && !isAnyUnmutedVideoPlaying()) {
        tryPlay()
      }
      removeInteractionListeners()
    }

    const removeInteractionListeners = () => {
      window.removeEventListener("pointerdown", onFirstInteraction)
      window.removeEventListener("keydown", onFirstInteraction)
      window.removeEventListener("touchstart", onFirstInteraction)
    }

    window.addEventListener("pointerdown", onFirstInteraction, { once: true, passive: true })
    window.addEventListener("keydown", onFirstInteraction, { once: true, passive: true })
    window.addEventListener("touchstart", onFirstInteraction, { once: true, passive: true })

    // Media events (play, pause, ended, volumechange) do not bubble, so listen in capture phase
    document.addEventListener("play", syncWithVideos, true)
    document.addEventListener("pause", syncWithVideos, true)
    document.addEventListener("ended", syncWithVideos, true)
    document.addEventListener("volumechange", syncWithVideos, true)

    // Also resume if an active <video> is unmounted (e.g. closing the video viewer)
    const observer = new MutationObserver(() => {
      if (pausedByVideo) syncWithVideos()
    })
    observer.observe(document.body, { childList: true, subtree: true })

    const onToggleMuteEvent = () => {
      audio.muted = !audio.muted
      window.dispatchEvent(new CustomEvent("bg-music-mute-change", { detail: { muted: audio.muted } }))
    }

    window.addEventListener("bg-music-toggle-mute", onToggleMuteEvent)

    return () => {
      cleanedUp = true
      cancelFade()
      removeInteractionListeners()
      window.removeEventListener("bg-music-toggle-mute", onToggleMuteEvent)
      document.removeEventListener("play", syncWithVideos, true)
      document.removeEventListener("pause", syncWithVideos, true)
      document.removeEventListener("ended", syncWithVideos, true)
      document.removeEventListener("volumechange", syncWithVideos, true)
      observer.disconnect()
      audio.pause()
    }
  }, [])

  return (
    <audio
      ref={audioRef}
      src={TRACKS[trackIdx]}
      autoPlay
      loop
      preload="auto"
      playsInline
    />
  )
}
