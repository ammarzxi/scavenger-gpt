import Link from "next/link";

const gridBg = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

const players = [
  {
    name: "MOCHI_88",
    tag: "YOU",
    rep: 1240,
    reason: "It’s a hat. Technically.",
    tone: { text: "text-accent", border: "border-accent", tint: "bg-accent/[0.06]", chip: "bg-accent text-background" },
  },
  {
    name: "TOASTER_KING",
    tag: "RIVAL",
    rep: 1185,
    reason: "Oven mitts are formal wear.",
    tone: { text: "text-[#7cc4e8]", border: "border-[#7cc4e8]", tint: "bg-[#7cc4e8]/[0.06]", chip: "bg-[#7cc4e8] text-background" },
  },
];

const steps = [
  { title: "Challenge", text: "Same ridiculous task for both." },
  { title: "Hunt", text: "Search the room against the clock." },
  { title: "Submit", text: "Show it to your cam. Lock it in." },
  { title: "Reveal", text: "Both submissions drop together." },
  { title: "Verdict", text: "The AI judge picks a winner." },
];

const scores = [
  { label: "Relevance", hint: "Fits the challenge", you: 8, rival: 6 },
  { label: "Creativity", hint: "Interesting take", you: 9, rival: 7 },
  { label: "Originality", hint: "Unexpected", you: 7, rival: 8 },
];

const youTotal = scores.reduce((sum, row) => sum + row.you, 0);
const rivalTotal = scores.reduce((sum, row) => sum + row.rival, 0);

const comments = {
  you: "Colander, handles, zero shame. Chicken gets the job.",
  rival: "Blue oven mitt. Hands wear those, not chickens. Embarrassing.",
};

const corners = [
  "left-2 top-2 border-l border-t",
  "right-2 top-2 border-r border-t",
  "bottom-2 left-2 border-b border-l",
  "bottom-2 right-2 border-b border-r",
];

function Colander() {
  return (
    <svg viewBox="0 0 200 150" className="h-full max-h-40 w-full" aria-hidden>
      <ellipse cx="100" cy="134" rx="66" ry="7" fill="rgba(0,0,0,0.45)" />
      <rect x="12" y="110" width="26" height="8" rx="4" fill="#a8740d" />
      <rect x="162" y="110" width="26" height="8" rx="4" fill="#a8740d" />
      <path d="M38 120 C38 60 162 60 162 120 Z" fill="#E8A317" />
      <rect x="92" y="68" width="16" height="9" rx="3" fill="#a8740d" />
      <rect x="34" y="118" width="132" height="9" rx="3" fill="#a8740d" />
      {[
        [100, 88], [80, 96], [120, 96], [62, 108], [100, 106], [138, 108], [80, 113], [120, 113],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.5" fill="#0b0b0c" />
      ))}
    </svg>
  );
}

function OvenMitt() {
  return (
    <svg viewBox="0 0 200 150" className="h-full max-h-40 w-full" aria-hidden>
      <ellipse cx="100" cy="138" rx="60" ry="7" fill="rgba(0,0,0,0.45)" />
      <path
        d="M64 128 V62 Q64 38 92 38 Q120 38 120 62 V78 L144 66 Q158 62 160 76 Q162 90 148 98 L120 112 V128 Z"
        fill="#7cc4e8"
      />
      <path d="M64 62 H120 M64 82 H120 M64 102 H120 M92 40 V114" stroke="rgba(11,11,12,0.25)" strokeWidth="2" fill="none" />
      <rect x="60" y="114" width="64" height="16" rx="3" fill="#4f8fb0" />
    </svg>
  );
}

