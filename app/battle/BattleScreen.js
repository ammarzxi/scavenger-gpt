"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import Link from "next/link";
import {
  HUNT_SECONDS,
  player,
  opponents,
  challenges,
  criteria,
  pickChallenge,
  pickOpponent,
  makeRound,
  judge,
  photoEntry,
} from "./mockBattle";

const REVEAL_MS = 4500;

const gridBg = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
  backgroundSize: "32px 32px",
};

const tone = {
  you: { text: "text-accent", border: "border-accent", bg: "bg-accent", tint: "bg-accent/[0.06]" },
  rival: { text: "text-[#7cc4e8]", border: "border-[#7cc4e8]", bg: "bg-[#7cc4e8]", tint: "bg-[#7cc4e8]/[0.06]" },
};

const cta =
  "inline-flex items-center justify-center gap-3 bg-accent px-8 py-5 font-mono text-sm font-bold uppercase tracking-widest text-background shadow-[6px_6px_0_0_rgba(232,163,23,0.25)] transition hover:brightness-110";
const ghost =
  "inline-flex items-center justify-center border border-white/20 px-6 py-5 font-mono text-sm font-bold uppercase tracking-widest text-muted transition hover:border-white/40 hover:text-foreground";

const corners = [
  "left-2 top-2 border-l border-t",
  "right-2 top-2 border-r border-t",
  "bottom-2 left-2 border-b border-l",
  "bottom-2 right-2 border-b border-r",
];

const initial = {
  phase: "intro",
  match: 1,
  rep: 1240,
  challenge: challenges[0],
  used: [challenges[0].id],
  opponent: opponents[0],
  count: 3,
  endsAt: 0,
  timeLeft: HUNT_SECONDS,
  options: [],
  plan: null,
  pick: 0,
  caseText: "",
  photo: null,
  mine: null,
  theirs: null,
  result: null,
  rematch: "idle",
  judgeStatus: "none", // none | loading | error | done
  revealOver: false,
};

// Moves to the reveal. A real photo vs. a real rival submission goes to the AI judge.
function resolve(state) {
  const result = judge(state.mine, state.theirs);
  const real = result.kind === "judged" && Boolean(state.mine.object.photo);
  return { ...state, phase: "reveal", result, revealOver: false, judgeStatus: real ? "loading" : "none" };
}

function reducer(state, action) {
  switch (action.type) {
    case "ready":
      return {
        ...state,
        phase: "countdown",
        count: 3,
        timeLeft: HUNT_SECONDS,
        options: action.options,
        plan: action.plan,
        pick: 0,
        caseText: "",
        photo: null,
        mine: null,
        theirs: null,
        result: null,
        judgeStatus: "none",
        revealOver: false,
      };
    case "count":
      if (state.count > 1) return { ...state, count: state.count - 1 };
      return { ...state, phase: "hunt", endsAt: action.now + HUNT_SECONDS * 1000 };
    case "tick": {
      if (!["hunt", "submit", "waiting"].includes(state.phase)) return state;
      const timeLeft = Math.max(0, Math.ceil((state.endsAt - action.now) / 1000));
      const elapsed = HUNT_SECONDS - timeLeft;
      const next = { ...state, timeLeft };
      if (!next.theirs && next.plan.at !== null && elapsed >= next.plan.at) {
        next.theirs = { object: next.plan.object, text: next.plan.text };
      }
      if (timeLeft === 0 || (next.mine && next.theirs)) return resolve(next);
      if (timeLeft === state.timeLeft && next.theirs === state.theirs) return state;
      return next;
    }
    case "toSubmit":
      return state.phase === "hunt" ? { ...state, phase: "submit" } : state;
    case "pick":
      return { ...state, pick: action.index };
    case "caseText":
      return { ...state, caseText: action.value.slice(0, 80) };
    case "photo":
      return { ...state, photo: action.value };
    case "lock": {
      if (state.phase !== "submit") return state;
      const next = {
        ...state,
        phase: "waiting",
        mine: { object: action.entry ?? state.options[state.pick], text: state.caseText.trim() },
      };
      return next.theirs ? resolve(next) : next;
    }
    case "revealOver":
      return { ...state, revealOver: true };
    case "judged": {
      if (!state.mine) return state;
      const mine = { ...state.mine, object: { ...state.mine.object, scores: action.scores, line: action.line } };
      return { ...state, mine, result: judge(mine, state.theirs), judgeStatus: "done" };
    }
    case "judgeError":
      return { ...state, judgeStatus: "error" };
    case "judgeRetry":
      return { ...state, judgeStatus: "loading" };
    case "judgeSkip":
      return { ...state, judgeStatus: "done" };
    case "verdict":
      return state.phase === "reveal" ? { ...state, phase: "verdict", rep: state.rep + state.result.rep } : state;
    case "rematchWait":
      return { ...state, rematch: "waiting" };
    case "rematchAccepted":
      return { ...state, rematch: "accepted" };
    case "rematchDeclined":
      return { ...state, rematch: "declined" };
    case "next":
      return {
        ...state,
        phase: "intro",
        match: state.match + 1,
        challenge: action.challenge,
        used: action.used,
        opponent: action.opponent,
        photo: null,
        mine: null,
        theirs: null,
        result: null,
        rematch: "idle",
        judgeStatus: "none",
        revealOver: false,
      };
    default:
      return state;
  }
}

