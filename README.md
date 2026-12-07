# Qrable app

Phone app (iPhone and Android) for Qrable clients. **Work in progress** - not in any plan or
menu yet. Expo SDK 58 / React Native, TypeScript, Expo Router (`src/app/`).

Talks to the **Qrable App API** add-on plugin (`web/app/plugins/qrable-app-api` in the
Qrable site; its README explains sign-in and the endpoints).

## Screens

- **Sign in** - username or email and password; the phone keeps a refresh token in the
  Keychain / Keystore (`expo-secure-store`), never the password.
- **Home** - business name, live or not, visits and QR scans (7 / 30 days), view page, undo the
  last change, sign out.
- **Price list** - headings and sections; add a section; tap a section to add, change (name,
  price) or remove items (hold to remove), or remove the section.
- **Menus** - each heading with an on/off switch (hides that menu on the page).

Every change is live at once and can be undone (from the app, the AI assistant or wp-admin).
If the list changed elsewhere in the meantime, the app shows the latest version instead of
overwriting it.

## Run it (free, no developer accounts needed)

1. In the Qrable site: activate the add-on -
   `docker exec qr-code-manager-php-1 vendor/bin/wp plugin activate qrable-app-api --allow-root`
2. `npm install`, then `npx expo start`.
3. **iPhone simulator**: press `i` (needs a recent Xcode with an iOS simulator installed).
   **Android emulator**: press `a` (Android Studio). **Your own phone**: install Expo Go and
   scan the QR code - the phone cannot see the Mac's `localhost`, so start with
   `EXPO_PUBLIC_API_SITE=http://<Mac's LAN IP>:5080 npx expo start` (the site must answer on
   that address) or point it at an HTTPS tunnel.
4. Sign in with a demo client (e.g. `dailygrind`; demo password in the site's `CLAUDE.md`).

The API address defaults to `http://localhost:5080` (iOS simulator) or `http://10.0.2.2:5080`
(Android emulator); `EXPO_PUBLIC_API_SITE` overrides it.

## Checks

```bash
npx tsc --noEmit
npx expo export --platform ios   # proves it bundles
```

## Not done yet

QR code and PDF download, support tickets, photos, editing descriptions/allergens, moving
sections, adding headings, app icon and splash, ESLint (`npx expo lint` setup hit an npm
dependency clash), store builds (EAS) - these need the Apple (€99/yr) and Google ($25) accounts
only when shipping. Name "Qrable" and ID `net.qrable.app` are placeholders.
