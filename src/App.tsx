import React, { useEffect, useState, useRef } from "react"
import { createPortal } from "react-dom"
import PortfolioTemplate from "@/components/ui/portfolio-template"
import { VIDEOS } from "@/data/videos"
import { FanStack } from "@/components/ui/portfolio-template"
import { AutoVideo } from "@/components/ui/auto-video"
import { WorkErrorBoundary } from "./ErrorBoundary"

export default function BhargavPortfolio() {
  const [viewer, setViewer] = React.useState<{
    variant: "ai" | "normal" | null
    videos: typeof VIDEOS
    activeIdx: number
    isOpen: boolean
  } | null>(null)

  const toggleViewer = (variant: "ai" | "normal") => {
    setViewer(prev => {
      if (prev?.variant === variant && prev?.isOpen) {
        return null
      }
      return { variant, videos: VIDEOS, activeIdx: 0, isOpen: true }
    })
  }

// FIX A: Record pointer down on cards with index and pointerType
  // onPointerDown on cards in BunkumStudioTemplate records the index
  const [pointerDownInfo, setPointerDownInfo] = useState<{
    index: number
    x: number
    y: number
    time: number
    pointerType: string
  } | null>(null)

  const recordPointerDown = (index: number, e: React.PointerEvent) => {
    setPointerDownInfo({
      index,
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
      pointerType: e.pointerType
    })
  }

  const clearPointerDownInfo = () => setPointerDownInfo(null)

  const closeViewer = () => {
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current)
    if (readyTimerRef.current) window.clearTimeout(readyTimerRef.current)
    isFadingRef.current = false
    setViewer(null)
  }
  const activeVideoRef = useRef<HTMLVideoElement>(null)
  const userMutedRef = useRef<boolean>(true)
  const isFadingRef = useRef<boolean>(false)
  const fadeTimerRef = useRef<number | null>(null)
  const readyTimerRef = useRef<number | null>(null)
  const [playing, setPlaying] = useState(true)
  const [muted, setMuted] = useState(true)
  // DEBUG-PANEL
  const isDebug = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1"
  const [debugHead, setDebugHead] = useState<string>("")
  const [debugJsErr, setDebugJsErr] = useState<string>("")
  const [debugTick, setDebugTick] = useState(0)

  useEffect(() => {
    if (!isDebug) return
    const onErr = (e: ErrorEvent) => setDebugJsErr(e.message || String(e.error || "Error"))
    window.addEventListener("error", onErr)
    const id = window.setInterval(() => setDebugTick((t) => t + 1), 500)
    return () => {
      window.removeEventListener("error", onErr)
      window.clearInterval(id)
    }
  }, [isDebug])

  useEffect(() => {
    if (!isDebug || !viewer) return
    const item = viewer.videos[viewer.activeIdx]
    if (!item) return
    const abs = new URL(item.src, window.location.origin).href
    fetch(item.src, { method: "HEAD" })
      .then((r) => {
        setDebugHead(
          `HEAD ${r.status} | type=${r.headers.get("content-type")} | len=${r.headers.get("content-length")} | ranges=${r.headers.get("accept-ranges")} | url=${abs}`
        )
      })
      .catch((err) => setDebugHead(`HEAD ERR: ${err?.message || err}`))
  }, [isDebug, viewer?.activeIdx])
  const [videoVisible, setVideoVisible] = useState(false)
  const [dragOffsetX, setDragOffsetX] = useState(0)
  const dragStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null)

  const [controlsVisible, setControlsVisible] = useState(true)
  const controlsTimerRef = useRef<number | null>(null)

  const showControlsTemporarily = () => {
    setControlsVisible(true)
    if (controlsTimerRef.current) window.clearTimeout(controlsTimerRef.current)
    controlsTimerRef.current = window.setTimeout(() => {
      if (activeVideoRef.current && !activeVideoRef.current.paused) {
        setControlsVisible(false)
      }
    }, 2500)
  }

  const togglePlay = () => {
    const v = activeVideoRef.current
    if (!v) return
    if (v.paused) { v.play().catch(() => {}) } else { v.pause() }
  }

  const toggleMute = () => {
    const v = activeVideoRef.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted) v.volume = 1
    userMutedRef.current = v.muted
    setMuted(v.muted || v.volume === 0)
  }

  const goToIndex = (nextIdx: number) => {
    if (!viewer || isFadingRef.current) return
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      setViewer(prev => prev ? { ...prev, activeIdx: nextIdx } : null)
      return
    }
    isFadingRef.current = true
    setVideoVisible(false)
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current)
    fadeTimerRef.current = window.setTimeout(() => {
      const v = activeVideoRef.current
      if (v) {
        v.pause()
        v.currentTime = 0
      }
      setViewer(prev => prev ? { ...prev, activeIdx: nextIdx } : null)
      isFadingRef.current = false
    }, 180)
  }

  const playVideo = (video: any, variant: "ai" | "normal") => {
    const list = VIDEOS.filter((v) => v.group === variant)
    const idx = list.findIndex((v) => v.id === video.id)
    if (idx >= 0) {
      const clampedIdx = Math.max(0, Math.min(idx, list.length - 1))
      userMutedRef.current = true
      setMuted(true)
      setVideoVisible(false)
      setViewer({
        variant,
        videos: list,
        activeIdx: clampedIdx,
        isOpen: true
      })
    }
  }

  React.useEffect(() => {
    const video = activeVideoRef.current
    if (!video || !viewer) return

    setVideoVisible(false)
    video.muted = userMutedRef.current
    video.playsInline = true
    if (!video.muted) video.volume = 1

    let revealed = false
    const revealAndPlay = () => {
      if (revealed) return
      revealed = true
      if (readyTimerRef.current) window.clearTimeout(readyTimerRef.current)
      setVideoVisible(true)
      const p = video.play()
      if (p) {
        p.catch(() => {
          if (!video.muted) {
            video.muted = true
            userMutedRef.current = true
            setMuted(true)
            video.play().catch(() => {})
          }
        })
      }
    }

    video.addEventListener("loadeddata", revealAndPlay, { once: true })
    video.addEventListener("canplay", revealAndPlay, { once: true })
    readyTimerRef.current = window.setTimeout(revealAndPlay, 600)

    return () => {
      video.removeEventListener("loadeddata", revealAndPlay)
      video.removeEventListener("canplay", revealAndPlay)
      if (readyTimerRef.current) window.clearTimeout(readyTimerRef.current)
    }
  }, [viewer?.activeIdx, viewer?.isOpen])

  React.useEffect(() => {
    if (!viewer) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeViewer()
      else if (e.key === "ArrowRight") goToIndex((viewer.activeIdx + 1) % viewer.videos.length)
      else if (e.key === "ArrowLeft") goToIndex((viewer.activeIdx - 1 + viewer.videos.length) % viewer.videos.length)
      else if (e.key === " ") { e.preventDefault(); togglePlay() }
      else if (e.key.toLowerCase() === "m") toggleMute()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [viewer])

  return (
    <PortfolioTemplate
      onToggleAI={() => toggleViewer("ai")}
      onToggleNormal={() => toggleViewer("normal")}
      onCloseViewer={closeViewer}
      onPlayVideo={playVideo}
    >
      {viewer
        ? createPortal(
            <WorkErrorBoundary>
              <div
                className="bkm-wviewer bkm-wv-root"
                role="dialog"
                aria-modal="true"
                aria-label="Video viewer"
                onPointerUp={(e) => {
                  if (pointerDownInfo && pointerDownInfo.pointerType !== "mouse") {
                    const dx = Math.abs(e.clientX - pointerDownInfo.x)
                    const dy = Math.abs(e.clientY - pointerDownInfo.y)
                    if (dx < 8 && dy < 8 && Date.now() - pointerDownInfo.time < 500) {
                      setViewer(prev => prev ? { ...prev, activeIdx: pointerDownInfo.index } : null)
                      clearPointerDownInfo()
                      return
                    }
                  }
                  const target = e.target as HTMLElement
                  // Don't close if clicking on a card, control button, or inside the frame
                  if (
                    target.closest(".bkm-wv-card") ||
                    target.closest(".bkm-wv-ctl") ||
                    target.closest(".bkm-wv-arrow") ||
                    target.closest(".bkm-wv-close") ||
                    target.closest(".bkm-wv-frame")
                  ) {
                    clearPointerDownInfo()
                    return
                  }
                  closeViewer()
                }}
                style={{ touchAction: "pan-y", position: "fixed", inset: 0 }}
              >
                {(() => {
                  const len = viewer.videos.length
                  const vw = typeof window !== "undefined" ? window.innerWidth : 1280
                  const vh = typeof window !== "undefined" ? window.innerHeight : 800
                  const isMobile = vw < 700
                  const isSmall = vw < 500
                  const slotH = vh < 500 ? vh * 0.84 : Math.min(vh * 0.88, 720)
                  const gap = isMobile ? 40 : 52
                  const btnSize = isSmall ? 36 : isMobile ? 40 : 44
                  const activeVideo = viewer.videos[viewer.activeIdx]
                  const activeRatio = activeVideo?.ratio || 0.5625
                  const maxActiveW = isMobile ? vw * 0.78 : Infinity
                  const activeW = Math.min(slotH * activeRatio, maxActiveW)

                  const closeLeft = Math.min(vw / 2 + activeW / 2 + 10, vw - btnSize - 8)
                  const closeTop = Math.max(8, vh / 2 - slotH / 2 - 10 - btnSize)
                  const prevLeft = Math.max(8 + btnSize / 2, vw / 2 - activeW / 2 - gap / 2)
                  const nextLeft = Math.min(vw - 8 - btnSize / 2, vw / 2 + activeW / 2 + gap / 2)

                  return (
                    <>
                      <button
                        type="button"
                        className="bkm-wv-close"
                        aria-label="Close viewer"
                        style={{ left: `${closeLeft}px`, top: `${closeTop}px` }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation()
                          closeViewer()
                        }}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                        </svg>
                      </button>
                      <div
                        className="bkm-wv-stage"
                        onPointerDown={(e) => {
                          showControlsTemporarily()
                          const target = e.target as HTMLElement
                          if (target.closest(".bkm-wv-controls") || target.closest(".bkm-wv-arrow") || target.closest(".bkm-wv-close")) return
                          dragStartRef.current = { x: e.clientX, y: e.clientY, active: true }
                        }}
                        onPointerMove={(e) => {
                          showControlsTemporarily()
                          if (!dragStartRef.current?.active) return
                          const dx = e.clientX - dragStartRef.current.x
                          if (Math.abs(dx) > 8) setDragOffsetX(dx)
                        }}
                        onPointerUp={() => {
                          if (!dragStartRef.current?.active) return
                          dragStartRef.current.active = false
                          if (Math.abs(dragOffsetX) > 50) {
                            if (dragOffsetX < 0) goToIndex((viewer.activeIdx + 1) % len)
                            else goToIndex((viewer.activeIdx - 1 + len) % len)
                          }
                          setDragOffsetX(0)
                        }}
                        onPointerCancel={() => {
                          if (dragStartRef.current) dragStartRef.current.active = false
                          setDragOffsetX(0)
                        }}
                      >
                        {len > 1 && (
                          <>
                            <button
                              type="button"
                              className="bkm-wv-arrow bkm-wv-prev"
                              aria-label="Previous video"
                              style={{ left: `${prevLeft}px` }}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation()
                                goToIndex((viewer.activeIdx - 1 + len) % len)
                              }}
                            >
                              <svg viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M13 5L7 10l6 5" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="bkm-wv-arrow bkm-wv-next"
                              aria-label="Next video"
                              style={{ left: `${nextLeft}px` }}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation()
                                goToIndex((viewer.activeIdx + 1) % len)
                              }}
                            >
                              <svg viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M7 5l6 5-6 5" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                          </>
                        )}
                        {(len === 1
                          ? [{ idx: viewer.activeIdx, offset: 0 }]
                          : [
                              { idx: (viewer.activeIdx - 1 + len) % len, offset: -1 },
                              { idx: viewer.activeIdx, offset: 0 },
                              { idx: (viewer.activeIdx + 1) % len, offset: 1 },
                            ]
                        ).map(({ idx, offset }) => {
                          const v = viewer.videos[idx]
                          if (!v) return null
                          const ratio = v.ratio || 0.5625
                          const w = Math.min(slotH * ratio, maxActiveW)
                          const scale = offset === 0 ? 1 : 0.78
                          const x = offset === 0 ? 0 : offset * (activeW / 2 + gap + (w * 0.78) / 2)

                          return (
                            <div
                              key={`${v.id}-${offset}`}
                              className="bkm-wv-slot"
                              data-pos={offset}
                              style={{
                                width: `${w}px`,
                                transform: `translate(calc(-50% + ${x + dragOffsetX}px), -50%) scale(${scale})`,
                              }}
                              onClick={(e) => {
                                e.stopPropagation()
                                if (offset !== 0) {
                                  goToIndex(idx)
                                  return
                                }
                                if ((e.target as HTMLElement).closest(".bkm-wv-controls")) return
                                togglePlay()
                              }}
                            >
                          {offset === 0 ? (
                            <>
                              <AutoVideo
                                src={v.src}
                                poster={v.poster}
                                active={true}
                                videoRef={activeVideoRef}
                                className="bkm-wv-video"
                                width={v.w}
                                height={v.h}
                                onState={({ playing: p, muted: m }) => {
                                  setPlaying(p)
                                  setMuted(m)
                                }}
                                style={{
                                  opacity: videoVisible ? 1 : 0,
                                  transition: typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
                                    ? "none"
                                    : videoVisible ? "opacity 260ms ease" : "opacity 180ms ease",
                                }}
                              />
                              <div
                                className="bkm-wv-controls"
                                style={{
                                  opacity: !playing || controlsVisible ? 1 : 0,
                                  pointerEvents: !playing || controlsVisible ? "auto" : "none",
                                }}
                                onClick={(e) => e.stopPropagation()}
                                onPointerDown={(e) => e.stopPropagation()}
                                onPointerUp={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  className="bkm-wv-ctl"
                                  aria-label={playing ? "Pause video" : "Play video"}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    togglePlay()
                                  }}
                                >
                                  {playing ? (
                                    <svg viewBox="0 0 20 20" aria-hidden="true">
                                      <path d="M6 4v12M14 4v12" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                                    </svg>
                                  ) : (
                                    <svg viewBox="0 0 20 20" aria-hidden="true">
                                      <path d="M6 4l10 6-10 6z" fill="currentColor" />
                                    </svg>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="bkm-wv-ctl"
                                  aria-label={muted ? "Unmute" : "Mute"}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    toggleMute()
                                  }}
                                >
                                  {muted ? (
                                    <svg viewBox="0 0 20 20" aria-hidden="true">
                                      <path d="M4 8v4h3l4 3V5L7 8H4zM14 6l4 8M18 6l-4 8" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  ) : (
                                    <svg viewBox="0 0 20 20" aria-hidden="true">
                                      <path d="M3 8v4h3l5 4V4L6 8H3z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                                      <path d="M14 8c1 1 1 3 0 4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                                    </svg>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="bkm-wv-ctl"
                                  aria-label="Fullscreen"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerUp={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    const frame = activeVideoRef.current?.closest(".bkm-wv-frame") as (HTMLElement & { webkitRequestFullscreen?: () => Promise<void> }) | null
                                    const vid = activeVideoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
                                    if (frame?.requestFullscreen) frame.requestFullscreen().catch(() => {})
                                    else if (frame?.webkitRequestFullscreen) frame.webkitRequestFullscreen().catch(() => {})
                                    else if (vid?.webkitEnterFullscreen) vid.webkitEnterFullscreen()
                                  }}
                                >
                                  <svg viewBox="0 0 20 20" aria-hidden="true">
                                    <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                              </div>
                            </>
                          ) : (
                            <img src={v.poster} alt={v.title} loading="lazy" decoding="async" />
                          )}
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )
                })()}
              </div>
            </WorkErrorBoundary>,
          document.body
        )
        : null}
      {isDebug && viewer && (
        <div
          // DEBUG-PANEL
          style={{
            position: "fixed",
            top: 8,
            left: 8,
            zIndex: 100000,
            maxWidth: "90vw",
            padding: "8px 10px",
            background: "rgba(0,0,0,.75)",
            color: "#fff",
            fontFamily: "monospace",
            fontSize: "11px",
            lineHeight: 1.35,
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            pointerEvents: "none",
          }}
        >
          {(() => {
            const item = viewer.videos[viewer.activeIdx]
            const v = activeVideoRef.current as (HTMLVideoElement & { webkitAudioDecodedByteCount?: number; mozHasAudio?: boolean; audioTracks?: { length: number } }) | null
            const bufEnd = v && v.buffered.length ? v.buffered.end(v.buffered.length - 1).toFixed(2) : "0"
            const hasAudio = v ? Boolean((v.webkitAudioDecodedByteCount ?? 0) > 0 || v.mozHasAudio || (v.audioTracks?.length ?? 0) > 0) : false
            return [
              `idx=${viewer.activeIdx} type=video src=${item?.src} (tick=${debugTick})`,
              debugHead,
              v ? `ready=${v.readyState} net=${v.networkState} err=${v.error?.code ?? "none"} ${v.error?.message ?? ""} t=${v.currentTime.toFixed(2)} buf=${bufEnd} muted=${v.muted} vol=${v.volume} paused=${v.paused} audio=${hasAudio}` : "video=null",
              `moving=${isFadingRef.current}`,
              debugJsErr ? `jsErr=${debugJsErr}` : "",
            ]
              .filter(Boolean)
              .join("\n")
          })()}
        </div>
      )}
    </PortfolioTemplate>
  )
}