function youStatus(state) {
  if (state.mine) return "LOCKED IN";
  return state.phase === "submit" ? "SUBMITTING..." : "HUNTING...";
}

function rivalStatus(state) {
  if (state.theirs) return "LOCKED IN";
  const elapsed = HUNT_SECONDS - state.timeLeft;
  return state.plan.at !== null && elapsed >= state.plan.at - 6 ? "SUBMITTING..." : "HUNTING...";
}

function Fighter({ side, name, tag, rep, status, right }) {
  const t = tone[side];
  const on = status === "LOCKED IN" || status === "READY";
  return (
    <div className={`relative min-w-0 border border-white/10 bg-surface p-3 sm:p-4 ${right ? "text-right" : ""}`}>
      <span className={`absolute inset-x-0 top-0 h-0.5 ${t.bg}`} />
      <p className={`truncate font-mono text-xs font-bold sm:text-sm ${t.text}`}>{name}</p>
      <p className="font-mono text-[10px] tracking-widest text-muted">
        {tag} · {rep} REP
      </p>
      <span
        className={`mt-3 inline-block px-2 py-1 font-mono text-[10px] font-bold tracking-widest ${
          on ? `${t.bg} text-background` : "border border-white/20 text-muted"
        }`}
      >
        {status}
      </span>
    </div>
  );
}

function Vs() {
  return (
    <div
      className="relative z-10 mx-auto -my-3 flex size-16 items-center justify-center bg-accent text-xl font-black italic text-background md:-mx-5 md:size-20 md:text-2xl"
      style={{ clipPath: "polygon(15% 0, 100% 0, 85% 100%, 0 100%)" }}
    >
      VS
    </div>
  );
}

