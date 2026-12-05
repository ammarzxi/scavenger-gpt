<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# ScavengerGPT — Project Instructions

## 1. Project Overview

ScavengerGPT is a competitive 1v1 object-finding game.

Two players receive the same ridiculous challenge, find an object that fits, present their submissions, and compete against each other. An AI judge evaluates both submissions and declares a winner.

The experience should feel like a proper competitive game built around a deliberately silly concept.

**Core loop:**

Battle → Reveal → AI Verdict → Rematch → Repeat

The immediate goal is to prove that one battle is entertaining enough to make players want another.

---

## 2. Tech Stack

- Next.js App Router
- JavaScript only (no TypeScript)
- Tailwind CSS v4
- Supabase
- Lucide React

Follow the versions already installed in the project.

### Next.js Documentation

This project may use Next.js APIs and conventions that differ from older versions.

Before writing or modifying code:

- Read the relevant documentation inside `node_modules/next/dist/docs/`.
- Check the installed version's conventions and deprecation notices.
- Do not rely on outdated Next.js examples or assumptions.
- Follow the project's installed Next.js documentation when implementing features.

---

## 3. Coding Rules

### General

- Read existing code before making changes.
- Keep implementations simple and readable.
- Avoid unnecessary dependencies and abstractions.
- Don't create unnecessary files.
- Don't rewrite unrelated components.
- Use Server Components by default.
- Use Client Components only when necessary.
- Keep server-side logic on the server.
- Never expose secret environment variables.

### Code Style

Treat my existing projects, especially `clipnotes`, as references for my coding style.

Follow existing conventions for:

- Naming.
- Component structure.
- Folder organization.
- Formatting.
- Data fetching.
- Server actions.
- Client and server boundaries.

Prioritize consistency with my existing code over introducing new patterns.

Additional rules:

- Write straightforward, minimal code.
- Avoid overengineering and unnecessary helper functions.
- Avoid excessive comments.
- Use descriptive but simple variable and function names.
- Don't split components into separate files without a practical reason.
- Don't introduce libraries or design patterns without a clear reason.
- Preserve working code instead of rewriting it just to make it look more sophisticated.

**Most importantly: write code that feels like it belongs in my projects, not generic AI-generated code.**

### Development Workflow

Before significant changes:

1. Explain the intended approach.
2. Identify the files that need changing.
3. Mention any dependencies or external services required.
4. Wait for approval when the change involves an unapproved architectural decision.

After implementation:

- Summarize what changed.
- Explain how to test it.
- Report what was actually tested.
- Mention anything unfinished or requiring attention.

Never commit, reset, or force-push without permission.

---

## 4. Database and Security Rules

- Never expose secret environment variables.
- Never trust user IDs supplied by the client.
- Authenticate and authorize server-side operations.
- Use Supabase Row Level Security.
- Validate data received from clients.
- Never modify database schemas without asking first.
- Keep private room data and player submissions protected.
- Do not rely on client-side checks for security.

---

## 5. Product Vision

### Core Gameplay

Each battle consists of exactly one challenge and one winner.

There are no multiple rounds or best-of-three matches.

The intended flow:

1. Two players join a private battle room.
2. Both receive the same randomly selected challenge.
3. A countdown begins.
4. Both players find an object that fits the challenge.
5. Each player presents their object to their camera.
6. Both explicitly submit their visual evidence.
7. The submissions are revealed simultaneously.
8. The AI judge evaluates both submissions.
9. A winner is announced with a short explanation.
10. Both players can choose to rematch.

The game should be easy to understand without lengthy explanations.

### The Battle Experience

The most important moments are:

- Receiving a ridiculous challenge.
- Searching for something that fits.
- Presenting an interpretation.
- Seeing both submissions revealed together.
- Finding out who won.

The finding process should feel like part of the competition, not an unnecessary chore.

Keep challenges accessible, but don't remove the excitement of having to search.

---

## 6. Challenge System

Challenges are central to ScavengerGPT's replayability.

They should be:

- Funny and unusual.
- Easy to understand.
- Intentionally silly.
- Accessible using ordinary household objects.
- Varied enough to avoid repetition.
- Open to creative interpretations.
- Focused on relevance, creativity and originality.

Most challenges should be playable using nearby objects. Some room-level searching is acceptable.

Avoid challenges that require:

- Dangerous actions.
- Entering unfamiliar places.
- Acquiring special items.
- Exposing private information.
- Accessing someone else's belongings without permission.

