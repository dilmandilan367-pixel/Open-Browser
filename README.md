# Open Browser

A Rust-powered desktop browser shell with a restrained, macOS-inspired workspace. Pages use the operating system webview (WebView2 on Windows, WKWebView on macOS, WebKitGTK on Linux).

## Run

Install Rust, the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/), and the Tauri CLI (`cargo install tauri-cli --version "^2"`). From the repository root run `cargo tauri dev`.

## Google sign-in

Create a Google Cloud OAuth client of type **Desktop app**, configure the consent screen and add test users if required. Set `OPEN_BROWSER_GOOGLE_CLIENT_ID` before launching. If the client requires a secret, also set `OPEN_BROWSER_GOOGLE_CLIENT_SECRET`. Sign-in opens the system browser and returns through a loopback callback with PKCE and state validation. The profile is held in memory for the current session. No Google tokens are saved.

Google sign-in identifies the browser profile only. It does not sync bookmarks or sign websites into Google. Some websites, including Google services, may reject embedded webviews.

## Scope

Tabs and navigation are managed by the shell. Bookmarks are stored locally in the shell webview. Each tab recreates its page view when switched, so its back history is not retained. The platform webview supplies cookies and rendering. This is an early browser shell, without extensions, download management, a dedicated browser engine, or production security hardening.

## Installers

The **Desktop installers** GitHub Actions workflow builds a branded Windows NSIS installer and a macOS disk image. Open the [Actions page](https://github.com/dilmandilan367-pixel/Open-Browser/actions/workflows/installers.yml), select a successful run, and download the artifact for your operating system. You can also start a build with **Run workflow**.

For local packaging, install the Tauri CLI and run `cargo tauri build` on the target operating system. Windows produces an NSIS .exe and macOS produces a .dmg under `target/release/bundle/`. The macOS disk image uses a drag-to-Applications layout. Installers are unsigned until signing credentials are configured.
