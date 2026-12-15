# Xendaro Open

**Life after college, one decision at a time.** Seven tools for a first job, a move or a conversation you want to rehearse. Each works with an ordinary text chat. All examples are fictional.

**[Open all seven tools](https://xendaro-open.dmcvay.chatgpt.site)** · [Try the recruiter call](https://xendaro-open.dmcvay.chatgpt.site/#rehearsal-mode)

On a phone? [Open the graduate guide](Xendaro_Open_Grad_Guide.pdf) for all seven activities, links to both chats and answer checks.

## Start here in 60 seconds

Try this message in [ChatGPT](https://chatgpt.com/), [Claude](https://claude.ai/new) or another text chat.

```text
I’m a new grad comparing two offers. A pays $61,000 plus a one-time $3,000 signing bonus. B pays $65,000 with no bonus. Commuting costs $50 a month at A and $230 at B. Compare year one and year two separately before taxes, counting the full bonus only in year one. Assume no raises. Show the math. What should I ask before accepting either job? Draft only.
```

Then paste this into the same chat.

```text
Now leave the bonus out. Which job comes out ahead? What would you need to know before making a recommendation?
```

<details>
<summary>Check the answer yourself</summary>

With the full bonus, A comes out $1,160 ahead in year one. B comes out $1,840 ahead in year two. Without the bonus, B leads both years by $1,840. Confirm the bonus conditions. The example leaves taxes, benefits, housing and personal preferences open.
</details>

## Pick a tool

Open any guide below and use its two messages as written. No coding or account with Xendaro required.

| What I want to do | Guide |
| --- | --- |
| Compare two first jobs | [Borrow My Method](guides/borrow-my-method.md) |
| Get résumé feedback without giving away my contact details | [Before You Paste](guides/before-you-paste.md) |
| Check what a job posting actually promises | [Show Me Where](guides/show-me-where.md) |
| Continue a project in a different chat | [Pick Up Here](guides/pick-up-here.md) |
| Make my writing sound like me | [Keep the Edit](guides/keep-the-edit.md) |
| Rehearse a recruiter call | [Rehearsal Mode](guides/rehearsal-mode.md) |
| Practice recognizing a change that matters | [One Change](guides/one-change.md) |

## Interactive version

Download [Xendaro_Open.html](Xendaro_Open.html) using the download button on its file page. Open the downloaded file in a browser that runs JavaScript. If your phone only previews the source, the seven guides above work directly on GitHub.

Choose a tool. Try the example before adding any details of your own. **Copy message** copies the reviewed text. **Open ChatGPT** or **Open Claude** opens a chat in a separate tab. Paste it yourself, then return to the tool for the follow-up question and answer check. Your chat service may require a sign-in.

The interactive edition includes a two-year calculator, manual masking, exact-quote search, a selective handoff, an editable writing rule, three recruiter questions and seven two-part challenges. The exercises also work without an assistant.

## Where the information goes

The tools use local JavaScript. No AI calls, account connections, tracking scripts or app database. Clear entries resets the page, including the undo list. Copied text, browser history, extensions, synced clipboards, downloaded files and other services are outside that control. Share a fresh example rather than a screenshot of personal information. Check what is visible before sharing.

Masking can miss names, numbers and clues. Use fictional excerpts. A match in a source does not establish that the whole statement is accurate. Treat job figures as a simplified exercise. Never let an example commit you to anything. When practicing, use a chat without connected tools. The instructions in a prompt cannot enforce account permissions.

## Build and contribute

No dependencies are needed to open index.html. The optional single-file edition and tests use the following commands.

```sh
python3 build.py
node --test tests/core.test.cjs
```

The optional UI suite uses Python Playwright with Chromium. Run `python3 tests/browser.py Xendaro_Open.html` to check the portable build or `python3 tests/browser.py` for the separate files. You can set CHROMIUM to a compatible executable. The test uses a simulated clipboard. It does not send messages to AI providers.

See [CONTRIBUTING.md](CONTRIBUTING.md). Distributed under [Apache 2.0](LICENSE). Independent project with no affiliation with the University of Florida, OpenAI or Anthropic.
