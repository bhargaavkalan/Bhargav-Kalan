import React, { useEffect, useRef, useState } from "react"

export type AutoVideoProps = {
  src: string
  poster?: string
  active: boolean
  loop?: boolean
  onState?: (s: { playing: boolean; muted: boolean }) => void
  videoRef?: React.Ref<HTMLVideoElement>
  className?: string
  style?: React.CSSProperties
  width?: number
  height?: number
  onPointerDown?: React.PointerEventHandler<HTMLVideoElement>
  onPointerMove?: React.PointerEventHandler<HTMLVideoElement>
  onPointerUp?: React.PointerEventHandler<HTMLVideoElement>
  onPointerCancel?: React.PointerEventHandler<HTMLVideoElement>
  onClick?: React.MouseEventHandler<HTMLVideoElement>
}

export function AutoVideo({
  src,
  poster,
  active,
  loop = true,
  onState,
  videoRef,
  className,
  style,
  width,
  height,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClick,
}: AutoVideoProps) {
  const innerRef = useRef<HTMLVideoElement | null>(null)
  const userPausedRef = useRef(false)
  const prevSrcRef = useRef(src)
  const [needsTap, setNeedsTap] = useState(false)

  const setRef = (el: HTMLVideoElement | null) => {
    innerRef.current = el
    if (typeof videoRef === "function") videoRef(el)
    else if (videoRef && typeof videoRef === "object") {
      (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = el
    }
  }

  useEffect(() => {
    const v = innerRef.current
    if (!v) return
    if (prevSrcRef.current !== src) {
      prevSrcRef.current = src
      userPausedRef.current = false
      if (active) {
        try {
          v.currentTime = 0
        } catch {}
      }
    }

    if (active) {
      setNeedsTap(false)
      v.playsInline = true
      v.muted = true
      const p = v.play()
      if (p && typeof p.then === "function") {
        p.catch(() => {
          v.muted = true
          v.play().catch(() => setNeedsTap(true))
        })
      }
    } else {
      v.pause()
      setNeedsTap(false)
    }
  }, [active, src])

  const tryPlayOnReady = () => {
    const v = innerRef.current
    if (!v || !active || !v.paused || userPausedRef.current) return
    v.play().catch(() => {})
  }

  const report = () => {
    const v = innerRef.current
    if (!v || !onState) return
    onState({ playing: !v.paused, muted: v.muted || v.volume === 0 })
  }

  return (
    <>
      <video
        ref={setRef}
        src={src}
        poster={poster}
        muted
        playsInline
        loop={loop}
        preload={active ? "auto" : "metadata"}
        autoPlay={active}
        controlsList="nofullscreen nodownload noplaybackrate"
        disablePictureInPicture
        width={width}
        height={height}
        className={className}
        style={style}
        onLoadedMetadata={tryPlayOnReady}
        onCanPlay={tryPlayOnReady}
        onPlay={() => {
          userPausedRef.current = false
          setNeedsTap(false)
          report()
        }}
        onPause={() => {
          if (active) userPausedRef.current = true
          report()
        }}
        onVolumeChange={report}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      />
      {active && needsTap && (
        <button
          type="button"
          aria-label="Play video"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            const v = innerRef.current
            if (!v) return
            userPausedRef.current = false
            v.play()
              .then(() => setNeedsTap(false))
              .catch(() => {})
          }}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 25,
            width: 64,
            height: 64,
            borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.85)",
            background: "rgba(20,20,24,0.75)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            pointerEvents: "auto",
            padding: 0,
          }}
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}
    </>
  )
}
