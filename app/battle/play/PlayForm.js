'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ensureUser, supabase } from '@/app/lib/supabase'

export default function PlayForm({ initialCode }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [code, setCode] = useState(initialCode.toUpperCase())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(rpc, args) {
    if (!name.trim()) return setError('Enter a name first.')
    setBusy(true)
    setError('')
    try {
      await ensureUser()
      const { data, error } = await supabase.rpc(rpc, args)
      if (error) throw error
      router.push(`/room/${data}`)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  const input =
    'w-full rounded-lg border border-white/10 bg-[#1a1a1a] px-4 py-3 text-[#f2efe9] outline-none focus:border-[#E8A317]'
  const primary =
    'w-full rounded-lg bg-[#E8A317] px-4 py-3 font-semibold text-black disabled:opacity-50'

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6 text-[#f2efe9]">
      <input
        className={input}
        placeholder="Your name"
        maxLength={20}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <button
        className={primary}
        disabled={busy}
        onClick={() => run('create_room', { p_name: name })}
      >
        Create room
      </button>

      <div className="flex items-center gap-3 text-sm text-white/40">
        <span className="h-px flex-1 bg-white/10" />
        or join a friend
        <span className="h-px flex-1 bg-white/10" />
      </div>

      <input
        className={`${input} text-center text-xl tracking-[0.3em] uppercase`}
        placeholder="CODE"
        maxLength={5}
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
      />
      <button
        className="w-full rounded-lg border border-[#E8A317] px-4 py-3 font-semibold text-[#E8A317] disabled:opacity-50"
        disabled={busy || code.length < 5}
        onClick={() => run('join_room', { p_code: code, p_name: name })}
      >
        Join room
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}
    </main>
  )
}