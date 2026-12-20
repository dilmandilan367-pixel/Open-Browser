# Open Browser

A Rust-powered desktop browser shell with a restrained, macOS-inspired workspace. Pages use the operating system webview (WebView2 on Windows, WKWebView on macOS, WebKitGTK on Linux).

## Run

Install Rust, the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/), and the Tauri CLI (`cargo install tauri-cli --version "^2"`). From the repository root run `cargo tauri dev`.

## Search and icons

Searches from the address bar and new-tab page use DuckDuckGo. Results appear in the browser workspace. If DuckDuckGo blocks or cannot serve the HTML results, retry or open DuckDuckGo directly. Common site marks are bundled locally from [Simple Icons](https://simpleicons.org/) (CC0 project license, subject to brand trademark rights). Other sites use their conventional favicon when a public address and a supported image are available. Requests are limited in size and do not follow redirects.

## Google sign-in

Click **Sign in** and enter the client ID for a Google Cloud OAuth client of type **Desktop app**. Expand the optional client secret field if your client requires it. This is an OAuth client ID, not a Google API key. You can choose to remember the client ID locally. The secret is held only in memory for the current session.

Configure the consent screen and add test users if required. Sign-in opens the system browser and returns through a loopback callback with PKCE and state validation. The profile is held in memory for the current session. Google tokens are not saved.

Google sign-in identifies the browser profile only. It does not sync bookmarks or sign websites into Google. Some websites, including Google services, may reject embedded webviews.

## Scope

Tabs retain their native page views when switched. The shell keeps navigation history, including searches. Bookmarks and appearance settings are stored locally. Choose System, Light, Dark, Ocean, or Dusk in Settings, and toggle interface motion or wave backgrounds. System reduced-motion preferences are respected. Use the toolbar’s external-browser button when a site requires a full browser. Video playback and sign-in support depend on the platform webview. The platform webview supplies cookies and rendering. This is an early browser shell, without extensions, download management, a dedicated browser engine, or production security hardening.

## Installers

The **Desktop installers** GitHub Actions workflow builds a branded Windows NSIS installer and a macOS disk image. Open the [Actions page](https://github.com/dilmandilan367-pixel/Open-Browser/actions/workflows/installers.yml), select a successful run, and download the artifact for your operating system. You can also start a build with **Run workflow**.

For local packaging, install the Tauri CLI and run `cargo tauri build` on the target operating system. Windows produces an NSIS .exe and macOS produces a .dmg under `target/release/bundle/`. The macOS disk image uses a drag-to-Applications layout. Installers are unsigned until signing credentials are configured.

## Checks

Run `node tests/ui-smoke.cjs` and `cargo test` to check navigation, settings, and search parsing. DuckDuckGo may rate-limit or block automated HTML requests. The browser offers a direct DuckDuckGo fallback when results are unavailable.
