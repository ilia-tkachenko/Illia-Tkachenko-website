# Start prompt for the first Claude Code session on this project

You are picking up an existing project called **FeelmiX**. Two handoff
documents should already be in this repo (or will be pasted to you if not):
`COMPLETE_PROJECT_HANDOFF.md` and `CURRENT_PROJECT_STATUS.md`. Read both in
full before doing anything else.

**The content direction for this site is already decided — you do not need
to ask what it should be.** It is confirmed as follows: this is Illia
Tkachenko's personal positioning website as Creative Director and Founder
of FeelmiX, not a fictional neural-interface product-brand site. Confirmed
nav structure: **HUMAN** (personality, experience, intro to Illia and
FeelmiX) → **PROCESS** (business thinking, strategy, working principles) →
**OUTPUT** (realized ideas/expertise: CGI/3D/VFX/AI, selected work) →
**CONNECT** (contact). The hero headline ("Where ideas become solutions.")
and the ticker phrase ("marketing-minded · creatively driven · built to
deliver") are already live and carry forward unchanged. Full detail and
confirmed positioning principles are in COMPLETE_PROJECT_HANDOFF.md §9b
and §10.

**Despite the direction being decided, this first session is still audit
and planning only. Do not make any code changes, do not install
dependencies, do not restructure anything, do not write new section copy
into the live files yet.**

Please do the following, in order, and report back before stopping:

1. **Inspect the connected GitHub repository** (if one is connected — if
   not, say so clearly and stop; as of this writing no repo exists yet, so
   one needs to be created from the artifact's exact live files before
   this session can proceed. The live files currently exist only inside a
   Claude Artifact, slug `28152f8a-0f17-4612-abfc-298581827827` — see
   COMPLETE_PROJECT_HANDOFF.md §0 and §11 for the export step required
   first).
2. **Read both handoff documents in full.**
3. **Examine the actual project files** — `index.html`, `site.css`,
   `tw.css`, and the asset folder. Do not assume the handoff docs are
   perfectly up to date; verify everything they claim against the real
   files.
4. **Verify whether the documentation matches the current code.**
   Specifically check:
   - Does the hero headline actually read "Where ideas become solutions."?
   - Does the ticker contain "marketing-minded · creatively driven · built
     to deliver"?
   - Is the ticker's markup/CSS structure (`.sig-wrap`, `.sig-br`,
     `.sig-win`, `.sig-track`) present as described?
   - Is the `@media (min-width:768px)` block in `site.css` properly
     closed (this was a real bug fixed before handoff — confirm it's
     still fixed)?
   - Does `hero-video` have a `poster` attribute and no `opacity-0` class?
   - Is the `.nav-pill:has(.nav-in a:hover)` selector present (confirms
     the nav hover-sweep fix)?
   - Confirm the current live nav labels (Signal/Method/Output/Human) and
     section structure (idea/direction/lineup/footer) still match what's
     documented, since these are exactly what needs to change to reach the
     confirmed HUMAN/PROCESS/OUTPUT/CONNECT structure.
5. **Identify anything missing or outdated** in the handoff docs versus
   what you actually find in the repo — call out every discrepancy
   explicitly, don't silently reconcile them.
6. **Explain the existing architecture back in your own words** — nav
   system, hero video-scrub mechanism, scroll-fx engine, section-by-section
   CSS approach — to confirm you actually understand it, not just that
   you've read about it.
7. **Report the current state of desktop and mobile responsiveness**,
   based on your own inspection of the breakpoints and rules in `site.css`
   and `index.html` — not just by repeating what the handoff docs say.
8. **Propose a safe, incremental implementation plan** for reaching the
   confirmed direction, covering specifically:
   - How to rename/retarget the nav (Signal→HUMAN, Method→PROCESS,
     Output→OUTPUT, Human→CONNECT — note the current "Output" label and
     the target "OUTPUT" section are not the same section and should not
     be conflated) and the section ids/anchors underneath them.
   - Whether the existing `#lineup` product-card markup/CSS (Hear/Play/
     Feel) is reused as scaffolding for the new OUTPUT (selected-work)
     section, or replaced — give a recommendation with trade-offs, not a
     unilateral decision.
   - A scoped, incremental plan for the mobile-responsiveness pass
     (per COMPLETE_PROJECT_HANDOFF.md §8), sequenced sensibly relative to
     the content restructure so the work isn't done twice.
   - Where new section copy is still needed (it is not yet drafted) and
     who should draft it.

**Ground rules for this and every future session on this project:**
- Preserve the existing HTML/CSS/JS architecture. Do not migrate to React,
  Astro, or any other framework without explicit user approval.
- Do not introduce new dependencies without asking first.
- Avoid large refactors. Work incrementally, and explain proposed changes
  before making them.
- The hero's cursor-driven video scrub (horizontal mouse/touch position →
  head-turn video seek) is the single most important existing interaction.
  Never introduce a change that competes with or breaks this X-axis
  interaction.
- Keep motion restrained, per the confirmed creative direction: no new
  boot-up effects, no cursor-reactive lighting beyond what's already live,
  no logo-glitch effects.
- Create a git checkpoint/commit before any substantial change.
- Test both desktop and mobile after any change that could affect layout.
- Do not overwrite or remove existing assets without approval.
- Ask before making significant structural or creative changes beyond what
  is already confirmed above — the user prefers controlled, incremental
  development, not autonomous redesigns.

**Again: this first session is inspection and planning only. The direction
is decided, but no code changes happen yet.**
