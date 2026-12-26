# Legal pages: sources and open items

Published 2026-10-23 under the user's delegation ("you are on your own for legal review… do your
best to protect Aapastech and publish"). Drafted by Claude, **not reviewed by a lawyer**. An
eventual review by Ontario counsel is recommended (not blocking); the list at the bottom is what
to ask them first.

Pages: `/terms`, `/privacy`, `/dpa`, `/intent-addendum`, `/acceptable-use`, `/cookies`,
`/subprocessors`, `/security/disclosure`, `/grievance`, `/grievance/hi`,
`public/.well-known/security.txt`. Shared strings: `src/config/legal.ts` (entities, officer, date,
document list). Shared blocks: `src/components/LegalEntities.tsx` (K1 entity block, summary lines, officer).
Shell: `src/components/LegalPage.tsx` (optional `lang` for the Hindi page).

Entities (since 2026-10-27, three regions; see the next section): **Aapastech Private Limited** (CIN
U72900DL2022PTC395508; registered office 8/3, 2nd Floor, Roop Nagar, Delhi 110007, India;
+91 96677 47082) for India; **Aapastech OÜ** (registry code 16453146, VAT EE102489493, Tornimäe tn
3 // 5 // 7, 10145 Tallinn, Estonia) for the European Union and the United Kingdom; **14818032 Canada
Inc.**, Burlington, Ontario (+1 437 800 0190) everywhere else. Region = country of a business's
billing address (anyone else: where they live). All at contact@aapastech.com. Officer: **Shikha
Gupta**, named. K1 text lives once in `src/config/legal.ts` (`k1`, `k1Summary`) and renders through
`src/components/LegalEntities.tsx` (`EntityBlock`, `EntityLine`, `EntityLineHindi`) on every legal
page, the grievance pages, the footer, the about page and llms.txt; the JSON-LD graph has
`#org-india`, `#org-estonia` and `#org-canada` as parents of `#organization`.

## 2026-12-26 update: Anthropic as AI sub-processor (optional AI features)

Why: the AI features of YOM (the paid AI add-on: seven report agents and questions in plain words) moved
from Cloudflare Workers AI to Anthropic's Claude API (YOM PR aapastech/yourownmetrics, branch
`feat/ai-agents-claude`, `docs/ai-agents.md`). Privacy section 5 used to say these features "run on our
hosting provider's AI service" and that "we do not send Customer Data to other AI model providers". That
stops being true the day a customer's AI run reaches Anthropic, so the text and the sub-processor list
change first, and the product waits out the notice period.

Decided by Claude acting as counsel on the user's standing instruction; the protective reading was taken
at each point:

- Aggregated report figures are treated as Customer Data for notice purposes, although most of them are
  not personal data, because `/subprocessors` promises notice for "Customer Data" and the labels in them
  (page paths, campaign names, referrers) are written by website visitors.
- The 30-day notice (DPA section 6, `/subprocessors`) runs from the day this text is published
  (`LEGAL_UPDATED_AI`). The product opens the AI features to customers on `AI_SUBPROCESSOR_START`, the day
  after it ends, through the YOM setting `AI_CUSTOMER_START` (closed when unset). Our own organizations
  (group companies, our own data) can be let in earlier with `AI_INTERNAL_TENANTS`. If the publish day
  moves, both constants in `src/config/legal.ts` and the YOM setting move with it.
- No customer had the AI features switched on when the notice was published (checked that day).
- The same notice goes by email to account owners (privacy section 17: the section 5 change is treated
  as material) and to anyone who asked for "Sub-processor notices" (DPA section 6).

