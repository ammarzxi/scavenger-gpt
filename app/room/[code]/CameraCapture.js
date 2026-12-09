'use client'

import { useEffect, useRef, useState } from 'react'

const MAX = 1024

// Shrink to a JPEG so uploads stay fast.
function toBlob(source, w, h) {
  const scale = Math.min(1, MAX / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
}

export default function CameraCapture({ onCapture, disabled }) {
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState('')

  useEffect(() => {
    let stream
    let cancelled = false

    async function open() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setFailed('The camera needs HTTPS or localhost.')
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        const video = videoRef.current
        video.srcObject = stream
        await video.play().catch(() => {})
        setReady(true)
      } catch (e) {
        if (cancelled) return
        setFailed(
          e.name === 'NotAllowedError'
            ? 'Camera blocked. Allow camera access in your browser, then reload.'
            : 'Could not open the camera.'
        )
      }
    }

    open()
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  async function snap() {
    const v = videoRef.current
    onCapture(await toBlob(v, v.videoWidth, v.videoHeight))
  }

  async function onFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const bmp = await createImageBitmap(file)
    onCapture(await toBlob(bmp, bmp.width, bmp.height))
  }

  if (failed) {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-[#1a1a1a] p-4 text-center text-sm text-white/70">
        <p>{failed}</p>
        <label className="cursor-pointer rounded-lg border border-[#E8A317] px-4 py-3 font-semibold text-[#E8A317]">
          Take or upload a photo instead
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            disabled={disabled}
            onChange={onFile}
          />
        </label>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="aspect-square w-full rounded-lg bg-black object-cover"
      />
      <button
        className="w-full rounded-lg bg-[#E8A317] px-4 py-3 font-semibold text-black disabled:opacity-40"
        disabled={disabled || !ready}
        onClick={snap}
      >
        Snap
      </button>
    </div>
  )
}