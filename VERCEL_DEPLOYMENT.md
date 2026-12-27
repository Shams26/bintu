# Vercel deployment

## Deploy

1. Push this project to a Git provider and import the repository in Vercel.
2. Keep the detected framework as **Next.js**. The build command is `npm run build` and the output directory should remain the default.
3. Add these environment variables in Vercel under **Project Settings → Environment Variables** for Production, Preview, and Development as needed:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

   Use the values from the Supabase project API settings. The service-role key must only be configured as a server-side Vercel variable; never expose it to the browser or commit it to the repository.

4. Deploy, then add the deployed Vercel URL to Supabase **Authentication → URL Configuration** as the Site URL. Add the callback URL below as an allowed redirect URL:

   `https://your-domain.com/auth/callback`

5. If using a custom domain, set it as the canonical Site URL in Supabase and redeploy. The app automatically uses Vercel's production URL for metadata when `VERCEL_PROJECT_PRODUCTION_URL` is available.

## Installable app experience

The app includes a web app manifest, app icons, standalone display mode, and a production service worker. On supported Android/desktop browsers, customers see an **Install app** prompt and the browser asks for installation permission. On iPhone/iPad, the app explains the supported manual flow: **Share → Add to Home Screen → open the new Bint Aliyy icon**.

Installation cannot be forced or made completely invisible: the browser and operating system must show or approve the install action. Once installed, the app opens in a standalone window without the normal browser address bar on supported devices.
