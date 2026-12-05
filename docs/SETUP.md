# MixMind — 10-minute setup to fully automated Codex build

## 0. Lead (you) — 3 min
```bash
unzip mixmind.zip && cd mixmind
bash setup.sh YOUR_GITHUB_USERNAME teammate1 teammate2 teammate3
```
The script runs `git init` and pushes `main`, creates the 4 branches, and invites the 3 teammates. It needs `gh` logged in (`gh auth login`).
No `gh`? Create an empty repo `mixmind` on github.com, then run:
`git init && git add . && git commit -m init && git branch -M main && git remote add origin https://github.com/YOU/mixmind.git && git push -u origin main`
Then on GitHub go to Settings → Collaborators → add the 3 teammates. Each teammate accepts the email invite.

## 1. Everyone — connect Codex (2 min)
1. Go to chatgpt.com/codex and connect GitHub. Give access to the `mixmind` repo.
2. Create an environment for the repo:
   - Setup script: `npm ci`
   - Env vars: `DEMO_MODE=1` (there's no API key in the sandbox, and it doesn't need one)
   - Agent internet: off is fine

## 2. Launch the 4 tasks in parallel (1 min)
One person can launch all 4 from their own Codex. That's the fastest way: 4 parallel tasks.
Base branch: `main`. Paste each prompt as its own task:

- **P1:** `Read AGENTS.md, then complete every task in docs/tasks/P1-engine.md. Work autonomously, don't ask questions. Run npm run typecheck, lint, test, build until all pass. Open a PR titled "[P1] engine hardening + impact + sources".`
- **P2:** same prompt with `docs/tasks/P2-vision.md` and title `[P2] vision extraction + mix input`
- **P3:** same prompt with `docs/tasks/P3-agent.md` and title `[P3] optimizer agent + voice`
- **P4:** same prompt with `docs/tasks/P4-ui.md` and title `[P4] dashboard UI + memo + pitch`

When a task finishes, click **Create PR**. Codex cloud picks its own branch names, which is fine.
Using the Codex CLI locally instead? Run: `git checkout feat/p2-vision && codex exec --full-auto "<prompt>" && git push`

## 3. Merge order (lead) — merge as each PR lands
P1 → P2 → P3 → P4. File ownership keeps conflicts near zero.
If one does conflict, open a Codex task: `Rebase/merge main into this PR branch and fix conflicts, keep all tests passing.`

## 4. Run it for real (lead's laptop)
```bash
git pull && npm i
cp .env.example .env.local   # add OPENAI_API_KEY and OPENAI_MODEL (check the exact ID in your OpenAI dashboard)
npm run dev                   # http://localhost:3000
```
Backup video: open http://localhost:3000/?demo=1 and screen-record it.
If wifi or the API dies: set `DEMO_MODE=1` and restart.

## Humans while Codex builds
- **P1 (lead):** watch the PRs, merge them, run the app locally, test with the real API key.
- **P2:** go to the Concrete Canoe members, photograph their mix sheet, and ask for a quote ("we'd use this").
- **P3:** write the 4 slides from docs/PITCH.md once P4's PR lands. Until then, draft them from the research report.
- **P4:** at 3:30, record the backup video. Rehearse the pitch 3 times with a timer.
