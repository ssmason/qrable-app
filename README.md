# Qrable app

Phone app (iPhone and Android) for Qrable clients. **Work in progress** - not in any plan or
menu yet. Expo SDK 58 / React Native, TypeScript, Expo Router (`src/app/`).

Talks to the **Qrable App API** add-on plugin (`web/app/plugins/qrable-app-api` in the
Qrable site; its README explains sign-in and the endpoints).

## Screens

- **Sign in** - username or email and password, or a one-time **pairing code** made on the
  website (Profile → Phone app) - needed for clients with two-step sign-in. The phone keeps a
  refresh token in the Keychain / Keystore (`expo-secure-store`), never the password.
- **Home** - business name, live or not, visits and QR scans (7 / 30 days), view page, undo the
  last change, sign out.
- **Price list** - headings and sections with up/down arrows to move them; add a section or a
  heading (menu); tap a section to add, change (name, price, description, allergens) or remove
  items (hold to remove), or remove the section.
- **Menus** - each heading with an on/off switch (hides that menu on the page).
- **QR & PDF** - the page's QR code; the price-list PDF (whole list A4/A3, or one menu) opens in
  the phone's browser through a 5-minute signed link.
- **Section photo** - take or choose a photo (`expo-image-picker`); it goes into the client's
  Media and onto the section.
- **Help & support** (from Home) - open a ticket, read replies, answer, close. Staff answer in
  wp-admin under Manifest → Support as usual.
- **Signed-in phones** (from Home) - see and sign out other phones.
- **Icon and splash** - white QR mark on Qrable blue (`assets/`; placeholder artwork).

Every change is live at once and can be undone (from the app, the AI assistant or wp-admin).
If the list changed elsewhere in the meantime, the app shows the latest version instead of
overwriting it.

## Run it (free, no developer accounts needed)

1. In the Qrable site: activate the add-on -
   `docker exec qr-code-manager-php-1 vendor/bin/wp plugin activate qrable-app-api --allow-root` -
   then switch the app on for a client: wp-admin → Users → the client → *Phone app*.
2. `npm install`, then `npx expo start`.
3. **iPhone simulator**: press `i` (needs a recent Xcode with an iOS simulator installed).
   **Android emulator**: press `a` (Android Studio). **Your own phone**: install Expo Go and
   scan the QR code - the phone cannot see the Mac's `localhost`, so start with
   `EXPO_PUBLIC_API_SITE=http://<Mac's LAN IP>:5080 npx expo start` (the site must answer on
   that address) or point it at an HTTPS tunnel.
4. Sign in with a demo client (e.g. `dailygrind`; demo password in the site's `CLAUDE.md`).

The API address defaults to `http://localhost:5080` (iOS simulator) or `http://10.0.2.2:5080`
(Android emulator); `EXPO_PUBLIC_API_SITE` overrides it.

`.npmrc` sets `legacy-peer-deps=true`: SDK 58 pins React 19.3.0 while a web dependency asks for
19.3.1; harmless on phones.

## Checks

```bash
npx tsc --noEmit
npm run lint
npx expo export --platform ios   # proves it bundles
```

## Not done yet

Item photos, push notifications, final icon artwork, store builds (EAS) - these need the Apple (€99/yr) and Google ($25) accounts
only when shipping. Name "Qrable" and ID `net.qrable.app` are placeholders.
