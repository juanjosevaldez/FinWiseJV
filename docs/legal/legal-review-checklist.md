# Legal review checklist — DRAFT

> **Not legal advice.** A checklist of questions for the PO and a qualified attorney, based on [doc 10](../10-security-and-compliance.md). PO decision D13 (2026-12-12): FinWise starts as an **educational prototype**; **broader public use involving real customer financial data is deferred** until every item marked **Before broader use** is done. Owner: the PO. Sentinel tracks status.

## A. Before the prototype is published (any public URL)

- [ ] Footer and onboarding disclaimers shown ([financial-disclaimer.md](financial-disclaimer.md)).
- [ ] "Educational prototype" label visible; demo mode available without registration.
- [ ] Health Score "not a credit score" notice on the score screen.
- [ ] FRED attribution and notice exactly as FRED's terms require; Frankfurter attribution if its terms ask for one.
- [ ] Privacy policy and terms of use published as drafts marked "prototype", with true statements only (Sentinel verifies against the shipped code).
- [ ] Private vulnerability reporting enabled on GitHub so `SECURITY.md` works.
- [ ] No analytics, ads or trackers; no AI service receives user data.
- [ ] Google sign-in requests only `openid`, `email`, `profile` (no sensitive scopes).
- [ ] Data export and account deletion work.

## B. Before broader use (real customer financial data, open sign-ups, promotion)

- [ ] **Applicability review by counsel**: FTC Act §5; GLBA Privacy and Safeguards Rules for a non-custodial, manual-entry tool; Investment Advisers Act publisher exclusion; FCRA wording; CFPB §1033 (only if bank connections are ever considered).
- [ ] **Operator identity**: who operates FinWise (individual or entity), contact details, governing law and venue.
- [x] **Minimum age**: **18+** (PO decision D16). Counsel to confirm the age-confirmation wording.
- [x] **Regions served**: **United States first, USD default** (PO decision D17). Before adding any region (EU/UK GDPR, Brazil LGPD, Portugal/Spain, others), repeat this review for it.
- [ ] **State privacy laws** (e.g., CCPA/CPRA): thresholds and notices.
- [ ] **Vendor terms and data processing**: Netlify, Supabase, Google; database region; data-processing agreements if required.
- [ ] **Security program** (Safeguards-style): named security owner, risk assessment, MFA on all admin accounts, incident response plan, vendor oversight, backup policy (manual, see [supabase-backup-recovery.md](../ops/supabase-backup-recovery.md)).
- [ ] **Google OAuth brand verification** (free) so the consent screen shows the FinWise name and logo; privacy policy and terms URLs on the consent screen.
- [ ] **Accessibility statement** (WCAG 2.2 AA target).
- [ ] **Translations** of legal texts reviewed for ES and PT.
- [ ] Final texts approved by the PO and published with effective dates.

## C. Cost guard

Legal review must not create costs (zero-cost policy). PO decision D15 (2026-12-12): explore **free university resources or legal clinics** at a later stage; **paid legal services are not authorized**.
