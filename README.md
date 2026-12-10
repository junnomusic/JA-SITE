# JurassicAudio — website & downloads

Static site for JurassicAudio (GitHub Pages) and the public download location for Hozone.

- `index.html` — JurassicAudio home
- `hozone.html` — Hozone product page (features, download, install, FAQ, license)
- `assets/` — styles, script, images

## Downloads

Installers are attached to this repository's **Releases** with fixed file names, so the
site's links always point at the newest version:

- `https://github.com/junnomusic/ja-site/releases/latest/download/Hozone-Windows-Setup.exe`
- `https://github.com/junnomusic/ja-site/releases/latest/download/Hozone-macOS-Installer.pkg`

The Hozone build (junnomusic/midi) creates both installers. Pushing a tag such as `v1.0.0`
there publishes a release here automatically when its `JA_SITE_TOKEN` secret is set.
