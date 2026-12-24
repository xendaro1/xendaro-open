# Add one everyday decision

Start with a task someone might ask a friend for help with. What would you check first? Which detail could change your advice?

1. Write a fictional situation and one short first message. Provide a follow-up that changes one fact or questions one assumption.
2. Include an answer a reader can check without an AI. Explain what is unknown. Use an example that cannot identify a real applicant, employer or recruiter.
3. For a new One Change situation, append a case to the relevant pairs array in paths.js or the graduate set in core.js. Answer indices start at zero. Keep the first and revised facts consistent. Update the count and corresponding tests. Include at least one case where the answer stays the same.
4. Keep copy actions explicit. Never put user entries, identifiers or free text into share URLs. Render user text as text and keep it out of raw HTML. Keep the first-run path free of sign-up walls, tracking and external code.
5. Run the checks in README and regenerate the single HTML file. Try the changed task on a narrow screen. Check keyboard focus and the manual copy fallback. For copy changes, verify the exact text leaving the tool.
6. For a new chat exercise, try two assistants when available. Report what you actually tested and any gaps. Do not submit transcripts or screenshots containing personal information.

## Source map

- index.html contains the start page, the chat area and the original illustration.
- style.css controls the desktop and mobile layouts.
- core.js contains calculations, data and checks.
- paths.js contains adult facilitation guides, life situations, role-plays, checks and cost comparisons. Keep all student exercises free of typed responses and external chat handoffs. Keep younger learners on paper only. See [the privacy notes](PRIVACY.md).
- coaching.js contains the memory, graduate, school and pitch flows.
- ACTIVITIES.md links to all 42 examples. Keep the original graduate anchors working.
- app.js contains each interactive tool, routing, explicit clipboard actions and text downloads.
- The seven Markdown guides each offer an activity you can try on a phone.
- build.py combines these sources for offline use. Edit the source files first.
- live_check.py compares the hosted page with this folder. Its own test is at the end of browser.py.
- Run build.py again after every change and every merge. Xendaro_Open.html allows its scripts by their hashes, so one that has changed since the last build does not run.

Use fictional data in issues. For a problem that could expose a private detail, do not post the sensitive example. Describe the affected feature and reproduce it with placeholders.
