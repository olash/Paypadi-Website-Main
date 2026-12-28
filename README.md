# Paypadi Website 2
Cab Payment App

The site is static: `index.html`, `legal.html`, `site.css`, `site.js`, `fonts/` and `img/`. Vercel deploys `main` to production, so this repository is the source of the live site. Push changes here rather than deploying a local folder with the Vercel CLI, or the next push from GitHub will replace them. `.vercelignore` keeps `assets/` (the old site's images) out of the deployment.

## Pay links from QR codes

The QR stickers in cabs hold `https://paypadi-website-main.vercel.app/pay?u=<driver id>`.

- With Paypadi installed, the phone opens the link straight in the app. iOS checks `.well-known/apple-app-site-association` and Android checks `.well-known/assetlinks.json`.
- Without the app, the phone opens `pay.html` (served at `/pay` by `vercel.json`). It offers the download and an "Open Paypadi" button.

Still to do:

1. **Android:** paste the SHA-256 fingerprint of the Play app signing key into `sha256_cert_fingerprints` in `.well-known/assetlinks.json`. It's in Play Console → Test and release → App integrity → App signing. Add the upload key's fingerprint as well, from `eas credentials -p android`, so internal test builds verify too. Until then, Android opens these links in the browser and the page's "Open Paypadi" button hands over to the app.
2. **iOS:** once the App Store listing is live, set `APP_STORE_URL` near the bottom of `pay.html`.
3. **Domain:** if the domain changes, keep this one serving `/pay` and `.well-known/` too, because stickers already printed point here.