| Statement (page) | Source |
|---|---|
| Privacy 5 (en + hi): optional AI features send aggregated report figures of the customer's own project and the questions a user types to Anthropic, which writes the wording | YOM `packages/agents/src/data/facts.ts` (what is built), `agents/narrative.ts` and `agents/nl-query/index.ts` (what is sent), `docs/ai-agents.md` "What is sent to the model provider" |
| Privacy 5: no visitor-level records, visitor or session identifiers, or IP addresses are sent | YOM `packages/agents/test/facts.test.ts` ("sends aggregates only"), `test/nl-query-injection.test.ts` ("never returns a visitor or session identifier"); the question plan schema has no such column (`agents/nl-query/plan.ts`) |
| Privacy 5: Anthropic is our sub-processor and its terms do not allow it to train its models on the data | Anthropic Commercial Terms of Service, section B ("Anthropic may not train models on Customer Content from Services") and section C with the Anthropic Data Processing Addendum, section B.1 (Anthropic is the customer's processor), read 24 Dec 2026: https://www.anthropic.com/legal/commercial-terms, https://www.anthropic.com/legal/data-processing-addendum |
| Privacy 5: "We do not send Customer Data to any other AI model provider" | YOM `packages/agents/src/llm/client.ts` is the only file that calls a model; Workers AI binding removed (`packages/agents/wrangler.toml`; `test/wording.test.ts` "no Workers AI left") |
| `/subprocessors`: Anthropic, PBC; purpose; data; "United States and other countries" | Contracting entity outside the EEA, Switzerland and the UK is Anthropic, PBC (Commercial Terms preamble); the API routes inference globally by default and the DPA names no fixed country (transfers under SCC Modules 2/3, DPA section I and Schedule 3) |
| `/subprocessors`: Cloudflare row no longer lists AI inference | YOM `packages/agents/wrangler.toml` has no `[ai]` binding |
| `/subprocessors` "Recent changes": dates, "only for customers who have switched those features on", "No customer had the AI features switched on when this notice was published" | YOM `packages/shared/src/ai/limits.ts` `aiAccess`; plan gating `requireAi` in `packages/api/src/routes/agents.ts`; production checked on the publish day |

Not changed: Terms section 14 already covers "AI-generated outputs" in the warranty disclaimer; the DPA
lists sub-processors by reference to `/subprocessors`; EU and UK transfers to Anthropic fall under the
SCCs already described in DPA section 11 and privacy section 15.

## 2026-10-27 update: Aapastech OÜ for the EU and the UK (counsel v2.0)

Source: `COUNSEL-DETERMINATIONS.md` v2.0 (§1, §8 E1 to E8) and `PUBLISH-KIT.md` v2.0 (K1 v2.0, billing
agent sentence, governing law, K2 v2.0, K6-EU v2.0), owner decision of 27 October 2026.

| Statement (page) | Source |
|---|---|
| Three-entity block, verbatim (all legal pages, `/subprocessors`, `/grievance`) | K1 v2.0 |
| One-sentence summary (footer, about lead) and the about "Company details" rows | K1 v2.0, shortened; E4 (OÜ name, address, registry code and VAT shown on the site) |
| Hindi summary on `/grievance/hi` | Claude's translation of the K1 summary; the kit has no Hindi K1. English prevails |
| Terms §5: "Card payments from customers outside India are currently collected by 14818032 Canada Inc. ..." | K1 v2.0 billing agent sentence (Tyashin and YOM line); determinations §1 billing reality |
| Terms §20: India / Estonia and Harju County Court for the EU and UK, with mandatory consumer law kept / Ontario | K1 v2.0 governing law, verbatim. The India arbitration clause from 2026-10-26 is removed (the kit keeps arbitration only in Thridify's Platform Terms) |
| Terms §6, privacy §5, Intent Addendum intro and scope: YOM Intent not offered to customers of Aapastech OÜ (EU and UK); EEA, UK, Swiss and Quebec end users stay excluded | E8; G38 |
| Privacy §15: K6-EU v2.0 verbatim; Canada on adequacy; India and US under SCCs with the UK Addendum or DPF | K6-EU v2.0; E1 |
| Privacy §15: "Its representative in the United Kingdom will be named here once appointed" | E7 (UK representative owed, T-0563); E3 (no EU representative needed) |
| Privacy §15: Switzerland falls under 14818032 Canada Inc. | K1 v2.0 (Switzerland is "everywhere else") |
| DPA §1: Aapastech OÜ is the processor for EU and UK customers; the DPA is the Art. 28 contract | E2 |
| DPA §4: EU and UK customers' ePrivacy consent before device storage | E6 (customer duty in the DPA) |
| DPA §6, `/subprocessors`: Aapastech Private Limited and 14818032 Canada Inc. are each other's sub-processors and both are Aapastech OÜ's; OÜ listed as the EU/UK contracting party; Canada Inc. collects EU/UK card payments as OÜ's billing agent | Determinations §1 ("each lists the others as sub-processors where they actually process"); K6-EU ("our group companies operate the services for Aapastech OÜ") |
| DPA §11: OÜ's transfers to Canada on adequacy (Decision 2002/2/EC; UK adequacy regulations); to India and non-adequate countries under SCCs Module 3 plus the UK Addendum | E2. Module 2 dropped: EU and UK customers now contract with an EU company. SCC clauses 17/18 now choose Estonia (27 Oct) |
| DPA Annex 1: OÜ as processor for EU and UK customers | E2 |
| `/grievance`: EU (AKI or own authority), UK (ICO) bullet; "Shikha Gupta is also the privacy contact for Aapastech OÜ" | K2 v2.0, verbatim |
| `/grievance/hi`: EU/UK and Canada bullets in Hindi | Claude's translation of the K2 v2.0 bullets (the kit's K3 Hindi has neither) |
| DPA §7 security list | Unchanged: the verified list restored by the coordinator in c3abeb4 |
| Privacy §12 security logs: "We are extending security log retention to 180 days across all systems by 31 December 2026, as Indian cyber security rules require." | Kept from 2026-10-26 instead of K6 v2.0's "security logs for 180 days ... (we are extending this to every system by 31 December 2026)", because no YOM system keeps security logs for 180 days yet (Cloudflare Logpush jobs not created; memory `certin-logs-takedown`). Hosting-log ("days to weeks") and consent-receipt (project retention) statements unchanged |

## 2026-10-26 update: regional entities, India, grievance pages, YOM Intent Addendum

Source of the positions: in-house counsel determinations v1.0 of 26 October 2026 and the shared
wording in `~/Documents/Claude-Workspace/yom-legal-pack/` (`COUNSEL-DETERMINATIONS.md`,
`PUBLISH-KIT.md`, `01-yom-intent-dpa-addendum.md`, `04-aggregate-data-clause.md`,
`11-intra-group-data-agreement.md`). Claude acted as counsel on the user's instruction; no
enrolled advocate has reviewed it. Kit text (K1 to K9) is used verbatim except for `{Brand}` = YOM,
capitalised defined terms (Terms, Fees) and the K1 payment line turned into a sentence.

| Statement (page) | Source |
|---|---|
| Two entities: Aapastech Private Limited contracts and is data fiduciary in India; 14818032 Canada Inc. everywhere else; each the other's sub-processor (all legal pages via `EntityBlock`, `/subprocessors`, DPA §6) | Determination A1 and §1; kit K1; file 11 |
| Razorpay customers deal with Aapastech Private Limited, Stripe customers with 14818032 Canada Inc. | Kit K1 note; file 01 question 6 (Razorpay seller of record); memory `yom-stripe-canada` |
| Shikha Gupta is Grievance Officer (India), Privacy Officer (Canada), Quebec person in charge; contact@aapastech.com; +91 96677 47082, +1 437 800 0190 (`OfficerBlock`, privacy §1, §13, §18, `/grievance`) | Determination A2 and §1; kit facts block |
| `/grievance` text, timelines (24 h acknowledgement, 7 days, 36 h, 2 h, one month), GAC appeal, Board, OPC and CAI line | Kit K2; IT Rules 2021 r.3(2), 3A as summarised in determinations §2 |
| `/grievance/hi` text | Kit K3, verbatim; English prevails |
| Terms §6 aggregated data: k ≥ 100 people, ≥ 5 customers, ≤ 25% each, data ≥ 30 days old, no prices or forward-looking figures, no Shopify-sourced data, Quebec excluded | File 04 Insertion 3 plus kit K8 settled rules (G33) |
| Terms §6: no profiles or advertising except when the customer turns on YOM Intent, under the Intent Addendum | File 01 consequential edit 1, file 04 Insertion 3 (cooperative reference dropped: that addendum is unpublished, Phase 2) |
| Terms §8 YOM short form of the user rules | Kit K4 |
| Terms §19 changes: 30 days' notice, refund of prepaid Fees | Kit K7 (stronger than the old clause, which had no refund and a new-features carve-out) |
| Terms §20: India = Indian law, sole arbitrator, seat New Delhi, English, Delhi courts; elsewhere Ontario law and Toronto courts | Determination A5 |
| Privacy §5 Intent paragraph (first two sentences verbatim) | File 01 consequential edit 4 |
| Privacy §12 India: rights, retention, transfers, security, Board | Kit K6 v1.1, verbatim, except the security-log sentence (next row) |
| Sealed copy in the future tense ("From 13 May 2027 Indian law will also require ...") in privacy §9 and §12, DPA §13, Intent 8.4 | Determination C13 (Rule 8 commences May 2027); kit K6 v1.1 |
| "We are extending security log retention to 180 days across all systems by 31 December 2026, as Indian cyber security rules require." (privacy §12) | Coordinator wording 2026-10-26, replacing K6's "at least 180 days", which is not true today; CERT-In Direction (iv); determinations §6 task due 31 Dec 2026. Privacy §9 keeps "days to weeks" for hosting-provider logs |
| Consent receipts kept for the project's retention period, like other events (privacy §5, Intent 8.5, Annex 1) | What the code does: `docs/consent.md` ("Receipts follow the project's retention like other exact events"). Determination C14's 3-year rule is not promised until it is built |
| Intent excluded for EEA, UK, Switzerland and Quebec (privacy §5, Intent definitions, 12, Annex 1) | Determination G38 (Switzerland added 26 Oct 2026), E23 |
| Aapastech Private Limited is shown with its registered office only (K1 block, terms §23, privacy §18, DPA Annex 1, `/grievance`, `/grievance/hi`, `/subprocessors`, knowledge graph) | Coordinator correction 2026-11-02: a second address and its GST number came from Thridify's invoice code by mistake and are not the company's (CEO, 7 Oct 2026). Only the registered office is published, with no GSTIN. Hindi label "पंजीकृत कार्यालय" is Claude's translation |
| DPA §7 security measures limited to seven commitments (TLS, encryption at rest by hosting and database providers, need-to-know production access, managed secret stores, security and admin event logging, incident response per §8, backups by database providers) | Coordinator instruction 2026-10-26; replaces the detailed list (no MFA, NTP or tested-restore promise in the DPA). The privacy policy §10 and `/security` still describe MFA availability, which is verified (claims ledger C67) |
| Privacy §14 and DPA §12: Intent audience exports are the one CCPA "third party" exception | Determination D17; 11 CCR §7050(b) |
| DPA §2 adds the DPDP Act 2023, DPDP Rules 2025 and IT Act 2000 to Data Protection Laws | File 01 consequential edit 3 |
| DPA §3 adds "turning on YOM Intent features" to the instructions | File 01 consequential edit 2 |
| DPA §8: notice within 24 hours, so the customer can meet the Board's 72 hours and CERT-In's 6 hours | File 01 clause 9; file 11 §3(f); determinations §2 (CERT-In) |
| DPA §11 and privacy §12: transfers out of India under DPDP §16 | Kit K6; file 11 §4.1 |
| `/subprocessors` group-company rows: engineering, hosting operations, support, billing; India and Canada | Determination A1; file 11 §1 |
| Cloudflare row now names Durable Objects | Already in the evidence row below (`DO`); Intent profile store is a Durable Object (`docs/intent.md` §4 on the Intent branch) |
| Intent Addendum v1.0 (all clauses) | File 01 v0.1 as changed by determinations A1, B6, B7, B12, C13, C14, D17, E23, G37, G38, G39 |
| Schedule 1 (third-party terms) | **Official text** of 11 CCR §7053(a)(1) to (6), CCPA Regulations effective 1 January 2026, CPPA: https://cppa.ca.gov/regulations/pdf/ccpa_statute_eff_20260101.pdf (pages 62 to 63), read 26 Oct 2026. Drift fixed: "only" in para 1; para 3 now "all applicable sections" and the level of protection "required of businesses", plus the Civ. Code §1798.81.5 security example; para 4 "ensure ... in a manner consistent with" and the attestation example; para 6 "after it determines". Cal. Civ. Code §1798.100(d) not re-read |
| Intent 6.1 quote of 11 CCR §7025(c)(1) and 5.3 citation of §7025(c)(6); clause 2.2 paraphrase of §7050(b) | Same CPPA PDF (pages 45 to 46, 59); quotes match the official text |
| No third-party CDN sees visitors' IP addresses, so none is listed (closes claims ledger D7, jsDelivr) | YOM origin/main: `packages/sdk/README.md:268` (script builds served from `yom.aapastech.com/app/cdn/sdk/`), `docs/embed.md:120` ("no third-party CDN"); the only `jsdelivr`/`unpkg` hits are package.json fields in `packages/embed`. Live site 26 Oct 2026: external scripts only from `website-api.tyashin.com` (`server: cloudflare`), covered by the Cloudflare website row |

Intent behaviour the addendum states, checked against `docs/intent.md` and code on
`aapastech/yourownmetrics` branch `feat/intent-4-exports` @ 556b621 (PRs #79 to #82, **unmerged,
undeployed**; worktree `yom-wt-intent`):

| Addendum clause | Evidence on the Intent branch |
|---|---|
| 6.1 scoring needs analytics + personalisation consent; exports need advertising (seen ≤ 180 d), activity ≤ 180 d, no GPC/opt-out/withdrawal on any linked device; scores frozen; explicit-only per export | `docs/intent.md` §4 "Consent on profiles", §8 "Rules every run applies" |
| 6.2 SHA-256 only, raw identifiers rejected (`400`); hashed ids returned only to admin principals; CSV kept 7 days | `docs/intent.md` §3 (lines 110 to 120), §7, §8 table and §10 |
| 6.3 fingerprint and cookieless hashes never identity keys | `docs/intent.md` §3 ("A test pins both") |
| 6.4 and Annex 2 taxonomy nodes | `docs/intent.md` §5 |
| 5.5 health-sector projects cannot export | `docs/intent.md` §2, §8 (`intent.sensitiveSite`) |
| 6.5 minimum 100 people, nothing sent below it | `packages/shared/src/analytics/intent/connectors.ts:30` `MIN_EXPORT_SIZE = 100`; `docs/intent.md` §8 |
| 6.8 export runs recorded; create/update/delete/run audited | `packages/api/src/services/intent-exports.ts` (`intent_export_runs`); `packages/api/src/services/audit-trail.ts:270-283` |
| 7.3 scoring is rule-based (dashboard weights and decay) | `docs/intent.md` §6; determination G37 |
| 8.1 withdrawal erases linked profiles; Meta and Google audiences replaced each run; Klaviyo additive | `docs/intent.md` §4, §8 ("Klaviyo sync is additive"), §9 |
| 8.3 retention 180 days default, 1 to 393 days, never above project retention | `docs/intent.md` §9 |
| 10 access and erasure include Intent profiles | `docs/intent.md` §9 "Data-subject requests" |
| 13 Intent runs on Durable Objects, R2, Queues (no Vectorize, so the draft's mention was dropped) | `docs/intent.md` §4, §8; `git grep -i vectorize` finds nothing |

### Promised on the pages but not built yet (must be true before anyone enables Intent)

The legal hold in memory `yom-intent-phase1` stays: **do not set `intent.enabled` for any project**
until each item below is built or the clause is changed.

1. **Excluded Regions (Intent 6.7, privacy §5):** no code on the Intent branch drops EEA, UK, Swiss
   or Quebec (`cf.country` / `cf.regionCode = QC`) events from profiles, scores or exports.
2. **Sealed copy for India (privacy §12, DPA §13, Intent 8.4):** now stated in the future tense
   (from 13 May 2027); still to build before then (T-0378, due 30 Apr 2027; `docs/intent.md` §9).
3. **Security logs to 180 days by 31 Dec 2026 (privacy §12):** stated as work in progress; the
   CERT-In log task must land by that date.
4. **Consent receipts:** exist only with the Consent SDK (PR #66) and the Intent branch; the pages
   describe them only inside the YOM Intent paragraph and addendum.
5. **Profiles deleted within 30 days of a written request after Intent is turned off (Intent 8.2):**
   manual ops step; turning Intent off keeps stored profiles until retention (`docs/intent.md` §2).
   Deleting audiences YOM created in a Destination Account is also manual.
6. **24-hour breach notice (DPA §8):** an operational commitment; needs the incident runbook
   (determinations §6).
7. **Correction of a Profile within 10 business days (Intent 10):** manual; no correction tool.

### Changed from the v0.1 draft to stay accurate (not in the counsel brief)

- Clause 2/11: YOM is a CCPA third party for Audience Exports only (D17); service provider otherwise.
- Clause 5.2A (now 5.3): the draft promised the Consent SDK would show the GPC-honoured message
  ("not built"); the page now makes it the customer's job.
- Clause 6.7 (now 6.8): the draft's "24 months in the dashboard" is not what the code keeps (last 20
  runs per export, deleted with the export); the page states what is recorded, not for how long.
- Clause 8.1: the draft's "removes ... within 7 days" is not what the code does (Meta and Google
  replaced on each run, Klaviyo additive, runs can be manual); the page states the real behaviour.
- Clause 8.2: the draft's automatic deletion within 30 days of turning Intent off became "on written
  request", because the code keeps profiles until retention.
- Clause 12 (Quebec mandate) and the EEA/UK consent bullet were replaced by the exclusion (E23, G38).
- Clause 7.3 (Shopify merchant consent to fitted weights) replaced by the rule-based statement (G37).
- Annex 1: location is "country" (the profile row stores country, not city); "price band" dropped
  (not found in the profile store).
- References to YOM Network and the Data Cooperative Addendum dropped (Phase 2, unpublished).

## Where each data-handling statement comes from

Verified against `yourownmetrics` **origin/main @ 426b341** (2026-10-23 20:08 UTC). Local `main`
in that checkout is stale; always check `origin/main`.

| Statement | Evidence |
|---|---|
| SDK sets no cookies; requests use `credentials: 'omit'` | `packages/sdk/src/core/transport.ts:58,103` |
| No persistent id / no storage writes until consent `granted`; server forces visitor/user empty otherwise | `packages/sdk/src/core/client.ts` (consent default `unknown`, storage gated); `packages/shared/src/analytics/normalize.ts` |
| Local-storage keys `yom_visitor`, `yom_session` (30 min), `yom_consent`, `yom_fp` (consent + `crossSiteIdentity` only) | `packages/sdk/src/core/client.ts`, `fingerprint.ts`, `constants.ts` |
| Withdrawal removes visitor/session/consent (not `yom_fp`, so the cookie page doesn't claim it) | `client.ts:504-506` |
| DNT/GPC = denied by default; per-project cookieless/drop/ignore | `client.ts`, `normalize.ts`, `config.ts` |
| Query strings stripped, referrer → host, click ids presence-only; PII-like params scrubbed on browser events only | `normalize.ts` (`cleanPath`, `cleanHost`, scrub), `client.ts` |
| IP not stored in event records; used for geo (`request.cf`), optional daily hash, legacy v1 hash | `packages/ingest/src/v2.ts`, `packages/ingest/src/index.ts` (v1 still live) |
| Meta `_fbp`/`_fbc` read, never set, marketing consent only | `packages/sdk/src/core/forwarders.ts:100-125` |
| Ad-platform forwarding (Meta CAPI, GA4 MP) requires marketing consent and no GPC | `packages/pipeline/src/ad-delivery.ts`, `packages/shared/src/analytics/destinations.ts` (`suppressed_consent`) |
| Dashboard local storage `yom_token`, `yom_user`, `yom_tenant`, `yom_selected_project`; cleared on sign-out (except project) | `packages/dashboard/src/modules/auth/authSlice.ts`, `app/projectSlice.ts` |
| Sub-processors: Cloudflare (Workers, Pages, D1, R2, KV, Queues, DO, Analytics Engine), Anthropic (optional AI features; see the 2026-12-26 update), Resend, Stripe, Razorpay (IN), Google sign-in, Slack (internal alerts) | `packages/*/wrangler.toml`; `packages/shared/src/utils/email-service.ts`; `packages/api/src/services/{stripe,razorpay}-provider.ts`; `packages/api/src/routes/auth.ts` (tokeninfo); `packages/api/src/index.ts` (Slack). No Anthropic/OpenAI/Sentry found. |
| Website contact form → Tyashin (Cloudflare + MongoDB Atlas, email via SendGrid or Resend by env) | `tyashin-platform/aapastech-backend/src/routes/contact.ts`, `src/lib/email.ts`, `ARCHITECTURE.md` |
| Security measures: bcrypt passwords, hashed API keys, AES-GCM for secrets/destination credentials, RBAC owner/admin/analyst/viewer, TOTP MFA, per-tenant D1, rate limits, HMAC webhooks, audit log writer | `packages/shared/src/utils/index.ts`, `analytics/crypto.ts`, `api/src/middleware/auth.ts`, `api/src/routes/mfa.ts`, `api/src/routes/v2/audit.ts`, `api/wrangler.toml` |

## Wording chosen to stay true despite engineering gaps

First listed 2026-10-23. Status re-checked 2026-10-26 against YOM prod (main 75fa6b2, PRs #56 #57
#58 #61 #62) and the claims ledger; wording tightened the same day where the gap is closed.

| # | Gap (2026-10-23) | Status 2026-10-26 | Wording now |
|---|---|---|---|
| 1 | Legacy v1 endpoints: no consent/DNT/GPC, no scrubbing | v1 applies GPC/DNT, path-only URLs, PII scrubbing, never keeps a fingerprint (C17, VERIFIED-IN-PROD). Still no consent signal: an old SDK keeps its own visitor id when no GPC/DNT is set (`ingest/src/v1-privacy.ts`, cookieless only on `denied`) | Privacy §5 keeps "with the current SDK and ingest API" for the no-persistent-id promise and adds a v1 bullet saying exactly what v1 does and doesn't do |
| 2 | Archive never purged; hard delete and project delete leave data | Deletion lifecycle live (C80): close / delete → collection stops → 30-day grace (restorable) → automated purge of every store → certificate. Coordinator decision: raw archive kept for the life of the project, so retention never purges it (C43) | Privacy §9, Terms §17, DPA §13: 30-day grace, automatic deletion, 180-day cap kept as the outer promise; project deletion deletes its data; event records/reports follow plan retention, raw archive for the life of the project. /security adds the purge bullet |
| 3 | Retention numbers disagree | One constant since YOM #55 (Free 180, PAYG 395 default / 1,825 max); site copy matches | Legal pages still say "plan and settings" (no numbers in legal text on purpose) |
| 4 | Webhooks / warehouse exports not consent-gated | By design | Unchanged |
| 5 | MFA TOTP secret plaintext | Sealed with AES-GCM, existing rows re-sealed (C83, VERIFIED-IN-PROD) | Privacy §10, DPA §7, /security now say MFA secrets are encrypted at rest; recovery codes hashed |
| 6 | Backup job targets staging DB | Fixed (YOM #56); first prod run 2026-10-27 00:00:39Z, platform + analytics-0 ok (C82 VERIFIED-IN-PROD) | Added 2026-10-28: Privacy §9 "daily, each backup kept 30 days"; DPA §7 Backups bullet. Still no restore-time (RPO/RTO) promise |
| 7 | No data-subject tooling | Access + erasure by visitor id, user id or email hash, dashboard + API (C81); Analytics Engine rows suppressed by tombstone until they expire at 90 days | DPA §9 describes the controls and the 90-day analytics-engine exception; reasonable-cost clause kept for help beyond them. /security adds a bullet |
| 8 | No self-service account deletion | Owner "Close organisation" in dashboard settings, restore within 30 days (#61) | Terms §17 names the control and the 30-day restore |

## Open points from the 2026-10-26 and 2026-10-27 updates

- The Terms liability floor is still CAD $100 for free accounts, including Indian and EU/UK ones.
- SCC clauses 17 and 18 choose Estonian law and courts (27 Oct 2026, counsel), matching the intra-group agreement (file 11 §4.2) now that Aapastech OÜ is the EU/UK exporter.
- Aapastech OÜ's register standing (annual reports, beneficial owners, deletion notice; T-0538)
  and the UK representative (T-0563) are owner tasks the pages depend on.
- EU/UK card payments are collected by 14818032 Canada Inc. as billing agent; OÜ invoicing and
  EU VAT/OSS alignment is T-0564.
- Full Hindi versions of the policies are due 31 Dec 2026 (determination B10); only the grievance page
  is in Hindi today.

## Ask a lawyer first (non-blocking)

- Quebec: Charter of the French Language (Bill 96) requires adhesion contracts to be offered in
  French before an English version is agreed; the English-language clause alone may not suffice
  for Quebec customers. Consider a French version of the Terms/DPA/Privacy.
- Enforceability of the CAD $100 free-plan cap and the one-year limitation period in Ontario.
- Whether to add an arbitration clause (kept out for simplicity).
- SCC module selection settled (Module 3; clauses 17/18 Estonia). Open: Swiss FADP wording.
- Law 25: privacy-impact assessment for transfers outside Quebec (we state we assess them; make
  sure that process exists), and the confidentiality-incident register.
- CCPA service-provider language vs. AI processing of aggregated customer data (Anthropic since the 2026-12-26 update; its DPA makes it a service provider that does not sell or share).

## 27 October 2026 (billing, owner statement)

- Owner statement: each regional company bills and collects payment from its own customers (India: Aapastech Private Limited; EU and UK: Aapastech OÜ; elsewhere: 14818032 Canada Inc.). Terms §5 and /subprocessors no longer describe a billing agent. Code gap: `packages/shared/src/utils/invoice.ts` still names 14818032 Canada Inc. as seller on every Stripe invoice (backlog).
