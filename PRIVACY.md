# Xendaro Open privacy and classroom use

Updated December 14, 2026. For privacy questions or to request access, correction or deletion, an adult can contact Xendaro at founder@xendaro.com. Include the approximate time and page. Leave out student names, screenshots and sensitive information. Please do not put private data in public issues. We use correspondence to investigate, respond and address the request, keeping it only as needed for those purposes and applicable obligations.

## Which edition to use

The public site is for adults and eligible teens who are at least 13 and meet the local age of digital consent, whichever is higher. We do not ask for a birthdate. We do not solicit or knowingly collect personal information from children. The eligibility text is an audience notice, not age verification or parental consent.

**For younger learners and mixed-age groups**, a parent or teacher should download and print [eight activity cards](Xendaro_Open_Offline_Cards.pdf) before the session. Use them away from devices. Do not send children to the website, the repository or a chatbot. The printable does not need links, student names, submissions, recording, or an account.

## Where information goes

- The student path uses fictional cases, button selections and preset choices. It has no writing fields, external chat step, file intake or score submissions. It gives sample feedback on selections. It cannot hear or grade a spoken pitch.
- Other paths may use text or numbers you type. The exercise code works in the current tab. It adds no trackers, analytics, app cookies, database, accounts or AI requests. The privacy notice is available from each page. Choose Clear my entries to reset drafts and choices, including hidden ones.
- The app does not control keyboard services, browser history, extensions, synced clipboards or the files you save. If you choose to open another service, that visit and anything you paste there are subject to that service’s terms and policies. Use fictional examples.
- Opening a hosted page sends technical information such as IP and browser information to hosting infrastructure. [ChatGPT Sites](https://openai.com/policies/chatgpt-sites-terms/), its providers and [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) have their own practices. OpenAI describes possible functionality and analytics cookies in its [cookie policy](https://openai.com/policies/cookie-policy/) and discusses data handling in its [privacy policy](https://openai.com/policies/privacy-policy/). We cannot independently confirm every server log, cookie, purpose or retention period. Running locally differs from visiting the hosted site.

## Release checks for maintainers

Test both builds and inspect all seven student routes, including direct links. Then run `python3 live_check.py` with the address of the hosted page. It opens the page once in a fresh browser and lists the cookies, the keys kept in the browser, the other hosts it calls, the frames, and every script or style sheet that is not the one in this folder. It sees one short visit. Keep the dated list with the release, and change this notice when it shows something the notice leaves out. Check that no new fields, network requests, recordings, automatic external handoffs or public posts have appeared. Recheck the host, privacy notice and service terms before changing audiences or adding logging or integrations. Keep paper activities separate from the hosted app. Review any credible child-data report promptly, suspend affected collection, assess the providers involved and arrange appropriate access or deletion.

A client-side test cannot establish compliance. The [COPPA definitions](https://www.law.cornell.edu/cfr/text/16/312.2) include passive tracking and certain persistent identifiers. Evaluate [notice](https://www.law.cornell.edu/cfr/text/16/312.4) and [verifiable parental consent](https://www.law.cornell.edu/cfr/text/16/312.5) before any covered collection. The internal-operations exception is narrow and carries notice obligations. The [host’s audience limits](https://help.openai.com/en/articles/20001337-understanding-responsibilities-for-your-chatgpt-sites) apply separately.
