'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/app/lib/supabase'
import CameraCapture from './CameraCapture'

// Server reveals 5s after the hunt ends; wait a bit longer so the refetch sees it.
const REVEAL_GRACE_MS = 5500

export default function Hunt({ round, players, myId, offset }) {
  const [now, setNow] = useState(() => Date.now() + offset)
  const [subs, setSubs] = useState([])
  const [urls, setUrls] = useState({})
  const [blob, setBlob] = useState(null)
  const [preview, setPreview] = useState('')
  const [caseText, setCaseText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const startsAt = Date.parse(round.hunt_starts_at)
  const endsAt = Date.parse(round.hunt_ends_at)
  const counting = now < startsAt
  const pastReveal = now > endsAt + REVEAL_GRACE_MS

  const mine = subs.find((s) => s.user_id === myId)
  const theirs = subs.find((s) => s.user_id !== myId)
  const revealed = (mine && theirs) || pastReveal

  const loadSubs = useCallback(async () => {
    const { data } = await supabase
      .from('submissions')
      .select('user_id, image_path, case_text')
      .eq('round_id', round.id)
    setSubs(data ?? [])
  }, [round.id])

  // Clock tick, corrected by the server offset.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + offset), 250)
    return () => clearInterval(id)
  }, [offset])

  // Submissions: load, then refetch on any new one (RLS decides what we can see).
  useEffect(() => {
    loadSubs()
    const channel = supabase
      .channel(`subs:${round.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'submissions', filter: `round_id=eq.${round.id}` },
        loadSubs
      )
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [round.id, loadSubs])

  // Time ran out without both submitting: refetch once the server allows the reveal.
  useEffect(() => {
    if (pastReveal) loadSubs()
  }, [pastReveal, loadSubs])

  // Signed links for every photo we are allowed to see.
  useEffect(() => {
    const paths = subs.map((s) => s.image_path)
    if (!paths.length) return
    supabase.storage
      .from('submissions')
      .createSignedUrls(paths, 600)
      .then(({ data }) => {
        const map = {}
        for (const item of data ?? []) if (item.signedUrl) map[item.path] = item.signedUrl
        setUrls(map)
      })
  }, [subs])

  function onCapture(jpeg) {
    setError('')
    setBlob(jpeg)
    setPreview(URL.createObjectURL(jpeg))
  }

  function retake() {
    URL.revokeObjectURL(preview)
    setBlob(null)
    setPreview('')
  }

  async function submit() {
    setBusy(true)
    setError('')
    try {
      const path = `${round.id}/${myId}-${Date.now()}.jpg`
      const up = await supabase.storage
        .from('submissions')
        .upload(path, blob, { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const res = await supabase.rpc('submit_photo', {
        p_round_id: round.id,
        p_path: path,
        p_case: caseText,
      })
      if (res.error) throw res.error
      await loadSubs()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const shell = 'mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-5 p-6 text-[#f2efe9]'
  const nameOf = (id) => players.find((p) => p.user_id === id)?.name ?? 'Player'

  if (revealed) {
    return (
      <main className={shell}>
        <p className="text-center text-white/60">{round.challenge}</p>
        {[mine, theirs].map((s, i) => {
          const owner = i === 0 ? myId : players.find((p) => p.user_id !== myId)?.user_id
          return (
            <div key={i} className="rounded-lg border border-white/10 bg-[#1a1a1a] p-3">
              <p className="mb-2 font-semibold">
                {nameOf(owner)}
                {i === 0 && <span className="font-normal text-white/40"> (you)</span>}
              </p>
              {s ? (
                <>
                  {urls[s.image_path] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={urls[s.image_path]} alt="" className="w-full rounded" />
                  )}
                  {s.case_text && <p className="mt-2 text-sm text-white/70">&ldquo;{s.case_text}&rdquo;</p>}
                </>
              ) : (
                <p className="text-white/40">No photo submitted.</p>
              )}
            </div>
          )
        })}
        <p className="text-center text-sm text-white/50">The AI verdict comes in step 3.</p>
      </main>
    )
  }

  if (mine) {
    return (
      <main className={`${shell} items-center text-center`}>
        <p className="text-xl font-semibold">Submitted.</p>
        <p className="text-white/60">Waiting for your rival…</p>
      </main>
    )
  }

  if (!counting && now > endsAt) {
    return (
      <main className={`${shell} items-center text-center`}>
        <p className="text-xl font-semibold">Time&apos;s up.</p>
        <p className="text-white/60">You didn&apos;t submit a photo.</p>
      </main>
    )
  }

  const left = Math.max(0, Math.ceil((endsAt - now) / 1000))

  // One layout for countdown and hunt, so the camera stays open across both.
  return (
    <main className={shell}>
      {counting ? (
        <>
          <p className="text-center text-white/60">Get ready…</p>
          <p className="text-center text-6xl font-bold text-[#E8A317]">
            {Math.ceil((startsAt - now) / 1000)}
          </p>
        </>
      ) : (
        <>
          <p className="text-center text-xl font-semibold">{round.challenge}</p>
          <p className="text-center text-6xl font-bold text-[#E8A317]">{left}</p>
        </>
      )}

      {!blob && <CameraCapture onCapture={onCapture} disabled={counting} />}

      {preview && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Your photo" className="w-full rounded-lg" />
          <button className="text-sm text-white/60 underline" onClick={retake}>
            Retake
          </button>
          <input
            className="w-full rounded-lg border border-white/10 bg-[#1a1a1a] px-4 py-3 outline-none focus:border-[#E8A317]"
            placeholder="Make your case (optional)"
            maxLength={80}
            value={caseText}
            onChange={(e) => setCaseText(e.target.value)}
          />
          <button
            className="w-full rounded-lg bg-[#E8A317] px-4 py-3 font-semibold text-black disabled:opacity-50"
            disabled={busy}
            onClick={submit}
          >
            Submit
          </button>
        </>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}
    </main>
  )
}