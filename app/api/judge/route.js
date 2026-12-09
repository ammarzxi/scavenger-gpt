import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { WIN_REP, FORFEIT_REP, criteria } from "@/app/battle/mockBattle";

export const maxDuration = 60;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

// Scores one photo with the existing /api/judge route (same prompt, same model).
async function judgePhoto(origin, admin, sub, challenge) {
  const { data: file, error } = await admin.storage.from("submissions").download(sub.image_path);
  if (error) throw error;
  const image = `data:image/jpeg;base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`${origin}/api/judge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image, challenge, caseText: sub.case_text }),
    });
    if (!res.ok) continue;
    const d = await res.json();
    if (Array.isArray(d.scores) && d.scores.length === 3 && d.scores.every(Number.isFinite)) {
      return { scores: d.scores, line: String(d.line ?? "") };
    }
  }
  throw new Error("Judge failed");
}

// Higher total wins. Equal totals: first criterion (in order) where one side is higher.
// Still level on everything: no winner (a draw).
function decide(a, b) {
  if (a.total !== b.total) return { winner: a.total > b.total ? "a" : "b", tiebreak: null };
  for (let i = 0; i < criteria.length; i++) {
    if (a.scores[i] !== b.scores[i]) {
      return { winner: a.scores[i] > b.scores[i] ? "a" : "b", tiebreak: criteria[i].label };
    }
  }
  return { winner: null, tiebreak: null };
}

export async function POST(req) {
  const { roundId } = await req.json().catch(() => ({}));
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (!roundId || !token) return NextResponse.json({ error: "Bad request" }, { status: 400 });

  // Act as the caller: only a member of this room, once the round is revealed.
  const caller = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: revealed } = await caller.rpc("round_revealed", { rid: roundId });
  if (!revealed) return NextResponse.json({ error: "Not revealed yet" }, { status: 403 });

  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: existing } = await admin.from("verdicts").select("round_id").eq("round_id", roundId).maybeSingle();
  if (existing) return NextResponse.json({ status: "done" });

  // Only one caller judges. A claim older than 30s counts as abandoned.
  const stale = new Date(Date.now() - 30_000).toISOString();
  const { data: claimed } = await admin
    .from("rounds")
    .update({ judge_claimed_at: new Date().toISOString() })
    .eq("id", roundId)
    .or(`judge_claimed_at.is.null,judge_claimed_at.lt.${stale}`)
    .select("id, room_id, challenge");
  if (!claimed?.length) return NextResponse.json({ status: "pending" });
  const round = claimed[0];

  try {
    const { data: subs } = await admin
      .from("submissions")
      .select("user_id, image_path, case_text")
      .eq("round_id", roundId);

    let verdict;
    if (subs.length === 0) {
      verdict = { kind: "none", winner_id: null, results: {}, tiebreak: null, rep: 0 };
    } else if (subs.length === 1) {
      verdict = { kind: "forfeit", winner_id: subs[0].user_id, results: {}, tiebreak: null, rep: FORFEIT_REP };
    } else {
      const judged = await Promise.all(subs.map((s) => judgePhoto(req.nextUrl.origin, admin, s, round.challenge)));
      const results = {};
      subs.forEach((s, i) => {
        results[s.user_id] = { ...judged[i], total: judged[i].scores.reduce((sum, n) => sum + n, 0) };
      });
      const [a, b] = subs.map((s) => s.user_id);
      const { winner, tiebreak } = decide(results[a], results[b]);
      verdict = {
        kind: winner ? "judged" : "draw",
        winner_id: winner === "a" ? a : winner === "b" ? b : null,
        results,
        tiebreak,
        rep: winner ? WIN_REP : 0,
      };
    }

    await admin.from("verdicts").insert({ round_id: roundId, ...verdict });
    await admin.from("rooms").update({ status: "done" }).eq("id", round.room_id);
    return NextResponse.json({ status: "done" });
  } catch {
    // Release the claim so a retry can pick it up straight away.
    await admin.from("rounds").update({ judge_claimed_at: null }).eq("id", roundId);
    return NextResponse.json({ error: "Judge failed" }, { status: 502 });
  }
}