### Challenge Selection

- Maintain a curated pool of challenges.
- Give every challenge a unique ID.
- Both players must receive exactly the same challenge.
- Every rematch should use a different challenge from previous battles in that room session.
- Do not repeat challenges while unused challenges remain.
- Reset the used challenge pool only after all available challenges have been used.
- Challenge selection must eventually be handled by the authoritative server, not independently by each client.

---

## 7. AI Judging

The AI judge compares both submitted images against the challenge.

### Evaluation Criteria

**Relevance**

How well does the object fit the challenge?

**Creativity**

How interesting is the player's interpretation?

**Originality**

How unusual or unexpected is the submission?

### Make Your Case

Players can optionally provide a short explanation of their interpretation.

- Field name: `Make your case`
- Maximum length: 80 characters.
- Optional, never mandatory.
- Can provide context to the AI judge.
- Must not outweigh the actual visual submission.

### Judging Requirements

The AI judge must:

- Evaluate both players using the same criteria.
- Compare submissions against the actual challenge.
- Avoid inventing details that aren't visible.
- Consider the optional explanation as supporting context only.
- Identify a winner or declare a draw when appropriate.
- Explain the decision briefly.
- Return a structured result the application can display.

The AI should judge what it can actually see. Do not claim to evaluate audio, personality, or performance when those aren't part of the submitted evidence.

AI judging should feel understandable and reasonably consistent, not arbitrary.

---

## 8. Battle Edge Cases

### Submission Timeout

- Every battle has a submission countdown.
- Players must explicitly submit their images before time expires.
- Do not silently capture and submit a camera frame the player never chose to submit.
- If a player fails to submit before the countdown expires, mark their submission as missing.
- If only one player has a valid submission, the other player forfeits.
- If neither player has a valid submission, end the battle without a winner or Rep rewards.
- Never leave an unfinished battle stuck indefinitely.

### Camera Problems

- Handle camera permission denial.
- Handle unavailable cameras.
- Handle failed image capture.
- Handle unusable or missing submissions.
- Display understandable feedback instead of leaving the player waiting.

### Disconnects

During real multiplayer:

- Handle players refreshing or reconnecting.
- Avoid accidentally creating duplicate submissions.
- Keep battle state consistent between both players.
- Ensure unfinished battles can reach a defined outcome.

---

## 9. Simultaneous Reveal

The reveal is one of the most important parts of the experience.

Both submissions should become visible together after the submission phase finishes.

The interface should clearly show:

- Both players.
- Both submitted images.
- The original challenge.
- Each player's optional explanation.
- The AI verdict.
- The winner.

Do not reveal one player's submission early while the other player is still submitting.

---

## 10. Rematch System

Rematching is a core MVP feature.

It is not a later enhancement.

Requirements:

- Display a prominent `Play Again` button on the results screen.
- Both players must agree to rematch.
- Keep the same players and private room.
- Start a new battle with a different challenge.
- Show when the opponent is ready.
- If either player declines, allow them to leave or return to the room.
- Avoid unnecessary waiting between battles.

A rematch should feel like a continuation of the competition, not a complicated new setup process.

There are no best-of-three matches or multiple rounds.

---

## 11. Progression: Rep

Rep stands for reputation.

It is the game's basic progression score.

Rules:

- Winners earn Rep.
- Rep cannot be purchased.
- No paid Rep multipliers.
- No pay-to-win mechanics.
- Keep rewards simple during the MVP.

Rep should support the competitive experience without becoming more important than the battles themselves.

---

## 12. MVP Features

The intended MVP includes:

### Game

- Landing page explaining the game.
- Guest access with temporary nicknames.
- Private rooms with shareable room codes.
- Basic player camera preview.
- Curated challenge pool.
- Countdown timer.
- Private battle interface.
- Explicit image submission.
- Optional `Make your case` field.
- Simultaneous reveal.
- AI judging.
- Winner announcement.
- Short verdict explanation.
- Rematch system.

### Progression

- Basic Rep rewards.
- Basic battle history.
- Simple result cards showing the challenge, submissions and verdict.

### Testing

- Simulated opponent during early development.
- Private, invited testing when multiplayer is implemented.
- Handling of camera failures, timeouts and disconnects.

---

## 13. Development Roadmap

Build the MVP incrementally.

Do not attempt to implement the entire product in one step.

### Stage 1 — Visual Foundation and Battle Interface

