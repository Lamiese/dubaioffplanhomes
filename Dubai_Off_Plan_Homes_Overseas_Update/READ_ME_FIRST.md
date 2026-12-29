# Dubai Off Plan Homes — overseas buyer positioning update
Prepared 29 December 2026 for review. NOT deployed.

## What this package does
- Keeps the existing project catalogue, domain, brand styling, and existing URLs.
- Changes the homepage and About page to address overseas buyers, starting with the UK: meaningful cash commitments, payment milestones, developer track record and the risks as well as benefits.
- Adds an interactive budget finder for GBP, USD, EUR and AED. It is free to use without lead capture. It models booking, fees, construction, handover and a conditional initial-cash ceiling; it is not a mortgage approval or financial advice.
- Updates the existing payment plan guide with sourced guidance on cash commitments, the 50% mortgage LTV cap for off-plan lending and sample payment schedules. Adds a separate FAQ/guide about developer-paid agent commission and possible exceptions.
- Links the new resources from existing high-intent guides, the homepage and blog; adds two sitemap URLs. No change to the existing Formspree destination or GA/GSC setup. No ads, subscriptions or additional paid services.
- The visitor can explicitly choose to continue to the existing enquiry form; the budget summary is held in sessionStorage for up to ten minutes and transferred to editable notes when the form opens. It is not placed in the URL or submitted automatically. The contact form still requires name, email and telephone and a deliberate submission.

## Before publishing — regulatory and factual review REQUIRED
This is a proposed update, not legal clearance. The existing site contains project promotion and lead collection, and the revised copy still introduces prospective customers to a real estate agent. Calling it a catalogue or information service does not remove any licensing or advertising obligations.

Confirm with the properly licensed Dubai brokerage/its compliance team and, as necessary, Dubai Land Department (DLD):
1. The site operator's marketing licence/permissions, the permitted referral and lead-sharing arrangement, and whether any activity or commercial compensation requires additional approval.
2. The actual licensed agent/brokerage receiving enquiries and their consent to the public statements. Confirm and complete existing site-config.js compliance fields (agent name, BRN, brokerage and ORN as required), current per-project Trakheesi advertising permits/Madmoun information and any mandatory operator disclosures. The existing fields were blank; this package does not fill them or suppress their display. If disclosures are legally required, they must appear; the personal privacy preference does not override them.
3. Whether the existing advertisements, listings, project pricing, brochure claims, the enquiry form, and privacy policy meet all requirements. This update is not a full site-wide or legal review. The site must not describe itself as a brokerage or a provider of investment advice if it is not licensed for this.
4. Validate the user-stated British perspective and 12 years residing in Dubai. No personal names or portraits are added to promotional copy. The package deliberately does not claim that the site itself has been a licensed brokerage or operating in business for 12 years.
5. Review the privacy disclosures, including the genuine recipient/controller, and confirm whether commercial arrangements require disclosure. The calculator's rates, fees and payment schedules are labelled illustrative; no actual lender, developer, discount, availability or return is promised.

Useful official references:
- UAE Central Bank mortgage lending ratio rules: https://rulebook.centralbank.ae/en/rulebook/article-3-important-ratios
- DLD initial sale registration: https://dubailand.gov.ae/en/eservices/request-to-register-the-initial-sale/
- DLD real estate advertising permit service: https://dubailand.gov.ae/en/eservices/request-for-real-estate-advertisement-permit/

## Upload instructions (only after clearance)
1. This was prepared from repository Lamiese/dubaioffplanhomes main at commit 71cd98d3a3aac717192e90e9e2c31cb7433ac2db. If the GitHub repository has changed since that revision, DO NOT blindly replace files; review/merge the changes first. 
2. Extract the ZIP. Open UPLOAD_THESE_FILES. In the repository's root on GitHub, use Add file > Upload files. Drag the 15 files INSIDE that folder into the repository root (not the folder itself, not the ZIP, not this readme).
3. Prefer a new branch for review, then merge after clearance/testing. The included patch is an alternative for a Git user; do not upload the patch to the website.
4. Once deployed on the usual host, open the homepage and the calculator on your phone. Try entering a sample budget and confirm that Continue to Property Enquiry opens the contact form with editable notes. Check project and brochure links. Never submit a fake buyer lead. Test actual submission only with explicit consent and label it a test.
5. In Google Search Console, inspect the new calculator, new commission guide and updated payment plan guide; request indexing and ensure sitemap.xml is still submitted. Check impressions, relevant queries, CTR and legitimate form submissions weekly; rankings/lead timing are not guaranteed.

## Checks completed
- JavaScript syntax and calculation tests; input handling and opt-in prefill simulation passed.
- Parse checks: all 12 updated/new HTML pages have one H1 and an existing/new canonical in the 105-URL sitemap. JSON-LD parses; all 103 existing URLs retained. New guide and budget links checked.
- No real enquiry was sent.
- Real browser/mobile visual QA could not be completed here because the browser executable is unavailable. The CSS uses responsive breakpoints; visual and actual form flow checks remain necessary in the deployment preview.