function Hud({ state }) {
  const urgent = state.timeLeft <= 10;
  return (
    <div className="pt-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:gap-3">
        <Fighter side="you" name={player.name} tag="YOU" rep={state.rep} status={youStatus(state)} />
        <div className="flex flex-col items-center justify-center px-1 sm:px-6">
          <p className="font-mono text-[10px] tracking-widest text-muted">TIME LEFT</p>
          <p className={`font-mono text-5xl font-black sm:text-7xl ${urgent ? "animate-pulse text-red-400" : "text-accent"}`}>
            {state.timeLeft}
          </p>
        </div>
        <Fighter side="rival" right name={state.opponent.name} tag="RIVAL" rep={state.opponent.rep} status={rivalStatus(state)} />
      </div>
      <div className="mt-3 h-1.5 bg-white/10">
        <div
          className={`h-full transition-[width] duration-300 ease-linear ${urgent ? "bg-red-400" : "bg-accent"}`}
          style={{ width: `${(state.timeLeft / HUNT_SECONDS) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Intro({ state, onReady }) {
  const { challenge, opponent, rep, match } = state;
  return (
    <section className="pt-8 text-center sm:pt-14">
      <p className="font-mono text-xs tracking-widest text-accent">CHALLENGE {String(match).padStart(2, "0")}</p>
      <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-black uppercase leading-[1.02] sm:text-6xl lg:text-7xl">
        {challenge.setup} <span className="text-accent">{challenge.task}</span>
      </h1>
      <p className="mt-4 font-mono text-xs tracking-widest text-muted">{challenge.sub}</p>

      <div className="mx-auto mt-10 grid max-w-3xl items-center text-left md:grid-cols-[1fr_auto_1fr]">
        <Fighter side="you" name={player.name} tag="YOU" rep={rep} status="NOT READY" />
        <Vs />
        <Fighter side="rival" right name={opponent.name} tag="RIVAL" rep={opponent.rep} status="READY" />
      </div>

      <p className="mt-10 text-lg text-muted">Find an object that fits. Show it. Best interpretation wins.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 font-mono text-[10px] tracking-widest text-muted">
        <span>{HUNT_SECONDS} SECONDS</span>
        <span>ONE SUBMISSION</span>
        <span>REVEALED TOGETHER</span>
      </div>
      <button onClick={onReady} className={`${cta} mt-8`}>
        I&apos;m ready <span aria-hidden>→</span>
      </button>
    </section>
  );
}

function Countdown({ state }) {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="font-mono text-xs tracking-widest text-muted">THE HUNT STARTS IN</p>
      <p key={state.count} className="animate-pop text-[10rem] font-black leading-none text-accent sm:text-[16rem]">
        {state.count}
      </p>
      <p className="max-w-xl text-xl font-bold uppercase">{state.challenge.task}</p>
    </section>
  );
}

function Hunt({ state, dispatch }) {
  return (
    <>
      <Hud state={state} />
      <section className="mx-auto mt-10 max-w-3xl text-center">
        <div className="relative mx-auto size-28 rounded-full border border-white/10">
          <div
            className="absolute inset-0 animate-spin rounded-full"
            style={{ background: "conic-gradient(from 0deg, rgba(232,163,23,0.4), transparent 25%)", animationDuration: "3s" }}
          />
          <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </div>
        <p className="mt-6 font-mono text-xs tracking-widest text-accent">GO! THE HUNT IS ON</p>
        <p className="mt-3 font-mono text-xs tracking-widest text-muted">{state.challenge.setup.toUpperCase()}</p>
        <h1 className="mt-2 text-4xl font-black uppercase leading-[1.02] sm:text-6xl">{state.challenge.task}</h1>
        <p className="mx-auto mt-6 max-w-md text-muted">Grab something nearby that fits. Anything counts if you can defend it.</p>
        <button onClick={() => dispatch({ type: "toSubmit" })} className={`${cta} mt-8`}>
          I found something <span aria-hidden>→</span>
        </button>
        <p className="mt-3 font-mono text-[10px] tracking-widest text-muted">THE CLOCK KEEPS RUNNING</p>
      </section>
    </>
  );
}

function Submit({ state, dispatch }) {
  const videoRef = useRef(null);
  const [cam, setCam] = useState(() => (navigator.mediaDevices ? "starting" : "off"));
  const picked = state.options[state.pick];
  const live = cam === "live";

  useEffect(() => {
    if (!navigator.mediaDevices) return;
    let stopped = false;
    let stream;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        videoRef.current.srcObject = s;
        setCam("live");
      })
      .catch(() => {
        if (!stopped) setCam("off");
      });
    return () => {
      stopped = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function snap() {
    const v = videoRef.current;
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = Math.round((640 * v.videoHeight) / v.videoWidth) || 480;
    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    dispatch({ type: "photo", value: c.toDataURL("image/jpeg", 0.7) });
  }

  return (
    <>
      <Hud state={state} />
      <section className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden border border-white/10 bg-background" style={gridBg}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 size-full object-cover ${live ? "" : "hidden"}`}
            />
            {state.photo && <img src={state.photo} alt="Your submission" className="absolute inset-0 size-full object-cover" />}
            {corners.map((pos) => (
              <span key={pos} className={`absolute size-4 border-accent ${pos}`} />
            ))}
            <span className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 font-mono text-[10px] tracking-widest text-muted">
              <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
              {live ? (state.photo ? "PHOTO TAKEN" : "CAM 1 · LIVE") : "CAM 1 · PLACEHOLDER"}
            </span>
            {!state.photo && <span className="absolute inset-x-0 h-px animate-scan bg-accent/60" />}
            {cam === "starting" && (
              <p className="absolute inset-0 flex items-center justify-center font-mono text-xs tracking-widest text-muted">
                STARTING CAMERA...
              </p>
            )}
            {cam === "off" && (
              <>
                <div className="absolute inset-0 flex flex-col items-center justify-center pb-6">
                  <span key={state.pick} className="animate-pop text-8xl sm:text-9xl">
                    {picked.emoji}
                  </span>
                  <p className="mt-3 font-mono text-xs tracking-widest">{picked.name.toUpperCase()}</p>
                </div>
                <p className="absolute inset-x-0 bottom-3 text-center font-mono text-[10px] tracking-widest text-muted">
                  NO CAMERA · PICK WHAT YOU&apos;RE HOLDING UP
                </p>
              </>
            )}
          </div>

          {live && (
            <div className="mt-3 flex gap-3">
              {state.photo ? (
                <button onClick={() => dispatch({ type: "photo", value: null })} className={`${ghost} flex-1`}>
                  Retake
                </button>
              ) : (
                <button onClick={snap} className={`${cta} flex-1`}>
                  Take photo
                </button>
              )}
            </div>
          )}

          {cam === "off" && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {state.options.map((o, i) => (
                <button
                  key={o.name}
                  onClick={() => dispatch({ type: "pick", index: i })}
                  className={`border p-2 text-center transition ${
                    i === state.pick ? "border-accent bg-accent/10" : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <span className="block text-2xl">{o.emoji}</span>
                  <span className="block truncate font-mono text-[9px] tracking-widest text-muted">{o.name.toUpperCase()}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="font-mono text-xs tracking-widest text-accent">THE CHALLENGE</p>
          <p className="mt-2 text-2xl font-black uppercase leading-tight sm:text-3xl">{state.challenge.task}</p>
          <label htmlFor="case" className="mt-6 font-mono text-xs tracking-widest text-muted">
            MAKE YOUR CASE <span className="text-white/40">(OPTIONAL)</span>
          </label>
          <input
            id="case"
            value={state.caseText}
            maxLength={80}
            onChange={(e) => dispatch({ type: "caseText", value: e.target.value })}
            placeholder="Why does this count?"
            className="mt-2 border border-white/15 bg-background px-4 py-3 outline-none focus:border-accent"
          />
          <p className="mt-1 text-right font-mono text-[10px] tracking-widest text-muted">{state.caseText.length}/80</p>
          <button
            disabled={cam === "starting" || (live && !state.photo)}
            onClick={() => dispatch({ type: "lock", entry: state.photo ? photoEntry(state.photo) : null })}
            className={`${cta} mt-4 disabled:opacity-40`}
          >
            Submit &amp; lock in
          </button>
          <p className="mt-3 font-mono text-[10px] tracking-widest text-muted">NO TAKE-BACKS. YOUR PICK STAYS HIDDEN UNTIL THE REVEAL.</p>
        </div>
      </section>
    </>
  );
}

function Waiting({ state }) {
  const status = rivalStatus(state);
  return (
    <>
      <Hud state={state} />
      <section className="mx-auto mt-12 max-w-2xl text-center">
        <div className="mx-auto flex size-28 items-center justify-center border-2 border-accent bg-accent/10">
          <svg viewBox="0 0 24 24" className="size-14 text-accent" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="5" y="11" width="14" height="10" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>
        <p className="mt-6 text-3xl font-black uppercase sm:text-5xl">Submission locked</p>
        <p className="mx-auto mt-4 max-w-md text-muted">
          Hidden until both players are in. The reveal starts the moment {state.opponent.name} locks in, or when time runs out.
        </p>
        <p className="mt-6 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#7cc4e8]">
          <span className="size-2 animate-pulse rounded-full bg-[#7cc4e8]" />
          {state.opponent.name}: {status}
        </p>
      </section>
    </>
  );
}

function Entry({ side, name, sub, anim }) {
  const t = tone[side];
  return (
    <div className={`border border-white/10 bg-background ${anim}`}>
      <div className={`flex aspect-[4/3] items-center justify-center overflow-hidden ${t.tint}`} style={gridBg}>
        {sub ? (
          sub.object.photo ? (
            <img src={sub.object.photo} alt="" className="size-full object-cover" />
          ) : (
            <span className="text-8xl sm:text-9xl">{sub.object.emoji}</span>
          )
        ) : (
          <p className="font-mono text-xs tracking-widest text-muted">NO SUBMISSION</p>
        )}
      </div>
      <div className="border-t border-white/10 px-4 py-3">
        <p className={`font-mono text-sm font-bold ${t.text}`}>{name}</p>
        <p className="font-mono text-[10px] tracking-widest text-muted">{sub ? sub.object.name.toUpperCase() : "TIME RAN OUT"}</p>
        {sub && sub.text ? <p className={`mt-2 border-l-2 pl-2 text-sm italic ${t.border}`}>“{sub.text}”</p> : null}
      </div>
    </div>
  );
}

function Reveal({ state, dispatch }) {
  const loading = state.judgeStatus === "loading";
  const failed = state.judgeStatus === "error";

  return (
    <section className="pt-10">
      <p className="text-center font-mono text-xs tracking-widest text-accent">THE REVEAL</p>
      <h1 className="mx-auto mt-3 max-w-3xl text-center text-2xl font-black uppercase sm:text-4xl">{state.challenge.task}</h1>
      <div className="mt-8 grid items-center md:grid-cols-[1fr_auto_1fr]">
        <Entry side="you" name={player.name} sub={state.mine} anim="animate-slam-left" />
        <Vs />
        <Entry side="rival" name={state.opponent.name} sub={state.theirs} anim="animate-slam-right" />
      </div>
      <div className="mx-auto mt-8 max-w-md text-center">
        <p className="font-mono text-xs tracking-widest text-muted">
          {failed
            ? "THE JUDGE DROPPED THE BALL."
            : loading && state.revealOver
              ? "THE JUDGE IS STILL LOOKING..."
              : state.result.kind === "judged"
                ? "THE JUDGE IS COMPARING BOTH..."
                : "SETTLING THE RESULT..."}
        </p>
        <div className="mt-3 h-1.5 bg-white/10">
          <div className="h-full animate-fill bg-accent" />
        </div>
        {failed ? (
          <div className="mt-4 flex justify-center gap-3">
            <button onClick={() => dispatch({ type: "judgeRetry" })} className={ghost}>
              Retry
            </button>
            <button onClick={() => dispatch({ type: "judgeSkip" })} className={ghost}>
              Use mock score
            </button>
          </div>
        ) : (
          <button
            disabled={loading}
            onClick={() => dispatch({ type: "revealOver" })}
            className="mt-4 font-mono text-[10px] tracking-widest text-muted hover:text-foreground disabled:opacity-40"
          >
            SKIP →
          </button>
        )}
      </div>
    </section>
  );
}

function comment(result, side, sub) {
  if (result.kind === "judged") return sub.object.line;
  if (result.kind === "none") return "Nothing submitted. The clock wins this one.";
  return result.winner === side ? "Actually submitted something. Low bar, cleared." : "Ran out the clock with nothing to show.";
}

function Verdict({ state, dispatch }) {
  const { result, mine, theirs, opponent, rematch } = state;
  const none = result.winner === null;
  const won = result.winner === "you";
  const word = none ? "No contest" : won ? "Scavenged" : "Fumbled";
  const bandTone = none ? "bg-white/10 text-foreground" : won ? "bg-accent text-background" : "bg-[#7cc4e8] text-background";
  const takes = none ? "NOBODY SUBMITTED" : `${won ? player.name : opponent.name} TAKES IT`;
  const watermark = none ? "–" : won ? "W" : "L";
  const sides = [
    { key: "you", name: player.name, sub: mine, score: result.you },
    { key: "rival", name: opponent.name, sub: theirs, score: result.rival },
  ];

  return (
    <section className="pt-8">
      <div className="border border-white/10 bg-surface">
        <div
          className={`relative overflow-hidden px-6 pb-20 pt-10 sm:px-10 sm:pb-24 sm:pt-14 ${bandTone}`}
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 86%, 0 100%)" }}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-4 -top-10 select-none text-[14rem] font-black leading-none opacity-10 sm:text-[22rem]"
          >
            {watermark}
          </span>
          <p className="font-mono text-xs font-bold tracking-widest">VERDICT · {state.challenge.task.toUpperCase()}</p>
          <p className="mt-2 animate-stamp text-5xl font-black uppercase leading-none sm:text-7xl md:text-8xl lg:text-9xl">{word}</p>
          <p className="mt-3 font-mono text-sm font-bold tracking-widest">{takes}</p>
          <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs font-bold tracking-widest">
            <span className="bg-background px-3 py-1.5 text-foreground">
              {result.kind === "judged" ? `${result.you} – ${result.rival}` : result.kind === "forfeit" ? "BY FORFEIT" : "NO SCORE"}
            </span>
            <span className="bg-background px-3 py-1.5 text-accent">{result.rep ? `+${result.rep} REP` : "NO REP"}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2">
          {sides.map((s) => {
            const t = tone[s.key];
            const isWinner = result.winner === s.key;
            const isLoser = result.winner !== null && !isWinner;
            return (
              <div
                key={s.key}
                className={`border-t-4 p-6 sm:p-8 md:border-l md:border-l-white/10 md:first:border-l-0 ${
                  isWinner ? `${t.border} ${t.tint}` : "border-white/10"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    {isWinner && <span className={`${t.bg} px-2 py-1 font-mono text-xs font-black tracking-widest text-background`}>SCAVENGED</span>}
                    {isLoser && (
                      <span className={`inline-block -rotate-3 border-2 px-2 py-0.5 font-mono text-xs font-black tracking-widest ${t.border} ${t.text}`}>
                        FUMBLED
                      </span>
                    )}
                    <p className={`mt-3 truncate font-mono text-lg font-bold ${t.text}`}>{s.name}</p>
                    <p className="font-mono text-[10px] tracking-widest text-muted">
                      {s.key === "you" ? (result.rep ? `YOU · +${result.rep} REP` : "YOU · NO REP") : "RIVAL"}
                    </p>
                  </div>
                  <p className={`text-6xl font-black leading-none ${t.text} ${isLoser ? "opacity-50" : ""}`}>
                    {s.score ?? "—"}
                    {s.score !== undefined && <span className="text-xl text-muted">/30</span>}
                  </p>
                </div>
                <p className={`mt-5 border-l-2 pl-4 text-xl font-bold leading-snug ${isLoser ? "border-white/20 text-foreground/70" : t.border}`}>
                  “{comment(result, s.key, s.sub)}”
                </p>
              </div>
            );
          })}
        </div>

        {result.kind === "judged" && (
          <div className="border-t border-white/10 p-6 sm:p-8" style={gridBg}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs tracking-widest text-accent">HOW THE SCORE ADDS UP</p>
              <p className="font-mono text-[10px] tracking-widest text-muted">EACH CRITERION IS OUT OF 10 · TOTAL OUT OF 30</p>
            </div>
            <div className="mt-6 space-y-5">
              {criteria.map((c, i) => {
                const you = mine.object.scores[i];
                const rival = theirs.object.scores[i];
                return (
                  <div key={c.label} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-1 justify-end bg-white/5">
                        <div className="h-3 bg-accent" style={{ width: `${you * 10}%` }} />
                      </div>
                      <span className={`w-5 font-mono text-sm font-bold ${you >= rival ? "text-accent" : "text-muted"}`}>{you}</span>
                    </div>
                    <div className="w-24 text-center sm:w-32">
                      <p className="font-mono text-[9px] font-bold tracking-widest sm:text-[10px]">{c.label.toUpperCase()}</p>
                      <p className="hidden text-[10px] text-muted sm:block">{c.hint}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`w-5 text-right font-mono text-sm font-bold ${rival >= you ? "text-[#7cc4e8]" : "text-muted"}`}>{rival}</span>
                      <div className="flex-1 bg-white/5">
                        <div className="h-3 bg-[#7cc4e8]" style={{ width: `${rival * 10}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-white/10 pt-5">
              <div className="flex items-baseline justify-end gap-2">
                <span className="hidden font-mono text-xs text-muted sm:block">{mine.object.scores.join(" + ")} =</span>
                <span className="text-4xl font-black leading-none text-accent">{result.you}</span>
              </div>
              <p className="w-24 text-center font-mono text-[10px] font-bold tracking-widest sm:w-32">TOTAL</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black leading-none text-[#7cc4e8]">{result.rival}</span>
                <span className="hidden font-mono text-xs text-muted sm:block">= {theirs.object.scores.join(" + ")}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 border border-white/10 bg-surface p-6 sm:p-8">
        {rematch === "idle" && (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-3xl font-black uppercase">Run it back?</p>
              <p className="mt-1 font-mono text-[10px] tracking-widest text-muted">SAME ROOM · NEW CHALLENGE · BOTH MUST AGREE</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => dispatch({ type: "rematchWait" })} className={cta}>
                Play Again <span aria-hidden>→</span>
              </button>
              <Link href="/" className={ghost}>
                Leave
              </Link>
            </div>
          </div>
        )}
        {(rematch === "waiting" || rematch === "accepted") && (
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-bold tracking-widest">
            <span className="bg-accent px-3 py-2 text-background">{player.name} · READY</span>
            {rematch === "accepted" ? (
              <span className="bg-[#7cc4e8] px-3 py-2 text-background">{opponent.name} · READY</span>
            ) : (
              <span className="animate-pulse border border-white/20 px-3 py-2 text-muted">{opponent.name} · THINKING...</span>
            )}
            <span className="text-muted">{rematch === "accepted" ? "NEW CHALLENGE INCOMING" : "WAITING FOR YOUR OPPONENT"}</span>
          </div>
        )}
        {rematch === "declined" && (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-3xl font-black uppercase">{opponent.name} left the room</p>
              <p className="mt-1 font-mono text-[10px] tracking-widest text-muted">NO REMATCH THIS TIME</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => dispatch({ type: "next", ...pickChallenge(state.used), opponent: pickOpponent(opponent) })}
                className={cta}
              >
                Return to room
              </button>
              <Link href="/" className={ghost}>
                Leave
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function BattleScreen() {
  const [state, dispatch] = useReducer(reducer, initial);
  const { phase, rematch } = state;
  const live = phase === "hunt" || phase === "submit" || phase === "waiting";

  useEffect(() => {
    if (phase !== "countdown") return;
    const id = setInterval(() => dispatch({ type: "count", now: Date.now() }), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => dispatch({ type: "tick", now: Date.now() }), 250);
    return () => clearInterval(id);
  }, [live]);

  // The reveal always plays for REVEAL_MS before the verdict is allowed.
  useEffect(() => {
    if (phase !== "reveal") return;
    const id = setTimeout(() => dispatch({ type: "revealOver" }), REVEAL_MS);
    return () => clearTimeout(id);
  }, [phase]);

  // Sends the player's photo to the Groq judge while judgeStatus is "loading".
  useEffect(() => {
    if (state.judgeStatus !== "loading") return;
    let stale = false;
    fetch("/api/judge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image: state.mine.object.photo,
        challenge: `${state.challenge.setup} ${state.challenge.task}`,
        caseText: state.mine.text,
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => !stale && dispatch({ type: "judged", scores: d.scores, line: d.line }))
      .catch(() => !stale && dispatch({ type: "judgeError" }));
    return () => {
      stale = true;
    };
  }, [state.judgeStatus]);

  // Verdict opens once the reveal has played and the judge is done (or wasn't needed).
  useEffect(() => {
    if (phase === "reveal" && state.revealOver && (state.judgeStatus === "none" || state.judgeStatus === "done")) {
      dispatch({ type: "verdict" });
    }
  }, [phase, state.revealOver, state.judgeStatus]);

  useEffect(() => {
    if (rematch === "waiting") {
      const id = setTimeout(
        () => dispatch({ type: Math.random() < 0.1 ? "rematchDeclined" : "rematchAccepted" }),
        1200 + Math.random() * 1600,
      );
      return () => clearTimeout(id);
    }
    if (rematch === "accepted") {
      const id = setTimeout(() => dispatch({ type: "next", ...pickChallenge(state.used), opponent: state.opponent }), 900);
      return () => clearTimeout(id);
    }
  }, [rematch, state.used, state.opponent]);

  return (
    <main className="min-h-screen overflow-x-hidden" style={gridBg}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-mono text-sm font-bold tracking-widest">
          SCAVENGER<span className="text-accent">GPT</span>
        </Link>
        <p className="hidden font-mono text-[10px] tracking-widest text-muted sm:block">ROOM K7QX · SIMULATED OPPONENT</p>
        <p className="font-mono text-xs tracking-widest text-muted">
          REP <span className="font-bold text-accent">{state.rep}</span>
        </p>
      </header>

      <div key={phase} className="mx-auto max-w-6xl animate-enter px-6 pb-16">
        {phase === "intro" && (
          <Intro
            state={state}
            onReady={() => {
              navigator.mediaDevices?.getUserMedia({ video: true }).then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => {});
              dispatch({ type: "ready", ...makeRound(state.challenge) });
            }}
          />
        )}
        {phase === "countdown" && <Countdown state={state} />}
        {phase === "hunt" && <Hunt state={state} dispatch={dispatch} />}
        {phase === "submit" && <Submit state={state} dispatch={dispatch} />}
        {phase === "waiting" && <Waiting state={state} />}
        {phase === "reveal" && <Reveal state={state} dispatch={dispatch} />}
        {phase === "verdict" && <Verdict state={state} dispatch={dispatch} />}
      </div>
    </main>
  );
}