# MAA KALI NFT V2

NFT intelligence workspace for project scoring, giveaway tracking and mint monitoring.

## Current milestone
- Responsive dashboard shell with collapsible sidebar
- Light and dark themes (persisted in local storage)
- Overview cards and project, giveaway, mint and monitoring panels
- Live reads from the existing Supabase schema
- Manual giveaway participation remains user-controlled
- Auto-mint execution is not implemented or enabled

## Requirements
- Node.js 20.9+
- Supabase project with the existing MAA KALI NFT V2 schema

## Environment
Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or browser code.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Notes
The current single-user public/anon data-access model is inherited from the existing Supabase setup. Do not add sensitive wallet or transaction operations to the browser. Put privileged operations behind a trusted server-side boundary before introducing automated minting.
