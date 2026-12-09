'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, ensureUser } from '@/app/lib/supabase'
import { CHALLENGES } from '@/app/lib/challenges'
import Hunt from './Hunt'

export default function Lobby({ code }) {
  const [room, setRoom] = useState(null)
  const [players, setPlayers] = useState([])
  const [round, setRound] = useState(null)
  const [offset, setOffset] = useState(0)
  const [myId, setMyId] = useState(null)
  const [error, setError] = useState('')
  const [startError, setStartError] = useState('')
  const [starting, setStarting] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    let channel

    async function loadPlayers(roomId) {
      const { data } = await supabase
        .from('room_players')
        .select('user_id, name')
        .eq('room_id', roomId)
        .order('joined_at')
      if (active) setPlayers(data ?? [])
    }

    async function start() {
      try {
        const user = await ensureUser()
        if (!active) return
        setMyId(user.id)

        // Server clock offset so both players' timers line up.
        const { data: serverTime } = await supabase.rpc('server_now')
        if (!active) return
        if (serverTime) setOffset(Date.parse(serverTime) - Date.now())

        // RLS only returns rooms you have joined.
        const { data: r } = await supabase
          .from('rooms')
          .select('id, code, status, host_id')
          .eq('code', code)
          .maybeSingle()
        if (!active) return
        if (!r) return setError('not-joined')
        setRoom(r)

        await loadPlayers(r.id)
        if (!active) return

        const { data: latest } = await supabase
          .from('rounds')
          .select('*')
          .eq('room_id', r.id)
          .order('number', { ascending: false })
          .limit(1)
          .maybeSingle()
        if (!active) return
        if (latest) setRound(latest)
        setLoaded(true)

        channel = supabase
          .channel(`room:${r.id}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${r.id}` },
            () => loadPlayers(r.id)
          )
          .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${r.id}` },
            (payload) => setRoom((prev) => ({ ...prev, ...payload.new }))
          )
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'rounds', filter: `room_id=eq.${r.id}` },
            (payload) => setRound(payload.new)
          )
          .subscribe()
      } catch (e) {
        if (active) setError(e.message)
      }
    }

    start()
    return () => {
      active = false
      if (channel) supabase.removeChannel(channel)
    }
  }, [code])

  async function startHunt() {
    setStarting(true)
    setStartError('')
    const challenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]
    const { error: rpcError } = await supabase.rpc('start_round', {
      p_code: code,
      p_challenge: challenge,
    })
    if (rpcError) setStartError(rpcError.message)
    setStarting(false)
  }

  if (error === 'not-joined') {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6 text-[#f2efe9]">
        <p>You haven&apos;t joined room {code}, or it doesn&apos;t exist.</p>
        <Link href={`/play?code=${code}`} className="text-[#E8A317] underline">
          Join with this code
        </Link>
      </main>
    )
  }

  if (error) {
    return <main className="p-6 text-red-400">{error}</main>
  }

  if (!loaded) {
    return <main className="p-6 text-white/60">Loading…</main>
  }

  if (round && myId) {
    return <Hunt key={round.id} round={round} players={players} myId={myId} offset={offset} />
  }

  const ready = players.length === 2
  const isHost = room && myId && room.host_id === myId

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6 text-[#f2efe9]">
      <div className="text-center">
        <p className="text-sm text-white/50">Room code</p>
        <p className="text-5xl font-bold tracking-[0.3em] text-[#E8A317]">{code}</p>
        <p className="mt-2 text-sm text-white/50">Send this code to your rival.</p>
      </div>

      <ul className="flex flex-col gap-3">
        {[0, 1].map((i) => {
          const p = players[i]
          return (
            <li key={i} className="rounded-lg border border-white/10 bg-[#1a1a1a] px-4 py-3">
              {p ? (
                <>
                  {p.name}
                  {p.user_id === myId && <span className="text-white/40"> (you)</span>}
                  {p.user_id === room?.host_id && <span className="text-white/40"> · host</span>}
                </>
              ) : (
                <span className="text-white/40">Waiting for rival…</span>
              )}
            </li>
          )
        })}
      </ul>

      {ready && isHost && (
        <button
          className="w-full rounded-lg bg-[#E8A317] px-4 py-3 font-semibold text-black disabled:opacity-50"
          disabled={starting}
          onClick={startHunt}
        >
          Start hunt
        </button>
      )}
      {ready && !isHost && (
        <p className="text-center text-sm text-white/60">Waiting for the host to start the hunt…</p>
      )}
      {startError && <p className="text-center text-sm text-red-400">{startError}</p>}
    </main>
  )
}