# AgroDirect Enterprise (foundation build)

Next.js 14 + TypeScript + Tailwind + Prisma/PostgreSQL. **This is a first slice, not the finished platform** — see "Status".

## Run it
```bash
cp .env.example .env          # set SESSION_SECRET and FIELD_ENCRYPTION_KEY
docker compose up -d db       # or point DATABASE_URL at your own Postgres
npm install
npx prisma migrate dev --name init
npm run db:seed               # DEMO data only
npm run dev                   # http://localhost:3000
npm test
```
Demo logins (password `Demo@12345`): `admin@`, `corporate@`, `procurement@`, `logistics@`, `warehouse@`, `finance@`, `coordinator@` + `demo.agrodirect.local`.
Generate a key: `openssl rand -hex 32`.

## Status
Built (not yet executed in the authoring environment — expect small fixes on first run):
- Full Prisma schema for farmers, villages, mediators, facilities, vehicles, plans, offers, trips, weighment/quality, mediator purchases, payments, expenses, tickets
- Signed-cookie auth, role permissions (`src/lib/rbac.ts`), route guard middleware, village scoping for coordinators
- Farmer module (list/search/filter/register, consent, AES-256-GCM encrypted bank reference, masked mobile for unauthorised roles)
- Village module with demo (non-live) collection-point map
- Dashboard KPIs and charts from DB records, finance figures hidden from non-finance roles
- Direct-vs-mediator landed-cost model with tests (`src/lib/costing.ts`)

Not built yet: procurement plan CRUD and approval, offers (spec Section 8 step 2 onward), trips/vehicle assignment UI, weighment & quality forms, payments/finance screens, warehouse stock, wheat flour / paddy rice-milling flows, farmer portal, file uploads, statements, integration tests, village add/edit UI.
The source spec ended mid-way through Section 8 (Step 3), so nothing past that point was specified.
