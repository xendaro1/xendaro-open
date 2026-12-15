# Xendaro Open

**[Open the free activities](https://xendaro-open.dmcvay.chatgpt.site/)** · [Browse all 42 examples](ACTIVITIES.md) · [Get the offline edition](Xendaro_Open.html)

Learn to ask a better question, spot a guess and decide what to share. Pick any situation that feels useful. The site is for adults and eligible teens who are at least 13 and meet the local digital-consent age. No Xendaro account required.

| Start anywhere | Try this first | What to watch for |
| --- | --- | --- |
| [Parents & educators](https://xendaro-open.dmcvay.chatgpt.site/#together) | [Lead an evidence discussion](https://xendaro-open.dmcvay.chatgpt.site/#together/show-me-where) | Did the posters really cause attendance to rise? |
| [Students & first ventures](https://xendaro-open.dmcvay.chatgpt.site/#teens) | [Practice a 30-second business pitch](https://xendaro-open.dmcvay.chatgpt.site/#teens/rehearsal-mode) | Did a classmate pick a design or actually pay? |
| [College & graduation](https://xendaro-open.dmcvay.chatgpt.site/#college) | [Compare two offers](https://xendaro-open.dmcvay.chatgpt.site/#borrow-my-method) | Does the winner change in year two? |
| [Work & career changes](https://xendaro-open.dmcvay.chatgpt.site/#career) | [Talk through a Friday deadline](https://xendaro-open.dmcvay.chatgpt.site/#career/rehearsal-mode) | What can you actually promise? |
| [Home & caregiving](https://xendaro-open.dmcvay.chatgpt.site/#family) | [Coordinate a ride](https://xendaro-open.dmcvay.chatgpt.site/#family/pick-up-here) | Who agreed to the return trip? |
| [Retirement & hobbies](https://xendaro-open.dmcvay.chatgpt.site/#retirement) | [Write a family memory](https://xendaro-open.dmcvay.chatgpt.site/#retirement/keep-the-edit) | Did an assistant quietly fill in a missing year? |

Every path explores the same seven skills. Try an example and check your answer on the page. Where you see a chat message, you can review it and paste it into a text assistant. Nothing goes to a model automatically. **Larger text** changes the reading size. **Copy example link**, where available, copies the link to a clean example, leaving your entries out.

**Parents and teachers** can [print eight offline activities](Xendaro_Open_Offline_Cards.pdf) for younger learners. Use the cards off-screen. Eligible teens can practice three fictional businesses on the site, with no chat, microphone, typed responses or submission. [Privacy and classroom use](PRIVACY.md)

**Three direct starts**

- [Write a memory](https://xendaro-open.dmcvay.chatgpt.site/#retirement/keep-the-edit) and save the exact words as a text file.
- [Compare two job offers](https://xendaro-open.dmcvay.chatgpt.site/#borrow-my-method), choose a question and practice a recruiter conversation.
- [Defend a business pitch](https://xendaro-open.dmcvay.chatgpt.site/#teens/rehearsal-mode) from a first customer to a break-even challenge. This is independent practice and has no competition affiliation.

## Try a graduate example in 60 seconds

[Open the graduate guide](Xendaro_Open_Grad_Guide.pdf) for seven activities, links to both chats and answer checks.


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

## Seven graduate guides

Open any guide below and use its two messages as written. No coding or account with Xendaro required.

| What I want to do | Guide |
| --- | --- |
| Compare two first jobs | [Borrow My Method](borrow-my-method.md) |
| Get résumé feedback without giving away my contact details | [Before You Paste](before-you-paste.md) |
| Check what a job posting actually promises | [Show Me Where](show-me-where.md) |
| Continue a project in a different chat | [Pick Up Here](pick-up-here.md) |
| Make my writing sound like me | [Keep the Edit](keep-the-edit.md) |
| Rehearse a recruiter call | [Rehearsal Mode](rehearsal-mode.md) |
| Practice recognizing a change that matters | [One Change](one-change.md) |

## Interactive version

Download [Xendaro_Open.html](Xendaro_Open.html) using the download button on its file page. Open the downloaded file in a browser that runs JavaScript. If your phone only previews the source, use the public link at the top. The seven graduate guides above also work directly on GitHub.

Choose a tool. Try the example before adding any details of your own. **Copy message** copies the reviewed text. **Open ChatGPT** or **Open Claude** opens a chat in a separate tab. Paste it yourself, then return to the tool for the follow-up question and answer check. Your chat service may require a sign-in.

Try a comparison, a privacy check, a passage review, a handoff, a writing rule, a rehearsal or a two-part challenge. The family story exercise can also save a plain-text keepsake. All examples are fictional.

## Where the information goes

The tools use local JavaScript. Our exercise code makes no AI calls and adds no tracking script, account connection or app database. Hosting providers may still process visitor data. See [privacy and classroom use](PRIVACY.md). Clear entries resets the page, including the undo list. Copied text, browser history, extensions, synced clipboards, downloaded files and other services are outside that control. Share a fresh example rather than a screenshot of personal information. Check what is visible before sharing.

Masking can miss names, numbers and clues. Use fictional excerpts. A match in a source does not establish that the whole statement is accurate. Treat job figures as a simplified exercise. Never let an example commit you to anything. When practicing, use a chat without connected tools. The instructions in a prompt cannot enforce account permissions.

## Build and contribute

No dependencies are needed to open index.html. The optional single-file edition and tests use the following commands.

```sh
python3 build.py
node --test core.test.cjs
```

The optional UI suite uses Python Playwright with Chromium. Run `python3 browser.py Xendaro_Open.html` to check the portable build or `python3 browser.py` for the separate files. You can set CHROMIUM to a compatible executable. The test uses a simulated clipboard. It does not send messages to AI providers.

See [CONTRIBUTING.md](CONTRIBUTING.md). Distributed under [Apache 2.0](LICENSE). Independent project with no affiliation with the University of Florida, OpenAI or Anthropic.
