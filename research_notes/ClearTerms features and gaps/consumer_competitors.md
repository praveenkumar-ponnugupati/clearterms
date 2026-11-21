# Consumer Agreement-Understanding Tools: Competitor Inventory (as of Nov 2026)

Scope note: about 20 searches and fetches. Most product facts come from vendor pages or store listings (these are marketing claims). Independent reviews are thin for nearly every consumer tool. Prices conflict across third-party sites, and those conflicts are flagged where they occur.

## Q1. Which consumer tools exist and are active, and which are dead or pivoted?

### Takeaway
The space has four groups. (a) Incumbents bolting AI summaries onto documents people already open (Docusign Iris for signers, Adobe Acrobat AI Assistant). (b) Legal-services brands adding AI with a paid lawyer upsell (LegalZoom, Rocket Lawyer, Genie AI, AI Lawyer). (c) A long tail of cheap niche "AI checkers" (lease review apps, ToS browser extensions). (d) Crowd or volunteer ToS raters (ToS;DR, which absorbed EFF's TOSBack). DoNotPay is still operating but under an FTC order. Robin AI (a B2B tool) collapsed in a distressed sale.

### Cited Findings
**Crowd / ToS raters**
- ToS;DR is active. It is volunteer-run, grades services from Class A to E, and has an open-source database, a browser extension and an official mobile app — [Usercentrics, Jan 2026](https://usercentrics.com/magazine/articles/data-literacy-with-terms-of-service-didnt-read/); [Chrome Web Store](https://chromewebstore.google.com/detail/terms-of-service-didn%E2%80%99t-r/hjdoplcnndgiblooccencgcggcoihigg?hl=en); [iOS app](https://apps.apple.com/cy/app/tos-dr/id6470998202)
- The tosdr.org homepage (fetched 20 Nov 2026) shows grades A–E plus "No Grade Yet", points tagged good/bad/blocker, volunteer "analyze documents" tools, a developer API, site translations and Discord. It does not give a total count of rated services, and it mentions no AI features — [tosdr.org](https://tosdr.org/)
- Coverage is limited and partly outdated. Wikipedia cites 67 companies rated, and the site itself calls some ratings "outdated" — [Wikipedia](https://EN.wikipedia.com/wiki/Terms_of_Service;_Didn%27t_Read)
- EFF's TOSBack (which tracked changes to terms) is effectively folded into ToS;DR: tosback.eff.org/about returns a 301 redirect to tosdr.org — [tosback.eff.org](https://tosback.eff.org/about) (redirect observed 20 Nov 2026)

**Incumbent document platforms**
- Docusign (Iris AI), announced 13 Jan 2026: signers get a plain-language summary of key terms and can ask questions in natural language (e.g. "What happens if I need to cancel?"). Available in the US, UK and Australia. The sender decides whether signers can use it — [Docusign press release](https://www.docusign.com/company/news-center/docusigns-new-ai-translates-legalese-and-does-your-contract-busywork); [TechRadar](https://www.techradar.com/pro/docusign-wants-to-use-ai-to-turn-your-complex-contracts-into-plain-english); [Docusign community](https://community.docusign.com/what-s-new-at-docusign-129/docusign-iris-how-docusign-powers-ai-features-across-the-agreement-journey-23658)
- Adobe Acrobat AI Assistant added contract intelligence in Feb 2025. It detects contracts (including scanned ones), gives an overview and key terms with clickable citations, suggests questions, compares up to 10 contracts, and supports sharing and e-signature in the same app. It runs on desktop, web and mobile, in English (other languages "planned") — [Adobe newsroom](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts)

**Legal-services brands with AI**
- LegalZoom: Doc Assist is a free AI tool that summarizes documents. Attorney review comes through paid plans. There is a LegalZoom connector for Claude (Anthropic) that can hand off to network attorneys — [NerdWallet](https://www.nerdwallet.com/business/legal/learn/legalzoom-review); [LegalZoom press](https://www.legalzoom.com/press-releases/legalzoom-partners-with-claude-powered-by-anthropic); [Claude connector page](https://claude.com/connectors/legalzoom)
- Rocket Lawyer: Rocket Copilot offers conversational legal help and contract review "backed by attorneys". An AI-native Copilot beta with access to human legal professionals was announced in May 2026 — [Rocket Lawyer newsroom](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys); [Rocket Lawyer newsroom 2026](https://www.rocketlawyer.com/newsroom/rocket-lawyer-s-ai-native-solution-brings-together-legal-ai-and-legal-professionals-to-expand-protection-for-smbs)
- Genie AI has a free plan covering AI contract review, document creation and 500+ templates. It is aimed mainly at SMBs and professionals — [GenieAI pricing](https://www.genieai.co/en-id/pricing)
- AI Lawyer (ailawyer.pro) is a consumer AI legal assistant: chat, draft, review, compare and summarize documents, plus a free template library — [SaaSWorthy](https://www.saasworthy.com/product/ai-lawyer); [Elephas review](https://elephas.app/blog/ai-lawyer-pro.md)

**Niche lease / "AI checker" startups (US-first; vendor claims)**
- LeaseLogic (iOS): upload a lease PDF or photo, get plain explanations, risky-clause detection and a "health score" — [App Store](https://apps.apple.com/us/app/leaselogic-ai-lease-review/id6752753369)
- LeaseGuard.ai: plain-English summary, hidden risks, a "what-if cost simulator", key financial obligations, questions to ask the landlord, and scans for early termination, auto-renewal, rent increases and hidden fees — [leaseguard.ai](https://www.leaseguard.ai/)
- LeaseLenses: claims clause-level review, money-at-stake estimates, state-law checks for all 50 states, and free calculators — [leaselenses.com](https://www.leaselenses.com/)
- goHeather (tenant or landlord side, chosen governing law), ContractRev Rental Agreement Analyzer, Justee (says it redacts personal data before AI processing; page updated 11 Nov 2026) and DocRisk Tenancy Agreement Checker (UK-oriented) — [goHeather](https://www.goheather.io/ai-document-review/rental-agreement-ai-review); [ContractRev](https://www.contractrev.com/rental-agreement-analyzer); [Justee](https://justee.ai/compliance-review/lease-agreement); [DocRisk](https://docrisk.ai/tenancy-agreement-checker)

**Browser extensions that summarize ToS (Chrome/Firefox store listings)**
- TermsDigest (AI summaries highlighting costs, cancellation and red flags); Terms Ninja (0–100 privacy score; flags forced arbitration, data selling, class-action waivers and hidden fees; claims to run 100% client-side); TOS Red-Flagger (data selling, location tracking, content ownership); ToS Summarizer AI (requires the user's own free Google AI Studio key); TermCheck (bring your own API key); Fineprint AI; Simpliterms; Policy Guard; PolicyPal — [TermsDigest](https://chromewebstore.google.com/detail/termsdigest/elkhddigpcopldfijeaedkehfacdegeh); [Terms Ninja](https://chromewebstore.google.com/detail/holomgodhjjphhhfoecifahgngbonbhn); [TOS Red-Flagger](https://chromewebstore.google.com/detail/kpgefnlolmonnbndgmceeepdhlnbnhgk); [ToS Summarizer AI](https://addons.mozilla.org/firefox/addon/tos-summarizer-ai/); [TermCheck](https://chromewebstore.google.com/detail/termcheck-ai-legal-assist/kceecpjkecangohdoeopbmpnhaaiaoli?hl=en)

**Adjacent: subscription cancellation**
- Rocket Money (US): finds subscriptions; a cancellation "concierge" comes with Premium. It cannot cancel subscriptions billed through Apple, Google Play, Amazon, Roku or PayPal — [Money Crashers](https://www.moneycrashers.com/rocket-money-review/); [Greenlight](https://greenlight.com/learning-center/reviews/rocket-money-review)
- Germany: Volders (acquired its rival Aboalarm in 2022; the combined business claims more than 10M customers) sends cancellation letters. Aboalarm covers 25,000+ providers with "lawyer-reviewed" letters. No AI features were found — [Startbase](https://www.startbase.de/news/volders-kauft-den-konkurrenten-aboalarm/); [Aboalarm App Store](https://apps.apple.com/de/app/aboalarm-vertr%C3%A4ge-k%C3%BCndigen/id409993189)

**India**
- LawDox claims an agreement checker that gives a fairness score out of 100, checked against Indian law, covering rent agreements and 11 other document types (from a third-party listing, not independent) — [freedom251 listing](https://freedom251.com/apps/lawdox/)
- DigiLawyer markets itself as "India's most affordable" AI legal platform, with services starting at ₹1 (press release) — [Lokmat Times](https://www.lokmattimes.com/business/digilawyer-launches-indias-most-affordable-legal-platform/amp)

**Dead, distressed or penalized**
- DoNotPay: the FTC finalized its order in Jan 2025 (5-0 vote): $193,000 in monetary relief, notice to 2021–2023 subscribers, and a ban on claiming it performs like a human lawyer without evidence — [FTC decision & order PDF](https://ftc.gov/system/files/ftc_gov/pdf/2323042_donotpay_decision_and_order_0.pdf); [MLex](https://www.mlex.com/mlex/articles/2296777). Stanford CodeX TechIndex still listed it as active in Aug 2026 — [Stanford TechIndex](https://techindex.law.stanford.edu/companies/donotpay)
- Robin AI (UK, B2B contract AI): listed for distressed sale in late 2025; its managed-services arm went to Scissero; Microsoft hired 18+ ex-staff in Jan 2026. Who owns the core platform is unclear — [Legal Technology](https://legaltechnology.com/robin-ai-listed-for-distressed-sale-nine-months-after-making-the-sunday-times-100-tech-list/); [Nonbillable](https://nonbillable.co.uk/news/robin-ai-offloads-managed-services-arm-scissero); [Bloomberg Gov](https://news.bgov.com/private-equity/microsoft-brings-former-robin-ai-legal-tech-employees-into-fold)

### Inferences
- The biggest distribution threat is incumbents putting summaries where signing happens (Docusign at the moment of signature, Acrobat inside the PDF). In Docusign's case the sender controls access, so it is not neutral to the consumer. ClearTerms' neutrality ("on your side, not the company's") is a real differentiator.
- The FTC DoNotPay order means any "AI lawyer"-style performance claim needs evidence. ClearTerms' no-legal-advice positioning and verbatim-quote verification line up with this.
- TOSBack's absorption into ToS;DR leaves version-tracking of public ToS largely unserved, which is a gap ClearTerms' planned "compare revised versions" could fill.

### Gaps
- No reliable source found on built-in AI summaries in Apple Intelligence, Google Gemini (Drive/Gmail PDF summaries) or Microsoft Copilot as applied to contracts for consumers. These clearly exist as general summarizers but were not confirmed with sources here.
- LawDepot's AI features, Lawyer.com, and EU/LatAm consumer contract-review tools (beyond the German cancellation services) were not found in this pass.
- Whether DoNotPay's product has changed since 2025 is unconfirmed (only low-quality pages found).

## Q2. What features do competitors offer?

### Takeaway
Common features: plain summaries, red-flag lists and chat Q&A. Differentiating features: numeric risk or fairness scores (LeaseLogic, Terms Ninja, LawDox, ToS;DR grades), version comparison (Acrobat, up to 10 docs), questions to ask the counterparty (LeaseGuard), cost simulators and money-at-stake estimates (LeaseGuard, LeaseLenses), jurisdiction or state-law checks (LeaseLenses, goHeather, LawDox), lawyer handoff (LegalZoom, Rocket Lawyer), e-sign plus sharing (Acrobat, Docusign), browser extensions (ToS;DR and many others), crowd ratings (ToS;DR), and cancellation execution (Rocket Money, Volders/Aboalarm).

### Cited Findings
- Risk scores or grades: ToS;DR A–E — [tosdr.org](https://tosdr.org/); LeaseLogic "health score" — [App Store](https://apps.apple.com/us/app/leaselogic-ai-lease-review/id6752753369); Terms Ninja 0–100 — [Chrome](https://chromewebstore.google.com/detail/holomgodhjjphhhfoecifahgngbonbhn); LawDox fairness /100 — [listing](https://freedom251.com/apps/lawdox/)
- Version comparison: Acrobat compares up to 10 contracts and flags discrepancies — [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts). AI Lawyer offers "compare" — [SaaSWorthy](https://www.saasworthy.com/product/ai-lawyer)
- Citations: Acrobat answers have clickable citations to source sections — [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts). Docusign's release does not mention citations — [Docusign](https://www.docusign.com/company/news-center/docusigns-new-ai-translates-legalese-and-does-your-contract-busywork)
- Questions to ask the other party, plus a what-if cost simulator: LeaseGuard — [leaseguard.ai](https://www.leaseguard.ai/)
- State-law checks: LeaseLenses (50 states), goHeather (choose governing law) — [LeaseLenses](https://www.leaselenses.com/); [goHeather](https://www.goheather.io/ai-document-review/rental-agreement-ai-review)
- Lawyer handoff: LegalZoom via the Claude connector and attorney plans; Rocket Lawyer via its attorney network — [LegalZoom](https://www.legalzoom.com/press-releases/legalzoom-partners-with-claude-powered-by-anthropic); [Rocket Lawyer](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys)
- E-sign and sharing with stakeholders: Acrobat — [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts)
- Template drafting: Genie AI (500+ templates), AI Lawyer, LegalZoom, Rocket Lawyer — [GenieAI pricing](https://www.genieai.co/en-id/pricing)
- Cancellation execution: Rocket Money concierge; Aboalarm sends cancellation letters to 25,000+ providers; Volders charges extra for postal or registered mail — [Money Crashers](https://www.moneycrashers.com/rocket-money-review/); [Aboalarm](https://apps.apple.com/de/app/aboalarm-vertr%C3%A4ge-k%C3%BCndigen/id409993189); [Startbase](https://www.startbase.de/news/volders-kauft-den-konkurrenten-aboalarm/)
- Privacy-first claims: Terms Ninja runs client-side; Justee redacts personal data before AI processing; LeaseGuard auto-deletes uploads — [Chrome](https://chromewebstore.google.com/detail/holomgodhjjphhhfoecifahgngbonbhn); [Justee](https://justee.ai/compliance-review/lease-agreement); [LeaseGuard](https://www.leaseguard.ai/)
- Translation: ToS;DR translates its site UI. Acrobat's contract features are English-only, with other languages planned — [tosdr.org](https://tosdr.org/); [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts)

### Inferences
- I found no competitor that combines verbatim-verified quotes with page numbers, a "not addressed" topics list, and explanations in 18 languages. Acrobat is the closest on citations but is English-only and paid.
- Read-aloud/voice, family sharing, calendar reminders for contract deadlines and negotiation-email drafting did not appear in any consumer-tool listing I reviewed. They may exist but were not seen.

### Gaps
- No source confirmed voice/read-aloud or deadline-reminder features in any contract-review competitor. Rocket Money's bill-tracking alerts are the closest adjacent feature.
- No source found on suggested redlines for consumers (common in B2B tools such as Genie AI, not confirmed for consumer tiers).

## Q3. Pricing, free tiers, trust signals and user complaints

### Takeaway
Pricing ranges from free (ToS;DR, Genie free plan, LegalZoom Doc Assist, many extensions) through micro-payments ($4.99 per lease report at LeaseGuard; Acrobat AI at $4.99/mo) to memberships ($149+/yr Rocket Lawyer; AI Lawyer weekly or monthly plans). Trust signals are mostly self-asserted ("legal team expertise", "70 attorneys"). Independent reviews are scarce.

### Cited Findings
- Acrobat AI Assistant costs US$4.99/mo, added on top of free Reader or paid Acrobat; contract intelligence is included — [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts). Current 2026 pricing was not reconfirmed.
- Docusign: senders on all plan levels can enable it for signers; the release states no price — [TechRadar](https://www.techradar.com/pro/docusign-wants-to-use-ai-to-turn-your-complex-contracts-into-plain-english); [Docusign](https://www.docusign.com/company/news-center/docusigns-new-ai-translates-legalese-and-does-your-contract-busywork)
- LeaseGuard: free risk preview; full report $4.99 one-time; no account required; uploads auto-deleted; "does not constitute legal advice" — [leaseguard.ai](https://www.leaseguard.ai/)
- Rocket Lawyer memberships start around $149/yr according to a competitor-run comparison (treat as unverified) — [ailawyer.pro](https://ailawyer.pro/blog/rocket-lawyer-vs-legalzoom)
- Genie AI: free plan (one listing says 2 docs/month); Pro at $38/mo (Capterra) versus up to $75/mo (Fast.io, June 2026), which conflict — [Capterra](https://www.capterra.com/p/10003121/Genie-AI/pricing/); [Fast.io](https://fast.io/resources/genie-ai-review-2026/)
- AI Lawyer: $9.99/wk, $19.99/mo or $99.99/yr (SaaSWorthy) versus $5.99/wk (Elephas), which conflict. Gartner rating 4.0 from only 4 ratings; G2 has no reviews — [SaaSWorthy](https://www.saasworthy.com/product/ai-lawyer); [Elephas](https://elephas.app/blog/ai-lawyer-pro.md); [Gartner](https://www.gartner.com/reviews/product/ai-lawyer); [G2](https://www.g2.com/products/ailawyer/reviews)
- Rocket Money Premium is pay-what-you-want, about $7–14/mo per 2026 reviews (other sources say $3–12). Bill-negotiation fee data conflicts — [Greenlight](https://greenlight.com/learning-center/reviews/rocket-money-review); [Fortunly](https://fortunly.com/reviews/rocket-money-review); [Money Crashers](https://www.moneycrashers.com/rocket-money-review/)
- Aboalarm charges about €1 per cancellation (2023 review). Volders is free, with paid postal add-ons — [Startbase](https://www.startbase.de/news/volders-kauft-den-konkurrenten-aboalarm/); [netzwelt](https://www.netzwelt.de/volders/testbericht.html)
- Complaints: an Aboalarm Trustpilot review (Jan 2025) alleges a cancellation was sent by mistake and charged (a single user account) — [Trustpilot](https://ca.trustpilot.com/review/www.aboalarm.de). DoNotPay has BBB complaints listed — [BBB](https://prod.bbb.org/us/va/norfolk/profile/artificial-intelligence/donotpay-1116-925387/complaints). Terms.law rates LegalZoom's ToS 65/100 and flags AI accuracy and unauthorized-practice concerns — [Terms.law](https://terms.law/ToS-Watchdog/legal-tech/)
- Docusign's survey (OnePulse, 1,000 Americans, Dec 2025, company-commissioned): about 60% admit agreeing to terms they didn't fully understand; about 75% would feel more confident with an AI plain-English summary — [Docusign](https://www.docusign.com/company/news-center/docusigns-new-ai-translates-legalese-and-does-your-contract-busywork)
- Press caveat on Docusign: "even the most sophisticated AI tools are prone to hallucinations" — [TechSpot](https://www.techspot.com/news/110956-docusign-debuts-contract-trained-ai-explain-documents-before.html)
- Some lease tools disclose third-party models (one result said "Powered by DeepSeek AI"), which raises data-sensitivity concerns — [leaseguardai.com roundup](https://leaseguardai.com/blog/best-lease-review-apps)

### Inferences
- A free tool with verifiable citations undercuts the $4.99 micro-payment and subscription models. The market's price anchor for a "full report" is about $5.
- Weak trust signals across the category leave room for transparent accuracy claims (e.g. "every quote verified verbatim") and a published methodology.

### Gaps
- App Store review text and ratings for LeaseLogic and ToS;DR were not retrieved. No Product Hunt or Reddit threads specific to these tools were found.

## Q4. Consumer use of general chatbots (ChatGPT/Claude/Gemini) for contract review

### Takeaway
People do use general chatbots for leases and contracts (2026 renter guides recommend them). The documented failure modes are invented provisions, denying clauses that exist, and missing non-standard or buried clauses (schedules/exhibits). Benchmarks show general AI is now strong at legal research, but contract extraction still misses important clauses.

### Cited Findings
- A 2026 renter guide suggests Claude Pro or ChatGPT for lease review — [Beginners in AI](https://beginnersinai.org/ai-for-renters/)
- In a GPT-4 test, the model invented an exhibit that was not in the contract and denied there was a governing-law clause even though one was present. Asking "Are you sure?" often led it to correct itself. Verdict: like a beginner reviewer who "makes things up" — [Bloomberg Law](https://news.bloomberglaw.com/us-law-week/chatgpt-cant-analyze-your-contract-yet-but-theres-potential) (older model)
- AI can fail to surface clauses with non-standard language or clauses buried in schedules — [Beings](https://beings.com/can-you-use-ai-for-contract-analysis/)
- Vals Legal AI Report (Oct 2025, legal research, not contracts): ChatGPT 80% accuracy versus lawyers at 71%, but lower on authoritativeness (70% vs a 76% average for legal AI) — [LawNext](https://www.lawnext.com/2025/10/vals-ais-latest-benchmark-finds-legal-and-general-ai-now-outperform-lawyers-in-legal-research-accuracy.html)
- Feb 2025 Vals report (contract data extraction): the key failure discussed was a missed Most-Favored-Nation clause — [Artificial Lawyer](https://www.artificiallawyer.com/2025/03/12/missed-mfn-gate-and-ai-contract-review/); [Vals](https://www.vals.ai/industry-reports/vlair)
- Law360: AI is faster than attorneys at contract review but less accurate — [Law360](https://law360.com/pulse/legal-tech/articles/1783910/ai-quicker-at-contract-review-than-attys-but-less-accurate)
- Some ToS extensions are thin wrappers over a general LLM using the user's own key (e.g. ToS Summarizer AI with Google AI Studio) — [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tos-summarizer-ai/)

### Inferences
- ClearTerms' verbatim quote verification, "not addressed" topics and fixed category checklist directly address the documented chatbot failures (invented clauses and silent omissions). This is the clearest pitch against "just use ChatGPT".

### Gaps
- No Reddit threads were retrieved with first-hand consumer accounts. Current (2026) model-specific error rates for consumer contracts were not found.

## Q5. Feature gap table: what competitors have that ClearTerms lacks

### Takeaway
ClearTerms already leads on citation verification, multilingual explanations, a "not addressed" list and free access. Its main gaps are a risk score or grade, a browser extension, a mobile app, crowd/precomputed ToS grades, jurisdiction-specific law checks, cost simulation, cancellation execution, lawyer handoff and e-sign. Most of the action-oriented features can be built with free/open-source tools.

### Cited Findings
(Every competitor attribution below is cited in Q1–Q3.)

| Feature ClearTerms lacks (or has only planned) | Competitors that have it | Buildable with free/open-source only? |
|---|---|---|
| Overall risk score or letter grade | ToS;DR (A–E), LeaseLogic (health score), Terms Ninja (0–100), LawDox (fairness /100) | Yes: derive from existing rule-based scan plus AI risk levels, client-side |
| Browser extension (auto-detect ToS / signup pages) | ToS;DR, TermsDigest, Terms Ninja, TOS Red-Flagger, Fineprint AI, etc. | Yes: WebExtension API; can reuse on-device quick scan |
| Native mobile app | ToS;DR (iOS), LeaseLogic (iOS), Acrobat mobile, Rocket Money | Partly: a PWA is free; App Store needs $99/yr Apple developer fee (paid, needs approval) |
| Precomputed or crowd grades for popular services | ToS;DR (volunteer, open database + API) | Yes: ToS;DR's open data/API could be shown (check licence) |
| Version comparison of contracts | Acrobat (up to 10 docs) | Planned in ClearTerms; yes with open-source diff (e.g. jsdiff) |
| Tracking public ToS changes over time | Formerly TOSBack (now redirects to ToS;DR) | Yes: scheduled fetch plus diff; needs free hosting cron |
| State/jurisdiction-specific law checks | LeaseLenses (50 states), goHeather (choose governing law), LawDox (Indian law), DocRisk (UK) | Partly: curated rules from public statutes; labour-intensive, legal-accuracy risk |
| Cost / what-if simulator, money-at-stake estimate | LeaseGuard, LeaseLenses | Yes: client-side calculator from extracted fees |
| Questions to ask the other party | LeaseGuard | Already present ("question to ask the company") |
| Negotiation / reply email or letter drafting | Not clearly seen in consumer tools; AI Lawyer and Genie draft documents | Yes: an LLM prompt plus mailto: links |
| Cancellation execution or letter templates | Rocket Money (concierge), Aboalarm/Volders (letters to 25k+ providers) | Partly: generated cancellation letters are free; executing cancellations is not |
| Subscription detection from bank data | Rocket Money | No: needs paid bank-aggregation APIs (e.g. Plaid) |
| Lawyer handoff / attorney network | LegalZoom, Rocket Lawyer | No: requires partnerships; could link to free legal-aid directories instead |
| E-signature and sharing with stakeholders | Acrobat, Docusign | Partly: sharing a read-only report link is free; legally robust e-sign is not trivial |
| Clickable citation jump to source location | Acrobat | ClearTerms has verbatim quotes with page numbers; a jump-to-highlight in the PDF view is buildable with pdf.js |
| Template drafting / document generation | Genie AI, LegalZoom, Rocket Lawyer, AI Lawyer | Out of scope for a review tool |
| Privacy redaction before AI processing | Justee | Yes: client-side regex/NER redaction |
| Calendar reminders for deadlines | Not found in any competitor reviewed | Planned in ClearTerms; .ics export is free |
| Voice / read-aloud | Not found in competitors reviewed | Yes: browser Web Speech API |

### Inferences
- The quickest wins that need no paid services are a risk grade, a browser extension (reusing the on-device scan), .ics deadline reminders, a read-aloud button, cancellation/negotiation letter drafts, and version diff. Calendar reminders and read-aloud appear to be unserved by competitors.
- Features that involve money or partnerships (bank-linked subscription detection, lawyer handoff, native app store fees) conflict with the free/open-source-only constraint and should be deferred or need explicit approval.

### Gaps
- The feature presence of several tools was taken from store listings and homepages, not hands-on testing. "Not found" means not seen in the sources reviewed, not confirmed absent.
