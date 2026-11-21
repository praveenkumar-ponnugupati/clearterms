# B2B / Legal-Professional AI Contract Review Platforms: Feature Catalogue and Consumer Translation (as of Nov 2026)

Research scope: what business/legal AI contract-review platforms ship in 2026, which ones still exist, how they handle accuracy, and which capabilities a free consumer app (ClearTerms) could adapt using free/open-source tools. Searches run 2026-11-20. Many sources are vendor-authored; this is flagged where it matters.

## Q1. Which platforms exist in 2026, and what happened to them (acquisitions, shutdowns)?

### Takeaway
The market consolidated. Robin AI collapsed in late 2025 and its engineers went to Microsoft's Word team. Lexion was absorbed into Docusign, and Evisort into Workday. Meanwhile the big AI labs (Anthropic, Google, OpenAI, Microsoft) all launched legal products between May and Oct 2026. Contract review is now partly a feature inside Word and the general assistants, not only a standalone product.

### Cited Findings
**Discontinued / broken up**
- Robin AI (UK) failed to close a ~$50M (£38M) round in Oct 2025, cut about a third of staff, and was listed for a distressed sale on an insolvency marketplace, with final offers due 13 Nov 2025. Sale documents reportedly showed about £3.6M cash against about £7.4M annual revenue — [Legal IT Insider](https://legaltechnology.com/robin-ai-listed-for-distressed-sale-nine-months-after-making-the-sunday-times-100-tech-list/); [Legal Cheek](https://www.legalcheek.com/2025/10/uk-lawtech-business-seeks-buyer-following-38-million-fundraising-setback/)
- Robin AI's managed legal services arm was sold to Scissero (an AI-enabled UK law firm) in Dec 2025 — [Bloomberg Law](https://news.bloomberglaw.com/crypto/microsoft-brings-former-robin-ai-legal-tech-employees-into-fold)
- Microsoft hired at least 18 former Robin AI staff, including former CTO Carina Negreanu, into its Word team in Jan 2026. Microsoft said it had no plans to acquire the company. Artificial Lawyer called it an "acqui-hire" — [Bloomberg Law](https://news.bloomberglaw.com/crypto/microsoft-brings-former-robin-ai-legal-tech-employees-into-fold); [Artificial Lawyer](https://www.artificiallawyer.com/2026/01/09/microsoft-to-acqui-hire-robin-ai-tech-team/); [Legal IT Insider](https://legaltechnology.com/microsoft-hires-raft-of-robin-ai-engineers-to-bolster-its-word-team/)

**Acquired / absorbed**
- Lexion: bought by Docusign for $165M cash (announced May 2024) and folded into Docusign Intelligent Agreement Management (IAM) — [TechCrunch](https://techcrunch.com/2024/05/06/docusign-acquires-ai-powered-contract-management-firm-lexion/); [Docusign blog](https://docusign.com/blog/lexion-acquisition-intelligent-agreement-management)
- Evisort: acquired by Workday in 2024 and now sold as "Workday Contract Intelligence" alongside Workday CLM — [Law.com deal tracker](https://law.com/special-reports/legal-tech-deal-tracker); [Simular comparison (secondary)](https://www.simular.ai/alternatives/ai-contract-review-tools)
- Kira: part of Litera's portfolio. Sources disagree on its number of pre-built fields (650+ vs. 1,400+) — [zfort list (secondary)](https://www.zfort.com/blog/best-legal-ai-tools); [ctacquisitions (secondary)](https://ctacquisitions.com/best-ai-contract-review-software-for-ma-2026/)

**Active, with 2026 developments**
- Ironclad: its AI assistant "Jurist" was renamed "Contract Review Agent" on 8 Oct 2026. It redlines against the organisation's playbook, offers "guided prompt creation," and does legal research with embedded citations. It identifies the precedent behind each suggested change and shows similar language from executed agreements. It can be launched from Word. Pricing is moving to "AI Credits" — [Ironclad support](https://support.ironcladapp.com/hc/en-us/articles/37130596319127-Introduction-to-Jurist); [Ironclad playbook redlining](https://ironcladapp.com/resources/articles/jurist-redlining-playbooks); [PR Newswire launch](https://prnewswire.com/news-releases/ironclad-launches-jurist-an-ai-powered-assistant-that-shows-its-work-302305858.html)
- Spellbook: a Word add-in with Playbooks (preferred positions, flagged departures, suggested fallback language). Its Review feature summarises redlines and links to each flagged edit. Oct 2026 updates added table editing, Word comments on specific text, and preserved formatting through redlines — [Spellbook Oct 2026 spotlight](https://spellbook.com/blog/spellbooks-october-product-spotlight); [Spellbook redline features](https://spellbook.com/learn/contract-redline-software-features)
- LegalOn: has AI Revise (one-click tailored revision when a risk is detected), a Playbook Agent (Feb 2026, generates playbooks from templates or guidelines), 50+ attorney-built playbooks, and "International Playbooks + Translate" (Apr 2026). Translate is powered by DeepL plus a LegalOn agent and translates edits back to the original language — [LegalOn press release](https://legalontech.com/press-releases/legalon-expands-global-contracting-capabilities-for-in-house-legal-teams); [LegalOn help: Seamless Translation](https://intercom.help/legalon/en/articles/13771132-seamless-translation-translate-review-and-translate-back-foreign-language-contracts-beta); [LegalOn help: AI Revise](https://intercom.help/legalon/en/articles/11676961-ai-revise-overview-how-to-use-and-key-notes)
- Harvey: Vault projects hold up to 100,000 documents, and "review tables" extract structured data across them. In Apr 2026 Harvey moved from cell-level to sentence-level citations and added reasoning that shows where in the agreement it searched. Exports can include a column of source snippets. Harvey raised at an $11B valuation (per its site banner) — [Harvey Vault](https://www.harvey.ai/platform/vault); [Harvey review tables](https://www.harvey.ai/platform/review-tables); [Harvey benchmark blog](https://harvey.ai/blog/contract-intelligence-benchmark)
- Docusign IAM / Iris: Iris is Docusign's agreement AI engine. Navigator surfaces renewal, payment, and termination obligations and provides pre-built renewal reports. Custom extractions can be trained from a few example contracts. Agents (apply playbooks, monitor obligations) can be called from the Iris chat assistant or Workflow Builder, and some were marked "coming soon" — [Docusign obligation management](https://docusign.com/blog/obligation-management-docusign-iam); [Docusign Iris blog](https://www.docusign.com/en-ca/blog/docusign-iris-agreement-ai); [Docusign agents announcement](https://www.docusign.com/company/news-center/docusign-unveils-ai-assistant-and-agents-to-power-the-next-era-of-agreement-work)
- Microsoft: its Legal Agent for Word went to Frontier early access in Apr 2026. It reviews against a playbook, flags non-conforming provisions, and proposes edits. Users can see supporting citations for each suggestion and approve edits before they apply. It can only review from playbooks, not from templates — [Microsoft Support](https://support.microsoft.com/en-us/office/get-started-with-the-legal-agent-frontier-c72cc686-552b-45d4-9e46-d731f9d57052); [Neowin](https://www.neowin.net/news/microsoft-word-gets-a-new-ai-legal-agent-to-review-contracts-and-generate-redlines/)
- Microsoft "Copilot for Legal" became generally available on 15 Oct 2026, with 20+ legal skills in five groups: Drafting, Review & negotiation, Obligations (extract commitments, deadlines, and triggers, and trace which terms remain in force across related agreements), Research, and Matter work (chronologies, key dates). Redlines are native Word tracked changes. Six-month Frontier stats: 1,800+ users, ~100,000 edits, ~70% of suggestions kept. Internal evaluations only; no independent legal benchmark — [LawSites, 15 Oct 2026](https://lawnext.com/2026/10/microsoft-launches-copilot-for-legal-becoming-the-fourth-ai-giant-in-five-months-to-build-out-a-legal-vertical.html)
- Other AI labs' legal products in 2026, per the same LawSites article: Anthropic "Claude for Legal" (12 May 2026; 20+ MCP connectors, 12 practice-area plugins, access-to-justice partners such as Free Law Project); Google "Gemini Enterprise for Legal" (preview, 25 Aug 2026); OpenAI "Astra for Law" (17 Sep 2026; legal search index, ChatGPT for Word GA, initially limited to selected large firms) — [LawSites](https://lawnext.com/2026/10/microsoft-launches-copilot-for-legal-becoming-the-fourth-ai-giant-in-five-months-to-build-out-a-legal-vertical.html)
- Luminance: its Jan 2026 "largest update in 10 years" added negotiation AI, workflow orchestration, contract intelligence, and the "Ask Lumi" conversational assistant. Luminance claims 80+ languages (vendor/secondary claim) — [Lawyers Weekly](https://www.lawyersweekly.com.au/biglaw/43704-luminance-launches-largest-update-in-10-years-to-its-legal-ai-platform); [IT Brief](https://itbrief.com.au/story/luminance-unveils-ai-platform-to-tackle-enterprise-amnesia)
- Juro: still active. Its Oct 2026 update covered "Draft with Operator," linking related documents, and working from Copilot — [Juro Oct 2026 updates](https://www.juro.com/product-updates/october-2026)
- SpotDraft: its AI covers drafting, review, approvals, negotiation, obligation tracking, and reporting, with an agent layer called "Sidebar" (vendor-authored) — [SpotDraft blog](https://www.spotdraft.com/blog/ai-contract-management-software)
- ContractPodAi: still markets "Leah" as an agentic contract-analysis assistant (secondary sources only) — [zfort list](https://www.zfort.com/blog/best-legal-ai-tools)
- Thomson Reuters CoCounsel: one third-party 2026 review says it is bundled exclusively with Westlaw and grounded in Westlaw primary law. It is not an independent test — [fast.io review (secondary)](https://fast.io/resources/harvey-ai-review-2026/)

### Inferences
- Nearly every enterprise tool has settled on the same core loop: a **playbook** (standard positions), then **deviation flags**, then a **suggested revision/fallback**, then **citations back to source text**, then **human accept/reject**. ClearTerms' category review with verbatim quotes already covers the "flag + cite" half. The consumer analogue of a playbook is a "fair-terms baseline" per document type (lease, gym membership, employment offer, SaaS ToS).
- With Microsoft, Anthropic, OpenAI, and Google all offering legal skills inside general assistants, a consumer app's differentiation is plain-language explanation, multilingual output, a privacy-first on-device scan, and post-signing life (deadlines, replies, versions). Raw clause detection is not a differentiator.

### Gaps
- No primary 2026 product pages were fetched for Icertis (ExploreAI / Copilots), SpotDraft (VerifAI), or Kira, so their 2026 feature sets are unverified here.
- Robin AI's platform status and customer-data handling after the breakup are not public.
- The Luminance "Lumi" negotiation agent could not be confirmed beyond the "Ask Lumi" assistant.

## Q2. Feature catalogue: B2B feature, consumer translation, and whether it can be built free

### Takeaway
Most high-value B2B features have direct consumer analogues buildable with free tools: playbook to fair-terms baseline, deviation detection, version diff, obligation/deadline extraction to calendar (ICS), repository Q&A with in-browser embeddings, and translate-review-translate-back. Approval workflows and audit trails have little consumer value beyond a simple history log.

### Cited Findings (by feature)
**Playbooks / standard positions + deviation detection**
- B2B: Spellbook Playbooks scan each incoming contract against preferred positions and suggest fallback language on the first pass — [Spellbook](https://spellbook.com/learn/contract-redline-software-features). LegalOn's Playbook Agent auto-generates playbooks from templates — [LegalOn PR](https://legalontech.com/press-releases/legalon-expands-global-contracting-capabilities-for-in-house-legal-teams). Microsoft's Legal Agent "ingests your playbook, breaks it into a series of instructions," then reviews against each one — [Microsoft Support](https://support.microsoft.com/en-us/office/get-started-with-the-legal-agent-frontier-c72cc686-552b-45d4-9e46-d731f9d57052)
- Architecture point: LegalOn attributes its benchmark lead to running ~21–25 isolated, provision-level checks in parallel rather than one whole-contract pass — [LegalOn benchmark](https://www.legalontech.com/post/the-contract-review-benchmark-2026)
- Consumer translation: ship open, versioned "fair-terms checklists" per document type, each item a yes/no check with evidence quote. Free: yes (JSON checklists + the existing LLM; CUAD's clause categories and ContractNLI's NDA hypotheses can seed the items — see Q4).

**Redlining / suggested fallback language**
- B2B: LegalOn AI Revise generates a tailored revision when a risk is detected and applies it in one click, with no guarantee of legal accuracy — [LegalOn help](https://intercom.help/legalon/en/articles/11676961-ai-revise-overview-how-to-use-and-key-notes). Ironclad cites the precedent behind each suggested change — [Ironclad](https://ironcladapp.com/resources/articles/jurist-redlining-playbooks)
- Evidence on quality: Vals (Feb 2025) found redlining was the weakest AI task. Lawyers scored 79.7%, Harvey 65.0% (59.4% in the report text), Vincent AI 53.6%. Tools mostly inserted standard text rather than making nuanced changes — [Vals VLAIR](https://www.vals.ai/industry-reports/vlair-2-27-25)
- Consumer translation: instead of tracked changes, offer "what you could ask for": a plain-language request plus optional suggested wording, labelled as a starting point. Free: yes (LLM prompt only).

**Version comparison / semantic diff ("what changed")**
- B2B: Spellbook's AI explains what each change means in context, which a plain Word Compare does not, and summarises redlines with links to each edit — [Spellbook](https://spellbook.com/learn/contract-redline-software-features)
- Caution: Vals found tools handled clearly labelled plain-text clauses better than formatted redlined documents — [Vals VLAIR](https://www.vals.ai/industry-reports/vlair-2-27-25)
- Consumer translation: diff the extracted text of v1 and v2 deterministically, then have the LLM explain only the changed hunks (better for you / worse for you / neutral). Free: yes. google/diff-match-patch (npm port, Apache-2.0) has a "semantic cleanup" step for human-readable diffs — [npm diff-match-patch / Chromium mirror](https://chromium.googlesource.com/devtools/devtools-frontend/+/d5a3755f19aa248cffbcf61f1628362aaa6c0377/node_modules/diff-match-patch/). jsdiff offers `diffWords` (word-level, ignores whitespace) — [jsdiff README](https://chromium.googlesource.com/devtools/devtools-frontend/+show/ab05f953ced8a3c4adaeb7287c776618b67f032e/node_modules/diff/README.md)

**Obligation and deadline extraction; renewal tracking and alerts**
- B2B: Docusign Navigator/Iris surfaces renewal, payment, and termination obligations and provides pre-built renewal reports — [Docusign](https://docusign.com/blog/obligation-management-docusign-iam). Copilot for Legal "Obligations" skills extract commitments, deadlines, and triggers, and trace which terms remain in force across related agreements — [LawSites](https://lawnext.com/2026/10/microsoft-launches-copilot-for-legal-becoming-the-fourth-ai-giant-in-five-months-to-build-out-a-legal-vertical.html)
- Consumer translation: extract structured dates (auto-renewal date, cancellation notice window such as "30 days before," trial end, rent increase, deposit return deadline) with a verbatim quote and page. Compute "last day to cancel" and export an .ics file or add to Google Calendar. Free: yes (ICS is a plain-text standard; the Google Calendar API is free for user-authorised events).

**Clause libraries / precedent**
- B2B: Ironclad surfaces similar clause language from executed agreements, from admin-curated sets — [Ironclad support](https://support.ironcladapp.com/hc/en-us/articles/37130596319127-Introduction-to-Jurist)
- Consumer translation: an "explain this clause type" library (what an arbitration clause or auto-renewal usually means, what a fairer version looks like). Free: yes, seeded from CUAD's labelled clause categories (CC BY 4.0) — [CUAD dataset card](https://huggingface.co/datasets/cuad/blame/main/README.md)

**Benchmarking against market norms**
- I found no sourced 2026 vendor detail on "market standard" benchmarking. See Gaps.
- Consumer translation: "How common is this?" Compare against a corpus of public consumer terms (ToS;DR "points" are open data under CC BY-SA 3.0) — [ToS;DR contribution terms](https://docs.tosdr.org/site-policy/tosdr-terms/tosdr.org-terms-of-contribution). Free: data is free, but share-alike applies to derived data.

**Q&A across a repository**
- B2B: Harvey review tables query structured data across up to 100k documents, with sentence-level citations — [Harvey Vault](https://www.harvey.ai/platform/vault). Luminance has "Ask Lumi" — [Lawyers Weekly](https://www.lawyersweekly.com.au/biglaw/43704-luminance-launches-largest-update-in-10-years-to-its-legal-ai-platform). Docusign has the Iris chat assistant — [Docusign](https://www.docusign.com/company/news-center/docusign-unveils-ai-assistant-and-agents-to-power-the-next-era-of-agreement-work)
- Consumer translation: "Ask across my saved agreements" (e.g. "which of my subscriptions auto-renew in December?"). A review-table view (rows = documents, columns = renewal date / cancel window / fee / termination) is a strong consumer pattern. Free: yes. Transformers.js runs sentence embeddings fully client-side with no server or API key — [MachineLearningMastery](https://machinelearningmastery.com/building-semantic-search-with-transformers-js-and-sentence-embeddings/). PGlite + pgvector gives in-browser vector search — [browser-vector-search](https://repos.ecosyste.ms/hosts/GitHub/repositories/thorwebdev/browser-vector-search); [RxDB local vector DB article](https://rxdb.info/articles/javascript-vector-database.html). Supabase pgvector is an option if documents are already server-side.

**Citations / grounding; confidence**
- B2B: Harvey has sentence-level citations, a "where we searched" reasoning trace, and snippet columns in exports — [Harvey review tables](https://www.harvey.ai/platform/review-tables). Microsoft shows supporting citations per suggestion — [Microsoft Support](https://support.microsoft.com/en-us/office/get-started-with-the-legal-agent-frontier-c72cc686-552b-45d4-9e46-d731f9d57052). Ironclad's assistant "shows its work" — [PR Newswire](https://prnewswire.com/news-releases/ironclad-launches-jurist-an-ai-powered-assistant-that-shows-its-work-302305858.html)
- Consumer translation: ClearTerms' verbatim-verified quotes with page numbers already match this. Possible additions: a "where I looked" note when something is *not found* (e.g. "no cancellation clause found in sections 1–12"), and a per-finding "verified / unverified quote" badge. Free: yes.
- Explicit numeric confidence scores: I found no 2026 source showing vendors expose them. See Gaps.

**Multi-language / translation**
- B2B: LegalOn translates the contract to the reviewer's language, reviews it, then translates edits back — [LegalOn help](https://intercom.help/legalon/en/articles/13771132-seamless-translation-translate-review-and-translate-back-foreign-language-contracts-beta). Luminance claims 80+ languages — [zfort (secondary)](https://www.zfort.com/blog/best-legal-ai-tools)
- Consumer translation: ClearTerms already has 18 explanation languages. Adding a side-by-side original + translated view of each quoted clause, with the original kept as the verified source, would match LegalOn's approach. Free: LLM translation is free on the existing stack; DeepL (used by LegalOn) is paid beyond its free tier and would need approval.

**Negotiation email drafting / replies**
- B2B: Luminance negotiation AI (Jan 2026); SpotDraft's Sidebar agent provides negotiation support (vendor claims) — [Lawyers Weekly](https://www.lawyersweekly.com.au/biglaw/43704-luminance-launches-largest-update-in-10-years-to-its-legal-ai-platform); [SpotDraft](https://www.spotdraft.com/blog/top-ai-contract-negotation-tools)
- Consumer translation: "Draft a message to the company" that asks to remove or clarify a flagged term, quotes the clause, and is in the user's language. Pairs with the planned "store company replies" feature: store the reply, then diff any revised document. Free: yes (LLM + mailto: link; no email-sending service needed).

**Approval workflows / audit trails**
- B2B: Ironclad launches review from workflows; Docusign agents are steps in Workflow Builder — [Ironclad support](https://support.ironcladapp.com/hc/en-us/articles/36104252235287-Use-Jurist-in-Workflows); [Docusign](https://www.docusign.com/company/news-center/docusign-unveils-ai-assistant-and-agents-to-power-the-next-era-of-agreement-work). Spellbook gives org admins usage by team and member — [Spellbook](https://spellbook.com/blog/spellbooks-october-product-spotlight)
- Consumer translation: low value. The useful analogue is a per-document timeline (uploaded v1 → company reply → v2 → signed → renewal reminder) and "share read-only with a family member or advisor." Free: yes (Supabase rows).

**Data handling**
- B2B: Ironclad says it prohibits its AI providers from training on customer data and uses zero data retention where available — [Ironclad support](https://support.ironcladapp.com/hc/en-us/articles/37130596319127-Introduction-to-Jurist)
- Consumer translation: a clear "your document is not used for training" statement tied to the provider terms actually in use, plus the existing on-device quick scan.

### Inferences
- Highest-leverage additions for ClearTerms, ordered by value and cost: (1) deadline extraction to ICS/Google Calendar with a "last day to cancel" calculation; (2) deterministic diff plus LLM explanation of changed hunks only; (3) a per-document-type fair-terms checklist run as isolated, parallel checks, mirroring LegalOn's architecture claim; (4) a review-table view across saved documents; (5) a reply/negotiation draft linked to the stored company reply.
- Run deadline and diff features as deterministic code with the LLM only explaining. This sidesteps the weak-redlining and missed-clause failure modes Vals documented.

### Gaps
- Benchmarking against market norms: no 2026 vendor documentation found in this session.
- Confidence scores: no evidence found of vendors exposing numeric confidence in 2026.
- OCR: no vendor-specific OCR details gathered. Tesseract.js is the usual free option but was not verified in this session.

## Q3. Accuracy and grounding: how vendors reduce hallucination, and what benchmarks show

### Takeaway
Vendors rely on (a) citations at sentence or span level, (b) splitting review into many narrow, provision-level checks, (c) restricting suggestions to approved playbook or precedent language, and (d) mandatory human accept/reject. The only independent benchmark (Vals, Feb 2025) shows AI at or above lawyers on document Q&A and extraction, but weak at redlining and prone to missing one of several relevant clauses. Most 2026 "benchmarks" are vendor-run.

### Cited Findings
- Vals Legal AI Report (VLAIR, Feb 2025), independent with 7 tasks. Data Extraction: lawyers 71.1, CoCounsel 73.2, Harvey 75.1, Vincent 69.2, Oliver 64.0. Document Q&A: lawyers 70.1, Harvey 94.8, CoCounsel 89.6. Redlining: lawyers 79.7, Harvey 65.0, Vincent 53.6. Chronology: lawyers 80.2, Harvey 80.2 — [Vals](https://www.vals.ai/industry-reports/vlair-2-27-25); [LawSites coverage](https://www.lawnext.com/2025/02/legal-ai-tools-show-promise-in-first-of-its-kind-benchmark-study-with-harvey-and-cocounsel-leading-the-pack.html)
- In extraction, Vals found tools often missed some of several relevant clauses and struggled with terms of art. It concluded AI extraction output should be treated as a starting point — [Vals](https://www.vals.ai/industry-reports/vlair-2-27-25). A Zuva commentary highlighted a missed most-favoured-nation clause as an example of generative extraction unreliability — [Artificial Lawyer](https://www.artificiallawyer.com/2025/03/12/missed-mfn-gate-and-ai-contract-review/)
- Vals' Oct 2025 follow-up covered legal *research*, not contract review. It found both legal AI and general AI can produce highly accurate answers — [LawSites](https://www.lawnext.com/2025/10/vals-ais-latest-benchmark-finds-legal-and-general-ai-now-outperform-lawyers-in-legal-research-accuracy.html)
- LegalOn Contract Review Benchmark 2026 (vendor-run, published 27 May 2026): 3,282 pairwise reviews across 21 guidelines against 11 frontier models (GPT-5.1, Claude Opus 4.6, Gemini 3.1 Pro, etc.), with an LLM judge run in both orders. Its main finding: general models give "confident-sounding answers that are frequently wrong" on precise provisions. They miss a "no consent" qualifier or one of two conjunctive requirements, which are false passes. LegalOn attributes the gap to isolated per-provision checks rather than single-pass review — [LegalOn](https://www.legalontech.com/post/the-contract-review-benchmark-2026)
- Harvey Contract Intelligence benchmark (vendor-run): generic LLMs captured roughly 65–70% of valid deal points. The best results came from lawyers working with review tables, so humans and models are complementary — [Harvey](https://www.harvey.ai/blog/contract-intelligence-benchmark)
- ContractEval (arXiv, Aug 2025) benchmarks LLMs on clause-level legal risk identification in commercial contracts — [arXiv 2508.03080](https://arxiv.org/html/2508.03080v1)
- LegalBench-RAG benchmarks the retrieval step of legal RAG — [arXiv 2408.10343](https://arxiv.org/pdf/2408.10343)
- Microsoft Copilot for Legal reports only internal metrics (>90% fluency, >95% conciseness, >85% relevance, ~70% of suggestions kept). No independent legal benchmark was released — [LawSites](https://lawnext.com/2026/10/microsoft-launches-copilot-for-legal-becoming-the-fourth-ai-giant-in-five-months-to-build-out-a-legal-vertical.html)

### Inferences
- The most transferable lesson for ClearTerms is LegalOn's failure analysis. Single-pass "review everything" prompts produce false "looks fine" verdicts. Running each checklist item as its own narrow question, requiring a verbatim quote, and marking "not found" explicitly should reduce false reassurance, which is the most harmful error for consumers.
- ClearTerms' verbatim-quote verification is the consumer equivalent of Harvey's sentence-level citations. A natural extension is extractive-first answers in chat: quote first, then explain.
- Because Vals found redlining weak, suggested wording should be secondary to the explanation and clearly labelled.

### Gaps
- No independent (non-vendor) contract-review benchmark from 2026 was found. LegalOn and Harvey numbers are self-reported.
- A "Vals Legal AI Report Feb 2026" is cited by one source but could not be verified.
- No published hallucination rates specific to contract review were found.

## Q4. Open-source equivalents: datasets, models, diff tools, local embeddings

### Takeaway
Free, commercially usable building blocks exist for every planned feature. CUAD, ContractNLI, and (likely) MAUD are CC BY 4.0. LEDGAR/LexGLUE gives clause-type labels. ToS;DR data is CC BY-SA 3.0, but its API is archived. diff-match-patch is Apache-2.0. Transformers.js plus PGlite/pgvector gives in-browser embeddings and vector search with no API cost.

### Cited Findings
- **CUAD** (Atticus Project, a non-profit): 510 commercial contracts, 13,000+ expert labels, CC BY 4.0 (commercial use allowed with attribution) — [Hugging Face card](https://huggingface.co/datasets/cuad/blame/main/README.md); [arXiv 2103.06268](https://arxiv.org/abs/2103.06268v1)
- **ContractNLI** (Stanford; Koreeda & Manning, EMNLP Findings 2021): 607 NDAs. Each hypothesis is labelled entailed, contradicted, or not mentioned, with sentence-level evidence spans. "Negations by exceptions" make it hard. Code is at stanfordnlp/contract-nli-bert. Reported as CC BY 4.0 (secondhand) — [project page](https://stanfordnlp.github.io/contract-nli); [arXiv 2110.01799](https://arxiv.org/pdf/2110.01799); [CLAUSE paper (license)](https://arxiv.org/pdf/2511.00340)
  - Relevance: its "hypothesis + evidence span + not mentioned" format maps directly onto ClearTerms' checklist-with-verbatim-quote design.
- **LegalBench**: a collaborative reasoning benchmark with mixed licences per task. CUAD, ContractNLI, and MAUD tasks are CC BY 4.0. Others are MIT, CC BY-NC, or CC BY-NC-SA, so check each subset before commercial use — [arXiv 2308.11462](https://arxiv.org/pdf/2308.11462); [HF data](https://huggingface.co/datasets/nguha/legalbench/tree/main/data)
- **ACORD**: an expert-annotated clause-retrieval dataset for drafting, useful for a "fairer clause" library. Licence unverified — [arXiv 2501.06582](https://arxiv.org/pdf/2501.06582)
- **LEDGAR** (in LexGLUE): contract provisions from SEC filings, 100 labels, 60k/10k/10k splits. Useful to train or evaluate a lightweight on-device clause-type classifier — [LexGLUE GitHub](https://github.com/coastalcph/lex-glue); [LEDGAR paper](https://aclanthology.org/2020.lrec-1.155)
- **ToS;DR**: consumer ToS "points" contributed under CC BY-SA 3.0, with non-profit funding. Its API is reported as archived on Open Collective. Source declarations are on GitHub — [ToS;DR terms](https://docs.tosdr.org/site-policy/tosdr-terms/tosdr.org-terms-of-contribution); [Open Collective](https://opencollective.com/api-funding); [tosdr-declarations](https://www.github.com/tosdr/tosdr-declarations). EFF's TOSBack tracks ToS changes over time — [TOSBack](https://tosback.eff.org/about)
- **Diff**: google diff-match-patch (Apache-2.0, has semantic cleanup) — [mirror](https://chromium.googlesource.com/devtools/devtools-frontend/+/d5a3755f19aa248cffbcf61f1628362aaa6c0377/node_modules/diff-match-patch/); jsdiff `diffWords` — [README](https://chromium.googlesource.com/devtools/devtools-frontend/+show/ab05f953ced8a3c4adaeb7287c776618b67f032e/node_modules/diff/README.md)
- **Local embeddings / vector search**: Transformers.js runs fully client-side with no server or API key — [MachineLearningMastery](https://machinelearningmastery.com/building-semantic-search-with-transformers-js-and-sentence-embeddings/). SemanticFinder does in-browser embeddings with WASM/WebGPU — [SemanticFinder](https://awesome.ecosyste.ms/projects/github.com%2Fdo-me%2Fsemanticfinder). Client BGE embeddings in JS — [zenvanriel](https://zenvanriel.com/ai-engineer-blog/client-side-semantic-search-bge-embeddings-javascript/). Vectra (local vector DB in browser) — [Vectra](https://stevenic.github.io/vectra/tutorials/browser-electron). EmbeddingGemma semantic search demo — [GitHub](https://github.com/glaforge/embedding-gemma-semantic-search). client-vector-search — [GitHub](https://github.com/yusufhilmi/client-vector-search)

### Inferences
- Use CUAD categories plus ContractNLI hypotheses as the seed taxonomy for consumer checklists, translated into plain-language checks for leases, subscriptions, and employment. Both are CC BY 4.0, so attribution in an "About / data sources" page satisfies the licence.
- ToS;DR data could power "how common is this term?" for online services, but CC BY-SA requires derived datasets to stay share-alike. Get approval or legal review before mixing it into proprietary data.
- An offline evaluation harness built from CUAD and ContractNLI test splits would let ClearTerms measure its own recall and false-pass rate at no cost. This answers the gap that vendors only publish self-run benchmarks.

### Gaps
- Open legal-specific LLM weights (e.g., SaulLM) and their 2026 status were not researched in this session.
- jsdiff's licence was not confirmed from fetched sources (widely understood to be BSD-3-Clause, but unverified here).
- The current status of the ToS;DR API (archived vs. replaced by a new developer platform at docs.tosdr.org) is ambiguous between sources.
