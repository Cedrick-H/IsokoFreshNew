# Isoko Fresh - online food store

A complete store: shop, product pages, cart, checkout (cash on delivery), customer accounts,
admin dashboard, and a Supabase database. Built with React, Tailwind CSS and Supabase.

Follow the steps in order. Each one is small.

## 1. Run the website on your computer

1. Install Node.js (the "LTS" version) from https://nodejs.org
2. Open a terminal inside this folder and type:
   ```
   npm install
   npm run dev
   ```
3. Open the address it shows (usually http://localhost:5173).

## 2. Create the database (Supabase, free plan is fine)

1. Go to https://supabase.com, open your project (or create one with **New project**).
2. Open **SQL Editor** > **New query**.
3. Open the file `supabase/schema.sql` from this folder, copy everything, paste it into the editor and click **Run**.
   It creates the tables (products, categories, customers, orders, order_items and more), the security rules (Row Level Security), the image storage and five starter categories.
   You can safely run it again later: it upgrades an older version without deleting data.
4. Open **Project Settings** > **API**. Copy:
   - the **Project URL**
   - the **publishable** key (older projects call it **anon public**)
   Do NOT copy the secret / service_role key into the website.

## 3. Connect the website to the database

1. Open the file named `.env` in this folder (if it does not exist, copy `.env.example` and rename the copy to `.env`).
2. Paste your two values:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
3. **Stop the site (Ctrl+C) and start it again with `npm run dev`.** The site only reads `.env` when it starts.

There is no preview or demo mode any more. If the keys are missing or wrong, the shop shows a clear "cannot reach its database" message instead of fake products.

Your contact details (drickhabby@gmail.com, +250 737 699 012) are already built in. WhatsApp uses the same phone number. To use a different WhatsApp number, set `VITE_WHATSAPP_NUMBER` in `.env`.

## 4. Make yourself the administrator

1. On the website, click the person icon > **Create account** and sign up with your email.
   (If Supabase asks you to confirm your email, click the link in the email first.)
2. In Supabase open **SQL Editor** and run this (use your own email):
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
3. Refresh the website. A **Dashboard** button now appears in the top menu.

Only accounts with the admin role can open the dashboard, and the database itself also refuses admin actions from anyone else.

If Supabase asks for email confirmation when you sign up, either click the link in the email or switch it off under **Authentication > Providers > Email**.

## 5. Add your products

Open **Dashboard > Products > Add product**. Choose a photo (JPG, PNG or WebP, up to 3 MB), set the name, category, price, stock and description.
Use "Old price" to show a discount. Tick "Show as featured" to place it on the homepage.
The photos in your original zip folder are ready to upload here.

## What each part does

| Area | What it does |
|------|--------------|
| Shop | Search, category and price filters, sorting, special offers |
| Product page | Photo, price, stock, quantity picker, related products |
| Cart | Saved in the browser, so it survives a refresh. Quantities limited to available stock |
| Checkout | Validates your details, saves the customer, the order and its items in the database with a unique reference (for example IF-001042). Stock is reduced automatically |
| Account | Customers see their past orders |
| Dashboard | Overview and sales, products, categories, orders (change status), customer messages |

## Good to know

- **Prices cannot be tampered with.** The database recalculates the total from its own prices when an order is placed.
- **Cancelling an order** in the dashboard puts its items back in stock. A cancelled order cannot be changed again.
- **Delivery fee** is 0 by default. To change it, edit `deliveryFee` in `src/lib/config.js` AND `v_delivery` in the `place_order` function in `supabase/schema.sql`.
- **Currency** is RWF. Change `currency` in `src/lib/config.js`.
- **Testimonials** on the homepage come from the `testimonials` table. In Supabase open **Table Editor > testimonials > Insert row** and add real customer reviews. The section stays hidden until you add some.
- **Customers table**: every person who orders is saved (name, email, phone) in `customers`. Admins can view it in Supabase > Table Editor.
- **Newsletter emails** are stored in the `newsletter_subscribers` table (Table Editor). Customers' messages from the Contact page appear in Dashboard > Messages.
- **About page wording** is in `src/pages/About.jsx`. Please edit it so it tells your own story.
- **Email confirmation**: in Supabase > Authentication you can switch email confirmation on or off. When you publish the site, set your website address under Authentication > URL Configuration.

## Putting the website online

Netlify or Vercel are the easiest (both have free plans):

1. Upload this project to GitHub, then connect the repository on Netlify or Vercel.
2. Build command: `npm run build`. Output folder: `dist`.
3. In the host's settings add the same `VITE_...` values you put in `.env` (never upload the `.env` file itself).

## Folder guide

- `supabase/schema.sql` - the whole database and its security rules
- `src/lib/api.js` - every request to the database
- `src/context` - login state, cart, product list, pop-up messages
- `src/components` - Navbar, Footer, ProductCard, forms, admin pieces
- `src/pages` - one file per page; `src/pages/admin` for the dashboard