function Cam({ player, cam, reverse, children }) {
  return (
    <div className="border border-white/10 bg-background">
      <div className={`relative aspect-[4/3] ${player.tone.tint}`} style={gridBg}>
        {corners.map((pos) => (
          <span key={pos} className={`absolute size-4 ${pos} ${player.tone.border}`} />
        ))}
        <span className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 font-mono text-[10px] tracking-widest text-muted">
          <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
          CAM {cam}
        </span>
        <div className="absolute inset-0 flex items-center justify-center px-8 pb-10 pt-8">{children}</div>
        <p className={`absolute inset-x-4 bottom-3 truncate border-l-2 bg-background/80 px-2 py-1 font-mono text-[11px] ${player.tone.border}`}>
          “{player.reason}”
        </p>
      </div>
      <div className={`flex items-center justify-between border-t border-white/10 px-4 py-3 ${reverse ? "flex-row-reverse text-right" : ""}`}>
        <div>
          <p className={`font-mono text-sm font-bold ${player.tone.text}`}>{player.name}</p>
          <p className="font-mono text-[10px] tracking-widest text-muted">
            {player.tag} · {player.rep} REP
          </p>
        </div>
        <span className={`px-2 py-1 font-mono text-[10px] font-bold tracking-widest ${player.tone.chip}`}>SUBMITTED</span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="font-mono text-sm font-bold tracking-widest">
          SCAVENGER<span className="text-accent">GPT</span>
        </span>
        <nav className="flex items-center gap-6 font-mono text-xs tracking-widest text-muted">
          <a href="#how" className="hidden hover:text-foreground sm:block">
            HOW IT WORKS
          </a>
          <Link href="/battle" className="border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-background">
            PLAY
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-10 pt-10 sm:pt-16" style={gridBg}>
        <div className="gap-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end">
          <h1 className="text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
            Find it.
            <br />
            Show it.
            <br />
            <span className="text-accent">Win it.</span>
          </h1>
          <div className="mt-8 max-w-sm lg:mt-0">
            <p className="text-lg text-muted">
              1v1 object hunts. Same ridiculous challenge, two players, one AI judge.
            </p>
            <Link
              href="/battle"
              className="mt-6 inline-flex items-center gap-3 bg-accent px-8 py-5 font-mono text-sm font-bold uppercase tracking-widest text-background shadow-[6px_6px_0_0_rgba(232,163,23,0.25)] transition hover:brightness-110"
            >
              Start a battle <span aria-hidden>→</span>
            </Link>
            <p className="mt-4 font-mono text-[10px] tracking-widest text-muted">
              PRIVATE ROOMS · GUEST ACCESS · ONE CHALLENGE, ONE WINNER
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6">
        <div className="border border-white/10 bg-surface">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 font-mono text-xs tracking-widest text-muted">
            <span className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-accent" />
              SAMPLE MATCH · ROOM K7QX
            </span>
            <span className="font-bold text-accent">REVEAL</span>
          </div>

          <div className="px-6 py-8 text-center sm:py-12">
            <p className="font-mono text-xs tracking-widest text-accent">CHALLENGE 014</p>
            <p className="mx-auto mt-3 max-w-3xl text-3xl font-black uppercase leading-[1.05] sm:text-5xl">
              Your chicken has a job interview. <span className="text-accent">Find it a hat.</span>
            </p>
            <p className="mt-4 font-mono text-xs tracking-widest text-muted">THE INTERVIEWER IS ALREADY WAITING</p>
          </div>

          <div className="grid items-center px-4 pb-6 md:grid-cols-[1fr_auto_1fr] md:px-6">
            <Cam player={players[0]} cam={1}>
              <Colander />
            </Cam>
            <div
              className="relative z-10 mx-auto -my-3 flex size-16 items-center justify-center bg-accent text-xl font-black italic text-background md:-mx-5 md:size-20 md:text-2xl"
              style={{ clipPath: "polygon(15% 0, 100% 0, 85% 100%, 0 100%)" }}
            >
              VS
            </div>
            <Cam player={players[1]} cam={2} reverse>
              <OvenMitt />
            </Cam>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-xs tracking-widest text-muted">BOTH SUBMISSIONS REVEALED AT THE SAME TIME</p>
            <div className="flex items-center gap-3 font-mono text-xs tracking-widest">
              <span className="text-foreground">2 / 2 LOCKED</span>
              <span className="flex gap-1">
                <span className="h-1.5 w-10 bg-accent" />
                <span className="h-1.5 w-10 bg-[#7cc4e8]" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto mt-24 max-w-6xl px-6">
        <ol className="grid divide-y divide-white/10 border-y border-white/10 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {steps.map((step, i) => (
            <li key={step.title} className="p-5">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h2 className="mt-2 text-xl font-black uppercase">{step.title}</h2>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-6">
        <div className="border border-white/10 bg-surface">
          <div
            className="relative overflow-hidden bg-accent px-6 pb-20 pt-10 text-background sm:px-10 sm:pb-24 sm:pt-14"
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 86%, 0 100%)" }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-4 -top-10 select-none text-[14rem] font-black leading-none text-background/10 sm:text-[22rem]"
            >
              W
            </span>
            <p className="font-mono text-xs font-bold tracking-widest">VERDICT · SAMPLE MATCH</p>
            <p className="mt-2 text-5xl font-black uppercase leading-none sm:text-7xl md:text-8xl lg:text-9xl">Scavenged</p>
            <p className="mt-3 font-mono text-sm font-bold tracking-widest">MOCHI_88 TAKES IT</p>
            <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs font-bold tracking-widest">
              <span className="bg-background px-3 py-1.5 text-accent">
                {youTotal} – {rivalTotal}
              </span>
              <span className="bg-background px-3 py-1.5 text-accent">+25 REP</span>
            </div>
          </div>

          <div className="grid md:grid-cols-2">
            <div className="border-t-4 border-accent bg-accent/[0.06] p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="bg-accent px-2 py-1 font-mono text-xs font-black tracking-widest text-background">SCAVENGED</span>
                  <p className="mt-3 font-mono text-lg font-bold text-accent">MOCHI_88</p>
                  <p className="font-mono text-[10px] tracking-widest text-muted">YOU · +25 REP</p>
                </div>
                <p className="text-6xl font-black leading-none text-accent">
                  {youTotal}
                  <span className="text-xl text-muted">/30</span>
                </p>
              </div>
              <p className="mt-5 border-l-2 border-accent pl-4 text-xl font-bold leading-snug">“{comments.you}”</p>
            </div>

            <div className="border-t-4 border-white/10 p-6 sm:p-8 md:border-l md:border-l-white/10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block -rotate-3 border-2 border-[#7cc4e8] px-2 py-0.5 font-mono text-xs font-black tracking-widest text-[#7cc4e8]">
                    FUMBLED
                  </span>
                  <p className="mt-3 font-mono text-lg font-bold text-[#7cc4e8]">TOASTER_KING</p>
                  <p className="font-mono text-[10px] tracking-widest text-muted">RIVAL · NO REP</p>
                </div>
                <p className="text-6xl font-black leading-none text-[#7cc4e8]/50">
                  {rivalTotal}
                  <span className="text-xl text-muted">/30</span>
                </p>
              </div>
              <p className="mt-5 border-l-2 border-white/20 pl-4 text-xl font-bold leading-snug text-foreground/70">“{comments.rival}”</p>
            </div>
          </div>

          <div className="border-t border-white/10 p-6 sm:p-8" style={gridBg}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs tracking-widest text-accent">HOW THE SCORE ADDS UP</p>
              <p className="font-mono text-[10px] tracking-widest text-muted">EACH CRITERION IS OUT OF 10 · TOTAL OUT OF 30</p>
            </div>

            <div className="mt-6 space-y-5">
              {scores.map((row) => (
                <div key={row.label} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-1 justify-end bg-white/5">
                      <div className="h-3 bg-accent" style={{ width: `${row.you * 10}%` }} />
                    </div>
                    <span className={`w-5 font-mono text-sm font-bold ${row.you >= row.rival ? "text-accent" : "text-muted"}`}>{row.you}</span>
                  </div>
                  <div className="w-24 text-center sm:w-32">
                    <p className="font-mono text-[9px] font-bold tracking-widest sm:text-[10px]">{row.label.toUpperCase()}</p>
                    <p className="hidden text-[10px] text-muted sm:block">{row.hint}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`w-5 text-right font-mono text-sm font-bold ${row.rival >= row.you ? "text-[#7cc4e8]" : "text-muted"}`}>{row.rival}</span>
                    <div className="flex-1 bg-white/5">
                      <div className="h-3 bg-[#7cc4e8]" style={{ width: `${row.rival * 10}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-white/10 pt-5">
              <div className="flex items-baseline justify-end gap-2">
                <span className="hidden font-mono text-xs text-muted sm:block">{scores.map((r) => r.you).join(" + ")} =</span>
                <span className="text-4xl font-black leading-none text-accent">{youTotal}</span>
              </div>
              <p className="w-24 text-center font-mono text-[10px] font-bold tracking-widest sm:w-32">TOTAL</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black leading-none text-[#7cc4e8]/50">{rivalTotal}</span>
                <span className="hidden font-mono text-xs text-muted sm:block">= {scores.map((r) => r.rival).join(" + ")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-6 pb-12">
        <div className="flex flex-col items-start justify-between gap-8 border border-accent/40 p-8 sm:p-12 lg:flex-row lg:items-center" style={gridBg}>
          <h2 className="text-4xl font-black uppercase leading-none sm:text-6xl">
            Your challenge
            <br />
            is waiting.
          </h2>
          <Link
            href="/battle"
            className="inline-flex items-center gap-3 bg-accent px-8 py-5 font-mono text-sm font-bold uppercase tracking-widest text-background shadow-[6px_6px_0_0_rgba(232,163,23,0.25)] transition hover:brightness-110"
          >
            Start a battle <span aria-hidden>→</span>
          </Link>
        </div>
        <p className="mt-8 font-mono text-[10px] tracking-widest text-muted">© 2026 SCAVENGERGPT · PRIVATE ROOMS · NO SIGN-UP</p>
      </section>
    </main>
  );
}