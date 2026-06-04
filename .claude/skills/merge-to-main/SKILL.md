---
name: Merge to Main
description: Use this skill when the user asks to merge to main. Runs code review, tests, and security checks — then requires explicit user approval before merging.
version: 1.0.0
---

# Skill: Merge to Main

**Trigger:** Use this skill whenever the user asks to merge, push to main, or ship the current branch.

---

## What to do before merging

### Step 1 — Confirm branch state
Run `git status` and `git log main..HEAD --oneline` to understand what is about to be merged.
- Report the branch name, number of commits ahead of main, and any uncommitted changes.
- If there are uncommitted changes, stop and tell the user to commit or stash them first.

### Step 2 — Run the test suite
Run `npm test`. All tests must pass.
- If any test fails, stop. Do not proceed. Report which tests failed and what needs to be fixed.

### Step 3 — Run code review
Invoke the `/code-review` skill at medium effort on the current diff.
- If critical bugs are found, stop and report them. Do not proceed until they are resolved.
- Non-critical findings (style, minor improvements) can be noted but do not block the merge.

### Step 4 — Run security review
Invoke the `/security-review` skill on the current branch.
- If any high-severity issues are found, stop and report them. Do not proceed until resolved.
- Medium/low findings should be reported to the user for awareness.

### Step 5 — Present a merge summary
Show the user a clear summary with all of the following:

```
Branch:        <branch-name>
Commits:       <N commits ahead of main>
Tests:         PASSED / FAILED
Code review:   PASSED (no critical issues) / BLOCKED (<summary>)
Security:      PASSED (no high-severity issues) / BLOCKED (<summary>)

Changes in this branch:
  <bullet list of what changed, one line per commit or logical group>

Ready to merge: YES / NO
```

### Step 6 — Ask for explicit approval
After presenting the summary, ask the user exactly this question:

> "All checks passed. Do you approve merging **\<branch-name\>** into **main**? (yes / no)"

- If the user says **yes**: merge the branch using `gh pr merge` (if a PR exists) or `git merge --no-ff` followed by `git push origin main`.
- If the user says **no** or anything other than a clear yes: do not merge. Acknowledge and stop.
- Do not interpret silence, "ok", "sure", or anything ambiguous as approval. Only an explicit "yes" proceeds.

---

## Hard stops — never merge if any of these are true

- `npm test` reports any failure
- Code review found a critical correctness bug
- Security review found a high-severity vulnerability
- There are uncommitted changes on the branch
- The user has not given explicit yes approval

---

## The rule in one sentence

No code reaches main without passing tests, passing review, passing security checks, and receiving the user's explicit "yes."
