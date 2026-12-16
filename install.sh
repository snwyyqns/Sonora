#!/bin/sh
set -eu
cd "$(dirname "$0")"
command -v spicetify >/dev/null || { echo "Install Spicetify first. See README.md."; exit 1; }
for f in color.ini theme.js user.css; do test -f "$f" || { echo "Extract the complete archive first."; exit 1; }; done
cfg=$(spicetify -c)
test -f "$cfg" || { echo "Set up Spicetify first. See README.md."; exit 1; }
base=$(dirname "$cfg")
dest="$base/Themes/Sonora"
backup=$(mktemp -d "$base/Sonora-backup-XXXXXXXX")
cp "$cfg" "$backup/"
if [ -d "$dest" ]; then cp -R "$dest" "$backup/"; fi
printf 'Configuration saved in %s\n' "$backup"
mkdir -p "$dest"
if [ "$(pwd -P)" != "$(cd "$dest" && pwd -P)" ]; then
  cp color.ini user.css theme.js "$dest/"
fi
spicetify config current_theme Sonora color_scheme Iris inject_css 1 inject_theme_js 1 replace_colors 1 expose_apis 1
spicetify apply
echo "Open Spotify Settings and look for Sonora."
