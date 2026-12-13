# Kryptis on Vercel

Needs a Vercel account. Vercel has no drag-and-drop upload, so use one of:

## A) CLI (fastest)
  npm i -g vercel
  vercel login
  vercel --prod        (run inside this folder; accept defaults)

## B) GitHub
Push this folder to a GitHub repo, then Vercel > Add New > Project > Import it.

## Enable AI ticket reading
Vercel dashboard > your project > Settings > Environment Variables, add:
  ANTHROPIC_API_KEY   key from console.anthropic.com
  ACCESS_CODE         any code you choose (the app asks for it once)
Then redeploy (vercel --prod, or Deployments > Redeploy).

Without ACCESS_CODE anyone with the link can spend your Anthropic credits.
Data is stored only in each user's browser.