- Establish ScavengerGPT's visual identity.
- Build the initial landing page.
- Create the battle screen.
- Use simulated opponent data.
- Display the different states of a battle.
- Establish the basic layout for challenges, cameras, submissions and results.

No database or external services are required.

### Stage 2 — Challenge Pool and Countdown

- Create the curated challenge pool.
- Implement challenge selection.
- Track used challenge IDs locally for the simulated experience.
- Implement the countdown.
- Handle timer expiration.

### Stage 3 — Camera and Submission

- Implement browser camera preview.
- Add explicit image submission.
- Add the optional `Make your case` field.
- Enforce the 80-character limit.
- Keep submitted images in memory initially.

### Stage 4 — Reveal and Battle Outcomes

- Simulate the opponent's submission.
- Reveal both images simultaneously.
- Handle missing submissions.
- Implement forfeits and double misses.
- Display the battle outcome.

### Stage 5 — AI Judging

- Connect a vision-model provider.
- Send both submitted images and the challenge for evaluation.
- Include optional case text as supporting context.
- Return structured judging results.
- Display the winner and explanation.
- Handle API failures and loading states.

The vision-model provider must be selected and approved before implementation.

### Stage 6 — Local Rematch

- Add the `Play Again` flow.
- Require both sides to agree.
- Generate a different challenge.
- Keep the same simulated session.
- Handle declining a rematch.

### Stage 7 — Guest Access and Private Rooms

- Implement temporary guest nicknames.
- Create private rooms.
- Generate shareable room codes.
- Allow players to join existing rooms.
- Establish server-side player identity.
- Introduce Supabase and the approved database schema.

Do not make database changes before approval.

### Stage 8 — Real Private Multiplayer

- Synchronize room and battle state.
- Give both players the same server-selected challenge.
- Synchronize countdown and submission status.
- Upload submitted images to private storage.
- Wait for both submissions or a defined timeout.
- Synchronize simultaneous reveal.
- Implement the real rematch agreement flow.

Use Supabase Realtime where appropriate.

### Stage 9 — Rep and Battle History

- Award Rep for valid wins.
- Store completed battle results.
- Display a basic battle history.
- Protect each guest's history from other guests.

### Stage 10 — Private Playtesting and Refinement

- Test complete battles using two separate browsers.
- Test rematches.
- Test timeouts and camera failures.
- Test refreshes and disconnects.
- Refine the interface, timing and game experience.
- Fix issues before considering additional features.

Only move to the next stage after the current stage has been reviewed and approved.

---

## 14. Visual Identity

ScavengerGPT should have its own distinct visual identity.

### Color

Primary accent:

`#E8A317`

Use a dark interface with:

- Near-black backgrounds.
- Charcoal surfaces.
- Off-white primary text.
- Muted secondary text.
- Amber accents.

Use amber selectively for important actions, active states and competitive highlights.

Avoid excessive gradients, glows and decorative effects.

### Design Direction

The interface should feel:

- Clean.
- Modern.
- Competitive.
- Minimal.
- Playful without looking childish.
- Focused on the battle itself.

Avoid generic esports dashboards and unnecessary visual clutter.

The challenge, player submissions and verdict should receive the most attention.

Do not copy ClipNotes' visual theme. Use ClipNotes as a code-style reference, not a design template.

---

## 15. Explicitly Out of Scope

Do not build these features during the MVP:

- Public stranger-to-stranger matchmaking.
- Global leaderboards.
- Country rankings.
- Clans or clan wars.
- Seasons and leagues.
- Daily missions.
- Cosmetics shop.
- Premium currency.
- AI judge personalities.
- AI voice acting.
- Audience voting.
- Multiple game modes.
- Best-of-three matches.
- Complex profile customization.
- Mandatory voice recording.
- Audio transcription.

Do not introduce additional features simply because they seem interesting.

---

## 16. Product Principles

These principles should guide implementation decisions:

1. The battle must be entertaining before additional features are introduced.
2. Keep matches quick and easy to understand.
3. Make finding an object part of the competition.
4. Make simultaneous reveal a key moment.
5. Keep AI judging understandable and consistent.
6. Make rematching effortless.
7. Prioritize replayability over feature quantity.
8. Avoid unnecessary complexity.
9. Build for a working experience, not an impressive feature list.
10. Test the actual gameplay loop before expanding the product.

**The immediate goal is simple: prove that players enjoy one ScavengerGPT battle enough to want another.**