# Sonora

A dark, Material 3 Expressive–inspired theme for [Spicetify](https://spicetify.app). Sonora picks an accent from the current album cover and uses it across the player, library and Home screen.

![Sonora player illustration with a wavy seek bar and centered controls](preview.svg)

## Features

- **Home** shows the current track, horizontal cover rows and recent listening. Spotify’s regular feed stays below.
- **Sidebar** puts Search and Queue next to Home. Settings sits below your library.
- **Player** uses rounded controls and a wavy seek bar. The wave follows your position, stops when paused and respects reduced motion.
- **Colors** follow the cover, or you can pick one of seven presets or a custom color. Iris is the pale blue shown above.
- **Settings** live inside Spotify. Changes take effect immediately and persist on the device.

Sonora uses Spotify Desktop for playback. Free and Premium accounts keep their existing playback options.

## Install

You need Spotify Desktop and a working [Spicetify installation](https://spicetify.app/docs/getting-started). If a different Marketplace theme is active, remove it in Marketplace first to avoid overlapping styles.

Choose **Code → Download ZIP** on GitHub and extract the archive. Open the folder containing this README and choose one installation method.

### Windows

Double-click `Install.cmd` as your regular user. The installer saves your previous configuration, copies the three theme files and runs `spicetify apply`.

### macOS and Linux

Open a terminal in the extracted repository and run

```sh
sh ./install.sh
```

Both installers print the location of their backup. They also save an existing Sonora folder before updating it.

### Manual installation

Run `spicetify -c` to locate your active configuration. Keep a copy of that file. Create a folder named `Sonora` inside the `Themes` directory beside the configuration.

| Platform | Default destination |
| --- | --- |
| Windows | `%APPDATA%\spicetify\Themes\Sonora` |
| macOS / Linux | `~/.config/spicetify/Themes/Sonora` |

Copy [color.ini](color.ini), [user.css](user.css) and [theme.js](theme.js) from the repository root directly into that folder. If updating, replace the existing files.

Run these commands in PowerShell or a terminal.

```sh
spicetify config current_theme Sonora color_scheme Iris inject_css 1 inject_theme_js 1 replace_colors 1 expose_apis 1
spicetify apply
```

If Spicetify is already working, switching themes only needs `apply`. A fresh installation needs the [initial Spotify backup](https://spicetify.app/docs/cli/commands#backup) first.

## Customize

Open **Spotify → Settings → Sonora**. On Windows, press **Ctrl + P** to open Spotify Settings. The palette button on Home and **Ctrl + Shift + M** jump directly to Sonora. If Spotify changes its settings page, the shortcut can open a standalone panel.

| Setting | What it changes |
| --- | --- |
| Follow album colors | Matches the current cover. If there is no usable color, Sonora uses your last fixed accent. |
| Accent color | Select a preset or the custom swatch to lock a color. Very dark accents are lightened for readability. |
| Wavy progress bar | Switches between a moving wave and the standard straight bar. The volume slider has its own setting. |
| Wavy volume bar | Applies the wave and slim thumb to volume. |
| Search from the sidebar | Hides the centered field until you open Search or press **Ctrl + L**. |
| Hide Home filters | Removes the category strip above the banner. |
| Simplify Your Library | Hides subtitles, filters and sorting controls. Click the sliders beside the library heading to bring them back. |
| Open Queue on startup | Requests Spotify’s queue once on windows at least 1,100 pixels wide. Closing it keeps it closed for the rest of the session. |
| Artwork in banner | Toggles the faded cover behind the track title. |
| Compact covers | Fits more covers on each shelf. |
| Sidebar shortcuts | Toggles the extra navigation buttons. |
| Sonora Home | Toggles the entire custom Home section. |

**Reset theme settings** restores the defaults. Spicetify extensions and Spotify preferences are left alone.

### Layout tips

- If the sidebar only shows icons, expand **Your Library** and drag the divider to about 220–260 pixels. Spotify remembers the width.
- If the right side shows cover art, click **Queue** in the sidebar or bottom bar. Spotify controls the actions available in that panel.
- Home uses shortcuts, recommendations and previous tracks exposed by the desktop client. It can show **Coming up** when recommendations are unavailable. Empty rows disappear.

## Troubleshooting

**Missing Sonora settings after a Marketplace update.** Remove Sonora in Marketplace and reinstall it to refresh the saved script URL. If the CDN is blocked or cached, use the manual installation above. Run `document.documentElement.dataset.sonoraVersion` in Spotify DevTools to check whether the 1.2 script started.


**The theme is green or the Home banner is missing.** Check `spicetify config current_theme` and `spicetify config color_scheme`. They should return `Sonora` and `Iris`. Disable conflicting Marketplace themes and try the manual configuration commands above.

**The wave is still straight.** Check **Settings → Sonora → Wavy progress bar**. Sonora uses Spotify’s own progress value. Clients without the expected player markup keep their original seek bar.

**A Spotify update changed the layout.** Check the [Spicetify update guide](https://spicetify.app/docs/getting-started). When reporting a problem, include your OS, Spotify build, Spicetify version and a cropped screenshot. Remove account details before posting.

## Uninstall

Switch to another theme with its usual configuration commands, then run `spicetify apply`. To restore your previous setup, copy the earlier theme and injection settings from the installer’s backup into the current config. If you have made no other changes since installation, you can restore the full saved config. Apply again, then remove the inactive Sonora folder.

## Credits

- [Expressify](https://github.com/Filiann-n/Expressify)
