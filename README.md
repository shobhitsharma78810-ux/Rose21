# Rose21: Phase 1

Vendor registration, admin approval, product listing, and a public shop browse page.
Phases 2 to 4 (cart and orders, riders and delivery, payments) come next.

## 1. Supabase (free)
1. Create a project at https://supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. Authentication > Providers > Email: keep enabled. For quick testing, turn off "Confirm email".
4. Settings > API: copy the Project URL and the `anon` public key.

## 2. Run locally
```bash
cp .env.example .env.local     # paste your URL and anon key
npm install
npm run dev                    # http://localhost:3000
```

## 3. Make yourself admin
Sign up on the site first, then run in the Supabase SQL Editor:
```sql
update profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR-EMAIL');
```

## 4. Try the flow
1. Sign up as a vendor (second email) > Sell roses > submit the form.
2. Add products in My shop.
3. Sign in as admin > Admin > Approve the shop.
4. The shop now appears on the home page.

## 5. Deploy on Vercel (free)
1. Push this folder to a GitHub repo.
2. vercel.com > Add New Project > import the repo.
3. Add the two environment variables from `.env.example`.
4. Deploy, then add `myrose.in` under Settings > Domains.
5. In Supabase > Authentication > URL Configuration, set Site URL to your Vercel or myrose.in URL.

## Notes
- Phase 1 uses email and password login. Phone OTP needs an SMS provider (Twilio or MSG91), so it is planned for a later phase.
- Row Level Security is on for every table. Vendors cannot approve themselves or change their commission.
