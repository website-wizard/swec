# SWEC website concept

An independent, responsive redesign by Website Wizard, inspired by public information at https://www.swec.org/. Not affiliated with or endorsed by Southwest Electric Cooperative.

## Pages

- Home: real power-line photography, quick actions, cooperative overview and expandable office details.
- Billing: fictional balance, partial/full sample payments, review dialog, simulated decline, downloadable sample receipts.
- Outages: fictional outage tickets, duplicate protection, status progression, open/resolved filters.
- Member services: program summaries and searchable official resource directory.
- About & contact: cooperative history, local offices and official contact details.

## Run locally

Requires Node.js 20 or newer. No dependencies or build step.

```sh
npm start
npm test
```

Open http://127.0.0.1:4174. Serve over HTTP; JavaScript modules do not run correctly when HTML is opened directly from disk.

## Publish

GitHub Pages: deploy the `main` branch, `/ (root)` directory. Relative links support the `/swec/` project path. No Jekyll processing is required.

## Demo boundaries

No authentication, backend, payment processor, live utility data, or crew dispatch is connected. The sample account starts with a fictional $142.85 balance. All methods and locations are predefined fictional examples; card numbers and bank credentials are never collected. Only outage tickets use localStorage. Billing resets on reload or return, including browser history restoration. Use the sample credentials displayed in Demo Mode. No multi-user synchronization is provided. Private browsing or storage restrictions may prevent persistence. Use “Reset demo data” in the footer to clear sample data.

Ticket status changes are manually triggered for demonstration. Never use this site to report an actual outage or make an actual payment. Official channels are linked prominently.

The design uses licensed Unsplash hero photography, local CSS and JavaScript, system fonts, keyboard-accessible controls, native confirmation dialogs, and reduced-motion support. No analytics. The hero photograph is loaded from images.unsplash.com.

Public information is summarized, with detailed official materials linked instead of copied. See [SOURCES.md](SOURCES.md). Rates, program eligibility, and office availability must be verified with SWEC.
