# Wine Market Price & Drinking Window Finder

A standalone Next.js website for on-demand, source-linked wine market and drinking-window research.

## What this starter does

- Collects wine, vintage, target market, currency, bottle format, condition/provenance notes, and research depth.
- Sends the request to a server-side Next.js route.
- Uses the OpenAI Responses API with its hosted `web_search` tool to research current sources.
- Displays the report and a source register.
- Keeps `OPENAI_API_KEY` on the server; it is never exposed to browser JavaScript.
- Explicitly separates retail asking prices from completed auction transactions and asks the model not to fabricate prices or scores.

## Important limitations before public launch

This is a working starter, not a professional valuation platform or licensed wine-price database. Search coverage varies by region and source accessibility. The model may fail to locate private auction databases, merchant inventory behind logins, or reliable completed-sale records. Treat the result as research, not an appraisal or guaranteed sale price.

The first version does not include user accounts, saved cellar inventory, historical price charts, payments, a dedicated database, or robust distributed rate limiting. Before promoting it widely, add a persistent rate limiter (for example, Upstash Redis), bot protection (for example, Cloudflare Turnstile), usage limits, privacy/terms pages, and monitoring. Do not promise a valuation service until you have validated data quality and legal rights to any commercial price feeds.

## Requirements

- Node.js 20.9 or newer
- An OpenAI API account with API billing enabled and an API key
- A GitHub account
- A Vercel account

## Run locally

1. Unzip the project.
2. Open a terminal in the `wine-market-finder` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env.local`.
5. Add your OpenAI API key to `.env.local`:

   ```bash
   OPENAI_API_KEY=your_key_here
   OPENAI_MODEL=gpt-6.2-astra
   ```

   Keep this key private. Do not put it in client-side code and do not use a `NEXT_PUBLIC_` prefix.

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Visit http://localhost:3000 and run a test search.

If your API account does not have access to the default model, change `OPENAI_MODEL` to a model available to your account that supports the Responses API web search tool.

## Publish on the internet (recommended: Vercel)

1. Create a GitHub account if you do not already have one.
2. In GitHub, create a **new private repository** named `wine-market-finder`.
3. Upload the contents of this unzipped project folder to the repository (upload the files inside the folder, not the ZIP file).
4. Create a Vercel account at https://vercel.com using the same GitHub login.
5. In Vercel, choose **Add New → Project**, import the `wine-market-finder` repository, and keep the detected Next.js settings.
6. Before deploying, open **Environment Variables** in the project setup and add:
   - Name: `OPENAI_API_KEY`
   - Value: your OpenAI API key
   - Environments: Production, Preview, and Development (as appropriate)
   Optionally add `OPENAI_MODEL` with value `gpt-6.2-astra`.
7. Click **Deploy**. Vercel will build the project and provide a public `*.vercel.app` address.
8. Test the public site with a wine and vintage. Check that citations open and that the report distinguishes asking prices from realized sales.
9. For later updates, upload/commit changes to GitHub; Vercel will automatically redeploy.

Official guides:
- Vercel + Next.js: https://vercel.com/docs/frameworks/full-stack/nextjs
- Next.js deployment: https://nextjs.org/docs/app/getting-started/deploying
- OpenAI web search API: https://developers.openai.com/api/docs/guides/tools-web-search
- OpenAI API keys: https://platform.openai.com/api-keys

## Add a custom domain later

1. Buy a domain from a registrar (for example, a domain registrar of your choice).
2. In Vercel, open your project → **Settings → Domains**.
3. Add the domain and follow the DNS records Vercel provides.
4. Wait for DNS verification and HTTPS provisioning. Vercel will show when the domain is configured.

You can publish on the temporary Vercel address first; you do not need to buy a domain before testing.

## Suggested next production upgrades

- Persistent per-IP rate limits and bot protection to prevent unexpected API spend.
- Database-backed saved searches and cellar inventory (Supabase or another managed Postgres provider).
- A licensed market-data source for repeatable price history and completed auction data.
- Structured output with independently validated numeric observations and explicit source dates.
- User accounts, exportable reports, privacy policy, terms, and a clear valuation disclaimer.
- Analytics and error monitoring.

## Troubleshooting

- **“OPENAI_API_KEY not configured”**: Add the variable in Vercel project settings and redeploy.
- **Model not found / access denied**: Set `OPENAI_MODEL` to a model enabled for your API account that supports Responses API web search.
- **Research request failed / timeout**: Retry with Standard depth; check Vercel function logs and your OpenAI API usage/billing.
- **Build fails**: Confirm Node.js 20.9+ and inspect the Vercel build log.
