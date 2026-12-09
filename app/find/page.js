'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase, ensureUser } from '@/app/lib/supabase'
import { CHALLENGES } from '@/app/lib/challenges'

const pickChallenge = () => CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]
const quiet = () => {}

export default function FindPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const timer = useRef(null)
  const channel = useRef(null)
  const done = useRef(false)

  useEffect(() => {
    try {
      setName(localStorage.getItem('sg_name') ?? '')
    } catch {}
    // Leaving the page cancels the search.
    return () => {
      stop()
      if (!done.current) supabase.rpc('cancel_match').then(quiet, quiet)
    }
  }, [])

  function stop() {
    clearInterval(timer.current)
    if (channel.current) supabase.removeChannel(channel.current)
    channel.current = null
  }

  function goToRoom(code) {
    if (done.current) return
    done.current = true
    stop()
    // Clear my queue row first so the next search starts fresh.
    supabase.rpc('cancel_match').then(quiet, quiet).finally(() => router.push(`/room/${code}`))
  }

  async function attempt(playerName) {
    const { data, error: rpcError } = await supabase.rpc('find_match', {
      p_name: playerName,
      p_challenge: pickChallenge(),
    })
    if (rpcError) throw rpcError
    if (data) goToRoom(data)
  }

  async function start() {
    const playerName = name.trim()
    if (!playerName) return setError('Enter a name first.')
    setError('')
    setSearching(true)
    done.current = false
    try {
      localStorage.setItem('sg_name', playerName)
    } catch {}

    try {
      const user = await ensureUser()

      // Instant notice when someone matches with me...
      channel.current = supabase
        .channel(`queue:${user.id}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'match_queue', filter: `user_id=eq.${user.id}` },
          (payload) => payload.new.room_code && goToRoom(payload.new.room_code)
        )
        .subscribe()

      await attempt(playerName)

      // ...and a poll as heartbeat + fallback.
      timer.current = setInterval(() => attempt(playerName).catch(quiet), 8000)
    } catch (e) {
      stop()
      setError(e.message)
      setSearching(false)
    }
  }

  async function cancel() {
    stop()
    setSearching(false)
    await supabase.rpc('cancel_match').then(quiet, quiet)
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6 text-[#f2efe9]">
      {searching ? (
        <>
          <div className="text-center">
            <p className="text-2xl font-bold text-[#E8A317]">Finding an opponent…</p>
            <p className="mt-2 text-sm text-white/50">Keep this tab open. The hunt starts as soon as someone joins.</p>
          </div>
          <button
            className="w-full rounded-lg border border-white/20 px-4 py-3 text-white/70"
            onClick={cancel}
          >
            Cancel
          </button>
        </>
      ) : (
        <>
          <input
            className="w-full rounded-lg border border-white/10 bg-[#1a1a1a] px-4 py-3 outline-none focus:border-[#E8A317]"
            placeholder="Your name"
            maxLength={20}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            className="w-full rounded-lg bg-[#E8A317] px-4 py-3 font-semibold text-black"
            onClick={start}
          >
            Find opponent
          </button>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Link href="/play" className="text-center text-sm text-white/50 underline">
            Playing with friends? Create or join a room
          </Link>
        </>
      )}
    </main>
  )
}