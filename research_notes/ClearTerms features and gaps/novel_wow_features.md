# Novel "Wow-Factor" Feature Opportunities for ClearTerms (as of Nov 2026)

Scope note: novelty was checked with targeted web searches (about 14 search/fetch calls). "Not found" means these searches turned up no consumer product. It does not prove that none exists. Higher-stakes candidates should get a second check (app stores, Product Hunt, patents) before anyone claims "first ever" in marketing. I did not search patents (see Gaps).

---

## Q1. Which wow-factor features are still white space (not built, or only in research prototypes)?

### Takeaway
The clearest white space is turning a contract into personal, actionable numbers and comparisons:
- true lifetime cost and what-if simulation
- "is this normal?" benchmarking
- checking a salesperson's promises against the paper
- checking a checkout page against the contract
- clause-cited call coaching

Each exists only as an academic prototype (Living Contracts, TermSight, AutoBot/UIGuard) or not at all in consumer apps. ToS change monitoring and AI cancellation agents already exist (PolicyWatcher, PageCrawl, Pine AI), so they are not novel by themselves. ClearTerms' differentiator there would be its verbatim-verified quotes.

### Cited Findings

**Research prototypes that show a consumer product does not exist yet**
- **Living Contracts (Huang, Kar et al., Jan 2026, arXiv).** A research UI concept for residential leases with three web-based design probes:
  - *LeaseCompare*: compares apartments by key clauses, with weighted "flexibility" and "protection" scores.
  - *LeaseRead*: in-context legal references, "hypothetical comic scenarios", and "explorable scenarios" (what-if simulations including a fees calculator, a timeline, and consequences of pets or defaults).
  - *LeaseTrack*: an obligation tracker on an interactive timeline linked to email and calendar, plus an "incident tracker" that flags possible rights violations and suggests how to communicate them.

  It is framed as a fictional "Living Contract Corporation", so it is a design probe, not a product. — [Moonlight review of Living Contracts](https://www.themoonlight.io/review/living-contracts-beyond-document-centric-interaction-with-legal-agreements)
- **TermSight (Huang, August, Sundaram; CHI '26, Barcelona, April 2026).** A ToS reader with:
  - a "Power Meter" bar per policy showing how much of the content favors the provider (red), is neutral (yellow), or favors the user (green)
  - plain-language summary snippets of 12 words or fewer, each tied to a span of the original text
  - "Phrase Scope" tooltips with definitions, a hypothetical scenario personalized to the user's persona, and RAG Q&A

  Study results (N=20, within-subjects): 19 of 20 preferred it, and it improved all seven experience measures with a large effect. It had no detectable effect on comprehension. — [arXiv 2506.12332v2](https://arxiv.org/html/2506.12332v2)
- **Dark-pattern detection from screenshots (research only):**
  - AutoBot finds and classifies deceptive patterns from a website screenshot alone. A related browser extension runs a distilled small model on the user's computer. — [arXiv 2411.07441](https://arxiv.org/html/2411.07441v4); [UW–Madison news](https://engineering.wisc.edu/news/new-tool-illuminates-dark-website-patterns-designed-to-scam-you-and-steal-your-data/)
  - UIGuard works from screenshots only. A 58-person study found it significantly increased users' knowledge of dark patterns. — [arXiv 2308.05898](https://arxiv.org/html/2308.05898v2)
  - AidUI reports an overall F1 of 0.65 across 10 patterns, and above 0.82 for a subset. — [arXiv 2303.06782](https://arxiv.org/abs/2303.06782v1)
  - A Berkeley MIDS 2026 student capstone built a Chrome extension covering 8 dark-pattern classes. — [Berkeley iSchool](https://www.ischool.berkeley.edu/projects/2026/deceptive-pattern-detector)
  - None of these compares the checkout UI with the contract text.
- **Checking stated terms against actual behavior (research only, privacy domain):**
  - PolicyGapper (2026) checks Google Play Data Safety declarations against privacy policies, citing prior work that about 80% of popular apps have incomplete or misleading declarations. — [arXiv 2604.16128](https://arxiv.org/html/2604.16128)
  - PrivacyAssist flags gaps between an app's declared and runtime behavior and explains them to users. It handled about 90% of 100 checked apps accurately. — [arXiv 2604.23248](https://arxiv.org/pdf/2604.23248)
  - NDSS 2025, "What's Done Is Not What's Claimed". — [NDSS](https://ndss-symposium.org/wp-content/uploads/2025-2290-paper.pdf)
  - The search found no work comparing **marketing or sales claims** with contract terms.
- **Unfair-clause detection is mature research.** CLAUDETTE-ToS has 9,414 labeled English clauses. A 2025 study found full fine-tuning gives the best precision-recall balance, and LoRA gives competitive recall at up to 3x lower memory. — [arXiv 2510.22531](https://arxiv.org/html/2510.22531v1); [CLAUDETTE original](https://arxiv.org/pdf/1805.01217). A Bologna thesis reports that zero-shot LLMs still do not beat supervised models. — [Panarelli thesis](https://amslaurea.unibo.it/34836/1/panarelli_marco_thesis.pdf)
- **Contract comprehension UI evidence:**
  - Color highlighting improved recognition and retrieval of target clauses in three experiments (Journal of Legal Studies, 2026). — [Romano, Rose, Sotis](https://chicagounbound.uchicago.edu/jls/vol55/iss2/7)
  - The Behavioural Insights Team found a scrollable-box presentation raised comprehension by 26%, but comprehension stayed low even with the best technique. — [BIT](https://www.bi.team/?p=8802)
- **Paper-contract AR is research only.** Dually Noted (CHI 2022) is smartphone-AR document annotation. — [Dually Noted PDF](https://jeffhuang.com/papers/DuallyNoted_CHI22.pdf). Consumer apps such as Redline let you point the camera at a contract, but they appear to analyze after capture, not as a live overlay. — [Redline App Store](https://apps.apple.com/app/id6762101663)

**Features that already exist commercially (so not novel by themselves)**
- **ToS change monitoring with AI summaries:**
  - PolicyWatcher (Product Hunt) advertises plain-English AI breakdowns of changes. — [Product Hunt](https://www.producthunt.com/posts/policywatcher/)
  - PageCrawl offers AI summaries of changes. — [PageCrawl guide](https://pagecrawl.io/blog/monitoring-privacy-policy-terms-of-service-changes.md)
  - TOSTracker (Mac app) claims to track 100,000+ documents. — [App Store](https://apps.apple.com/app/tostracker/id6760513912)
  - Ever Sentinel offered this in 2017. — [BetaNews](https://betanews.com/2017/03/10/ever-sentinel-privacy-policy-protection/)
- **AI agent that calls companies to cancel or negotiate:** Pine AI handles disputes, cancellations, and refunds by phone and email. It charges a success tip of 10–30% of savings, and its own press release claims an average of $400 saved. — [App Store](https://apps.apple.com/us/app/pine-ai-your-ai-call-agent/id6746403769); [BusinessWire](https://www.businesswire.com/news/home/20260114758958/en)
- **AI "robot lawyer" letters:** DoNotPay paid $193,000 under an FTC order finalized in January 2025 for deceptive claims about its AI legal abilities. It had not tested its output against human lawyers. — [FTC](https://www.ftc.gov/node/86371); [Engadget](https://www.engadget.com/ai/donotpay-robot-lawyer-fined-193k-by-the-ftc-for-not-being-a-lawyer-223227153.html?src=rss). This is the main legal and marketing hazard for any letter or "act for me" feature.
- **Loan-contract true-cost estimators:** CostPilot AI, a small web tool, claims to estimate the real total cost of a pasted loan, credit card, or BNPL agreement. Its accuracy is unverified and its demo figures are illustrative. Most other "true cost" apps need the user to type in the numbers. — [CostPilot AI](https://costpilotai.netlify.app/); [Leasematic](https://apps.apple.com/us/app/id593255005)
- **Community ratings (ToS;DR):**
  - It is reviewed manually, which a paper calls a "high labor cost". — [NSF PAR paper](https://par.nsf.gov/servlets/purl/10581517)
  - Its browser widget has about 100,000 downloads, a small share of internet users. — [strategy+business](https://strategy-business.com/blog/Artificial-Intelligence-Ratings-and-the-Small-Print)
  - A fragmentary snippet says showing ToS;DR cases as a privacy nutrition label significantly improved finding and understanding information. I could not verify this. — [NSF PAR](https://par.nsf.gov/servlets/purl/10599512)
- **Crowdsourced clause benchmarking:** the search found no service of this kind. Regulators publish norms instead. Examples:
  - NZ Commerce Commission's 2017 gym-contract review. — [ComCom](https://comcom.govt.nz/news-and-media/media-releases/2017/gyms-to-shape-up-after-commission-review-into-unfair-contract-terms)
  - California's health-studio cancellation fee caps of $100, or $50 after half the term, as reported by a legal guide (secondary). — [FindLaw](https://www.findlaw.com/?p=35917)
  - Australian ACCC guidance that exit fees must reflect genuine cost. — [Sprintlaw AU](https://sprintlaw.com.au/articles/accc-gym-membership-cancellation-rules-and-compliance/)
- **Call coaching:** no consumer app was found that coaches a live customer-service call. Existing tools are sales-team coaching (Aircall, Dialpad) or general roleplay apps. Pine's blog says some reps recognize and refuse AI voices. — [Pine blog](https://www.19pine.ai/blog/companies-refuse-talk-ai-negotiate-bills-in-person-script); [Dialpad](https://www.dialpad.com/blog/call-scripting-software/)
- **Promise-vs-contract checking:** no consumer app was found. A Utah consumer-protection director said "the chat bot did it" is not an acceptable excuse for a company to break a promise, which suggests that capturing promises has value. — [KSL](https://www.ksl.com/article/ksl-investigates/get-gephardt/what-is-a-companys-obligation-to-customers-when-its-ai-chatbot-makes-a-promise-that-cant-be-kept/684992/)
- **In-browser private LLMs are technically viable:**
  - WebLLM runs LLMs in the browser on WebGPU with an OpenAI-style API. — [arXiv 2412.15803](https://arxiv.org/html/2412.15803v1)
  - Caveats: first model download is 1–4 GB, and WebLLM is not recommended on mobile because of memory limits. — [SitePoint](https://www.sitepoint.com/local-first-ai-webgpu-chrome-guide/); [dev.to](https://dev.to/pockit_tools/running-llms-in-the-browser-webgpu-transformersjs-and-chromes-built-in-ai-explained-5g18)
  - No consumer contract app advertising fully in-browser LLM review turned up.

### Inferences: the 22 candidate features

Each entry lists: what it does for the user, the novelty evidence, feasibility with free tools, risks, and the demo moment. "Verified quotes" means ClearTerms' existing verbatim quote and page-number check.

**C1. True Cost Meter (lifetime cost plus worst case)**
- **What it does:** Pulls every money term (price, fees, renewal step-ups, interest, early termination fee, late fees) and computes three numbers: total if all goes well, total if you cancel early, and worst-case total. Each number links back to a verified quote.
- **Novelty:** Only research (Living Contracts' fees calculator, leases only) and one unverified niche loan tool (CostPilot). No general consumer reviewer does this across contract types.
- **Feasibility:** High. The LLM extracts structured numbers into JSON. The arithmetic runs in plain JS, not the LLM. Each number is verified against its quote.
- **Risks:** Mis-extracted numbers. Show the formula and let users edit inputs. Label it "estimate".
- **Demo moment:** Upload a gym contract and a big number appears: "$39/mo is really $1,214 over 2 years. Worst case: $1,513."

**C2. What-If Simulator**
- **What it does:** Sliders or chips like "I move in month 5", "I lose my job", "I pay 10 days late", "I get a pet". Each shows the consequence, cost, and clause.
- **Novelty:** Research only (Living Contracts "explorable scenarios"; TermSight persona scenarios).
- **Feasibility:** High. LLM plus clause retrieval, with arithmetic reused from C1.
- **Risks:** Over-confident legal outcomes. Frame as "what the contract says", not "what a court would do".
- **Demo moment:** Tap "I move away" and see: "You owe $250 + 60 days' notice (p.3, §7)."

**C3. Promise vs. Paper**
- **What it does:** Paste or screenshot the ad, the sales email, the chat transcript, or type what the rep said. ClearTerms lists each promise as matched, contradicted, or "not in the contract", with the clause.
- **Novelty:** None found. Adjacent research covers only privacy policy vs. app behavior (PolicyGapper, PrivacyAssist).
- **Feasibility:** High. Same LLM, with the existing on-device OCR for screenshots.
- **Risks:** Low UPL risk, since it is factual comparison. Watch for accuracy on paraphrased promises.
- **Demo moment:** "Rep said 'cancel anytime'." The app shows a red line: "Contract: 12-month minimum, $150 fee (p.2)."

**C4. Checkout-vs-Contract / dark-pattern check**
- **What it does:** Upload a screenshot of the sign-up page. The app flags dark patterns (pre-checked boxes, fake timers, hidden renewal) and any mismatch between the displayed price or terms and the contract.
- **Novelty:** Dark-pattern detection is research only (AutoBot, UIGuard, AidUI, Berkeley capstone). The cross-check against the contract was not found anywhere.
- **Feasibility:** Medium. A free or open vision model or Tesseract OCR plus the LLM. Accuracy is modest (AidUI F1 0.65).
- **Risks:** False accusations. Use hedged "possible" wording.
- **Demo moment:** Screenshot shows "$9.99/mo". The contract shows $19.99 after 3 months, with both highlighted side by side.

**C5. "Is this normal?" benchmark**
- **What it does:** "This cancellation fee is higher than 80% of gym contracts reviewed." It starts from public norms (regulator reviews, statutory caps) and grows with opt-in, anonymized clause numbers (fee $, notice days, term length). The document text is never stored.
- **Novelty:** No crowdsourced consumer benchmark was found. LeaseCompare is research only.
- **Feasibility:** Medium. Postgres plus k-anonymity thresholds (for example, show only when 20 or more samples exist). It faces a cold-start problem.
- **Risks:** Privacy (store numbers only, opt-in). Biased samples. Never claim "illegal".
- **Demo moment:** A red bar on a percentile strip: "Your $300 ETF: higher than 4 out of 5 we've seen."

**C6. Legal-limit flag ("this may exceed your state's cap")**
- **What it does:** For a short list of well-documented statutes (gym caps, cooling-off periods, auto-renewal notice laws), it says "This fee may exceed the limit in [state]", with the source.
- **Novelty:** Not specifically searched. B2B playbooks do this for companies. No consumer version was seen. Confirm before claiming novelty.
- **Feasibility:** Medium. Needs a hand-curated rules table, which the consumer-law researcher's notes could feed.
- **Risks:** Highest UPL and accuracy risk. Needs "information, not advice" wording, source links, and a last-checked date.
- **Demo moment:** "California caps this at $100. Yours says $250."

**C7. Personal ToS Watch ("does this change affect *my* contract?")**
- **What it does:** Watches the company URL for the terms you saved. When they change, it shows a plain-language diff plus "what this changes for you", tied to your deadlines and costs, with verified quotes on both versions.
- **Novelty:** Low for monitoring itself (PolicyWatcher, PageCrawl, TOSTracker). Novel only through the personalization and verification.
- **Feasibility:** High. A scheduled free job (GitHub Actions cron or Supabase cron) and a text diff.
- **Risks:** Sites that block scraping. Legal-notice confusion.
- **Demo moment:** A push notification: "Netflix changed 2 things that affect you: price clause, arbitration."

**C8. Clause-cited action letters**
- **What it does:** Cancellation, dispute, or "please confirm in writing" letters where every claim cites the exact verified clause and page. Unverifiable claims are dropped.
- **Novelty:** Medium. Letter generators exist (the DoNotPay lineage). Verified clause-pinned citations were not seen.
- **Feasibility:** High. Template plus LLM.
- **Risks:** UPL and FTC (DoNotPay precedent). Never claim lawyer-equivalence. The user reviews and sends it.
- **Demo moment:** One tap produces a letter: "Per §7.2 (page 3), I am giving 30 days' notice…"

**C9. Call Coach card**
- **What it does:** Before you call the company, you get a one-screen script: your ask, the clause to read aloud, "if they say X, say Y" branches, and a box to log the rep's name and promise (feeds C3 and the planned company-replies store).
- **Novelty:** None found for consumers. Pine places the call for you. Sales coaching is B2B.
- **Feasibility:** High. Text only. Optional browser text-to-speech roleplay with the free Web Speech API.
- **Risks:** Low.
- **Demo moment:** Phone shows big text: "Say: 'Section 9 says I can cancel with 30 days' notice.'"

**C10. Live paper-contract AR highlighter**
- **What it does:** Point your camera at a printed contract and see red, yellow, and green overlays on the risky lines in real time.
- **Novelty:** Research only (Dually Noted CHI22). Apps work capture-then-analyze, with no live overlay.
- **Feasibility:** Low to medium. Needs on-device OCR (Tesseract.js is slow) plus alignment to the cached analysis. A "snap then overlay on the photo" version is much easier.
- **Risks:** Low.
- **Demo moment:** Hover the phone over the lease and the auto-renewal paragraph glows red.

**C11. Proof Card (verifiable, shareable report)**
- **What it does:** A shareable image or link of the top 3 risks. Each quote carries its page number and a document fingerprint (SHA-256), so anyone holding the same document can confirm the quotes are real.
- **Novelty:** Not specifically searched (see Gaps).
- **Feasibility:** High. Web Crypto plus canvas or OG image.
- **Risks:** Sharing private data, so redact by default.
- **Demo moment:** Send a WhatsApp card: "3 things to know before you sign", with a "verified against the document" badge.

**C12. Second-Pair-of-Eyes (caregiver / family review)**
- **What it does:** Send a link so an adult child can review a parent's contract, or the parent's view in their language. Reading levels from "explain like I'm 12" to "detailed". Comments go back and forth.
- **Novelty:** Not specifically searched (see Gaps).
- **Feasibility:** High. Supabase plus existing Google sign-in.
- **Risks:** Consent and privacy. Elder-financial-abuse vectors, so the owner must control access.
- **Demo moment:** The parent's Telugu explanation and the child's English view sit side by side, with the child's comment pinned to a clause.

**C13. Fully private mode (in-browser LLM)**
- **What it does:** An "airplane-mode review". A small model runs in the browser, so the document never leaves the device.
- **Novelty:** Not seen in consumer contract apps. The technology (WebLLM) is public.
- **Feasibility:** Medium on desktop. Poor on phones (1–4 GB download, memory limits).
- **Risks:** Lower accuracy than a server model. Be honest about that in the UI.
- **Demo moment:** Turn on Wi-Fi off and it still works.

**C14. Contradiction finder**
- **What it does:** Flags clause-vs-clause conflicts inside the contract (for example, "cancel anytime" on p.1 vs. a "12-month minimum" on p.6) and contract-vs-FAQ or help-page conflicts.
- **Novelty:** Research exists only for privacy policy vs. code or behavior. Consumer contracts were not found.
- **Feasibility:** High. Run the LLM over clause pairs and verify both quotes.
- **Risks:** False positives.
- **Demo moment:** Two highlighted quotes side by side: "These two say different things."

**C15. Power Meter at a glance**
- **What it does:** One bar showing how much of the document favors the company, is neutral, or favors you, broken down by section.
- **Novelty:** Research only (TermSight CHI '26).
- **Feasibility:** High. ClearTerms already has risk levels.
- **Risks:** Oversimplification.
- **Demo moment:** "78% of this contract protects the company."

**C16. Scenario comics / visual story**
- **What it does:** A 3–4-panel illustrated story of the worst clause playing out, in the user's language.
- **Novelty:** Research only (Living Contracts comic scenarios).
- **Feasibility:** Low to medium. Free image generation is limited. SVG templates with captions are a feasible alternative.
- **Risks:** Trivializing.
- **Demo moment:** A comic: "Month 13: surprise $59 renewal."

**C17. Auto-built company "nutrition label"**
- **What it does:** Aggregates many users' verified analyses of the same company's public terms into a public, versioned label.
- **Novelty:** ToS;DR is manual and labor-heavy, with about 100k extension users. An automated, quote-verified, version-aware label was not found.
- **Feasibility:** Medium. Use public ToS only. Never use users' private contracts.
- **Risks:** Defamation and accuracy. Must be quote-backed.
- **Demo moment:** A public page "Planet Fitness terms, Nov 2026" with A–F grades per category.

**C18. Rights You Didn't Know You Had (leverage finder)**
- **What it does:** A green-flag list of clauses that help *you*: grace periods, refund windows, required notices, cooling-off periods. Each comes with a "use it" button that feeds C8 or C9.
- **Novelty:** TermSight colors user-favoring text green. No consumer "leverage" view was found.
- **Feasibility:** High.
- **Risks:** Low.
- **Demo moment:** "Good news: you can cancel free until Dec 4 (p.2)."

**C19. Cooling-off / sign-by countdown**
- **What it does:** Detects free-cancel windows and shows a live countdown plus a calendar file (.ics).
- **Novelty:** An extension of the planned reminders. The research equivalent is LeaseTrack.
- **Feasibility:** High (.ics files are free).
- **Risks:** Date-calculation errors.
- **Demo moment:** A big timer: "2 days 4 hrs left to cancel with no fee."

**C20. Obligation & incident tracker**
- **What it does:** After signing: "My landlord entered without notice. Is that allowed?" The app answers from the contract, logs the incident, and offers a letter.
- **Novelty:** Research only (LeaseTrack incident tracker).
- **Feasibility:** High.
- **Risks:** UPL. Keep answers to "what your contract says".
- **Demo moment:** Type the incident and get the matching clause plus a "log it" button.

**C21. Talk-to-your-contract voice mode in your language**
- **What it does:** Voice Q&A and read-aloud in, for example, Hindi or Haitian Creole, with the highlight synced to speech.
- **Novelty:** Low. TTS is common. The combination of multilingual voice and verified quotes is rarer, but this was not exhaustively searched.
- **Feasibility:** Medium. The browser Web Speech API has uneven language coverage.
- **Risks:** Low.
- **Demo moment:** Grandma asks aloud in Urdu, "Can I stop this?" and hears the answer.

**C22. "Ask before you sign" question pack plus reply check**
- **What it does:** Bundles all the "questions to ask the company" into one message. When the company replies, the reply is checked against the contract ("their reply says X, the contract says Y").
- **Novelty:** Builds on the planned replies store. Same white space as C3.
- **Feasibility:** High.
- **Risks:** Low.
- **Demo moment:** The rep's email is pasted, and one claim is marked "not backed by your contract."

### Gaps
- **Patents not searched.** Google Patents checks are needed for C3, C4, C5, and C11 before any IP or "first" claim.
- **Not individually searched:** C6, C11, C12, C21. Their novelty is my judgment from adjacent results.
- **No evidence that consumers would pay for, or change behavior because of, any of these features.** TermSight showed no comprehension gain, only preference. The BIT study found comprehension stays low even with the best presentation.
- **No accuracy data** for LLM extraction of numeric fee terms from consumer contracts (relevant to C1 and C5).
- The **NSF nutrition-label finding** is a fragment I could not verify.
- **The Living Contracts venue** was not confirmed (only "Jan 2026, arXiv" via a secondary review site).

---

## Q2. What criteria define a genuine wow factor?

### Takeaway
A wow feature is a Kano "delighter" whose value the user sees within seconds (an aha moment), on a job they already feel pain about, that only AI makes practical, and that ClearTerms can prove is true. Verifiability is ClearTerms' own differentiator. Delighters decay into expectations, so defensibility (data or method) matters.

### Cited Findings
- **Kano delighters:** customers forgive their absence, but their presence creates outsized satisfaction. — [Product School](https://productschool.com/blog/product-fundamentals/kano-model)
- **Delighters decay:** fingerprint sensors were a delighter in 2013, a performance feature by 2016, and a must-have by 2020. — [Kano model summary](https://assaph.substack.com/p/the-kano-model-in-theory-and-practice); [uxdesign.cc](https://uxdesign.cc/build-a-great-product-roadmap-with-the-kano-model-5feb605c3878)
- **Kano is a snapshot,** not a forecast. — [IBM Design on Medium](https://medium.com/design-ibm/kano-model-ways-to-use-it-and-not-use-it-1d205a9cf808)
- **An easy delighter helps early adopters fall in love,** which is the "Minimum Loveable Product" framing. — [LogRocket](https://blog.logrocket.com/product-management/understanding-kano-model); [startups.com](https://www.startups.com/lexicon/kano-model)
- **"Aha" vs. activation:** the aha moment is when the user discovers value; activation is when the company sees value in that user. — [Intercom](https://www.intercom.com/blog/understanding-your-aha-moments-and-putting-them-to-work/)
- **Facebook "7 friends in 10 days" and Slack "2,000 messages" aha metrics** are widely repeated but come from secondary sources. Later analysis suggests the Facebook metric may reflect prior intent rather than cause retention. Sources also disagree on what Slack's 93% figure means. — [Appcues](https://www.appcues.com/blog/aha-moment-examples); [Intercom](https://www.intercom.com/blog/understanding-your-aha-moments-and-putting-them-to-work/); [Rework](https://resources.rework.com/libraries/saas-growth/aha-moment-optimization)
- **Why trust is a wow criterion in this category:**
  - DoNotPay was penalized for unverified AI-lawyer claims. — [FTC](https://www.ftc.gov/node/86371)
  - In a user study comparing ToS;DR, privacy labels, summaries, and reviews, users' trust in each source depended on their own experience. — [arXiv 2602.19352](https://arxiv.org/html/2602.19352v1)
- **Visual salience works:** color highlighting improves noticing and retrieving clauses. — [JLS 2026](https://chicagounbound.uchicago.edu/jls/vol55/iss2/7)
- **Preference is not comprehension:** TermSight was preferred by 19 of 20 users but showed no comprehension gain. — [arXiv 2506.12332v2](https://arxiv.org/html/2506.12332v2)

### Inferences: the proposed rubric
Score each criterion 0–3. Maximum 24. A score of 0 on G or H vetoes the feature.

| # | Criterion | 3 = | Basis |
|---|---|---|---|
| A | **Time-to-wow ≤ 10 s** | Value is visible on the first screen with no extra input | Aha-moment literature (Intercom) |
| B | **Felt pain (JTBD)** | Protects money, a deadline, or a right the user is anxious about right now | Jobs-to-be-Done framing (my application; no JTBD source fetched) |
| C | **AI-unique** | Impractical without LLM reading or reasoning | Kano delighter: unexpected |
| D | **Verifiable** | Every claim pinned to a verified quote or computed number | ClearTerms moat; DoNotPay lesson |
| E | **Shareable / talkable** | Produces a screenshot-worthy number, bar, or verdict | Product Hunt launch pattern (no source; inference) |
| F | **Emotional relief → action** | Ends in a next step (letter, script, reminder) | Living Contracts "after signing" theme |
| G | **Novel + defensible** | No consumer product does it, and a data or method moat slows decay | Kano decay |
| H | **Feasible free + legally safe** | Free stack, low UPL or privacy risk | Owner constraint; FTC precedent |

### Gaps
- No peer-reviewed quantitative study links Kano delighters to launch success. The sources are practitioner blogs.
- Product Hunt launch-pattern evidence was not gathered. Criterion E rests on inference.

---

## Q3. How does each candidate score?

### Takeaway
Top tier (19 or more out of 24): True Cost Meter, Promise vs. Paper, What-If Simulator, Rights You Didn't Know You Had, Contradiction Finder, Call Coach, and the "Is this normal?" benchmark.
- **Best first-launch demo:** True Cost Meter plus Promise vs. Paper. Both are instant, numeric or red/green, quote-verified, and absent from consumer products.
- **Best long-term moat:** the benchmark (C5) and the company nutrition label (C17), because they accumulate data.

### Cited Findings
- These scores are my judgment, applying the rubric above to the evidence cited in Q1. There are no external sources for the scores themselves.

### Inferences

| Candidate | A 10s | B pain | C AI | D verify | E share | F action | G novel | H feasible | **Total** |
|---|---|---|---|---|---|---|---|---|---|
| C1 True Cost Meter | 3 | 3 | 3 | 3 | 3 | 2 | 2 | 3 | **22** |
| C3 Promise vs. Paper | 3 | 3 | 3 | 3 | 3 | 2 | 3 | 3 | **23** |
| C2 What-If Simulator | 2 | 3 | 3 | 3 | 2 | 2 | 2 | 3 | **20** |
| C18 Rights You Didn't Know | 3 | 3 | 3 | 3 | 2 | 3 | 2 | 3 | **22** |
| C14 Contradiction Finder | 3 | 2 | 3 | 3 | 3 | 2 | 2 | 3 | **21** |
| C9 Call Coach card | 2 | 3 | 2 | 3 | 2 | 3 | 3 | 3 | **21** |
| C5 "Is this normal?" benchmark | 3 | 3 | 2 | 2 | 3 | 1 | 3 | 2 | **19** |
| C4 Checkout-vs-Contract | 2 | 2 | 3 | 2 | 3 | 2 | 3 | 2 | **19** |
| C22 Question pack + reply check | 2 | 2 | 3 | 3 | 1 | 3 | 2 | 3 | **19** |
| C15 Power Meter | 3 | 2 | 2 | 2 | 3 | 1 | 2 | 3 | **18** |
| C8 Clause-cited letters | 2 | 3 | 2 | 3 | 1 | 3 | 1 | 2 | **17** |
| C19 Cooling-off countdown | 3 | 3 | 1 | 3 | 2 | 3 | 1 | 3 | **19** |
| C20 Incident tracker | 1 | 3 | 3 | 3 | 1 | 3 | 2 | 2 | **18** |
| C11 Proof Card | 2 | 1 | 1 | 3 | 3 | 1 | 2 | 3 | **16** |
| C6 Legal-limit flag | 3 | 3 | 2 | 2 | 3 | 2 | 2 | 1 | **18** |
| C7 Personal ToS Watch | 1 | 2 | 2 | 3 | 2 | 2 | 1 | 2 | **15** |
| C17 Company nutrition label | 2 | 2 | 2 | 3 | 3 | 1 | 2 | 2 | **17** |
| C12 Caregiver review | 1 | 3 | 1 | 2 | 2 | 2 | 2 | 2 | **15** |
| C10 Live AR highlighter | 3 | 1 | 2 | 2 | 3 | 1 | 3 | 1 | **16** |
| C13 Private in-browser mode | 1 | 2 | 1 | 2 | 2 | 1 | 2 | 1 | **12** |
| C16 Scenario comics | 2 | 1 | 2 | 1 | 3 | 1 | 2 | 1 | **13** |
| C21 Voice in your language | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 2 | **12** |

- **Suggested hero flow:** the user uploads and immediately sees the C1 cost number and the C18 "good news" deadline. They tap "What the rep told me" (C3), which returns a red mismatch. That leads to the C9 call script and the C8 letter. This uses the existing verified-quote engine in every step, which competitors and the research prototypes do not combine.
- **Ship next (low cost, high score):** C1, C3, C18, C14, C9. All of them are LLM extraction plus JS. They need no new paid services.
- **Defer:** C10 (live AR), C13 (in-browser model on mobile), and C16 (comics). They have high novelty but are poorly feasible on a free stack and a phone.
- **Guardrails for the legally sensitive features (C6, C8, C20):** source-linked statutes, "information not advice" wording, and no lawyer-equivalence claims (DoNotPay precedent).

### Gaps
- No user testing. The A and B scores assume the target users are everyday consumers worried about money and deadlines.
- The weights are equal. The owner may want to weight D (verifiable) and H (feasible) higher.
