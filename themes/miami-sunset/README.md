# Miami Sunset

A menu theme for Menyoo DX12 v4.3.0 on Windows. The sunset header spans 1680 × 440 pixels. A peach highlight with dark lettering marks the current row. Pink details and cream outlines keep the icons visible on navy.

<p align="center"><img src="Preview.png" width="420" alt="Illustrated menu preview with Vehicle Options highlighted, pink icons and the sunset header"></p>

This preview uses the shipped artwork, font and colors. The trainer controls menu layout, spacing, tinting and the list of options. The image is a mockup.

## Install

1. Start with the [official v4.3.0 trainer](https://github.com/joeplenty/menyoo-dx12/releases/tag/v4.3.0) already installed. Open Menyoo once and exit the game to generate its full configuration. The launcher can stay open.
2. Download [this fork as a ZIP](https://github.com/Bentley734/menyoo-dx12/archive/refs/heads/main.zip) or clone it. Extract the ZIP if needed.
3. Open PowerShell in `themes\miami-sunset` and run the command below. The default destination is `%LOCALAPPDATA%\VODKA\menyooStuff`.

```powershell
.\Apply-Theme.ps1
```

For another installation, pass the full path to the folder containing `menyooConfig.ini`.

```powershell
.\Apply-Theme.ps1 -MenyooStuff 'D:\My Runner\menyooStuff'
```

Launch the game normally and use your existing menu shortcut. The script leaves gameplay, controls, save files, screen position and HUD settings alone. It installs the header, the font and its license, and 19 icons. It changes only the appearance entries listed in [theme.json](theme.json).

## Restore

Exit the game, then use the same PowerShell folder and destination as before.

```powershell
.\Apply-Theme.ps1 -Restore
```

The first install saves the previous appearance and any replaced assets under `menyooStuff\MiamiSunset.backup`. Keep that folder until you restore. Restore skips values and files you changed after installation and archives the backup. Restore before switching to a modified build of this theme.

## Customize and test

To adjust the palette, edit the string values in [theme.json](theme.json). Colors use individual red, green, blue and optional alpha channels from 0 to 255. The default palette uses navy `#0C1028`, peach `#FFB38B` and pink `#FF4890`.

The graphics ship ready to use. Rebuilding them requires Node.js and npm. Run these commands from this folder to render the artwork and exercise the installer against a disposable test configuration.

```powershell
npm ci --ignore-scripts
npm run build
.\tests\Test-Theme.ps1
```

- [sunset.cjs](art/sunset.cjs) draws the waterfront, palm trees and lettering from a fixed seed.
- [icons.cjs](art/icons.cjs) draws the 19 symbols on a 24-unit grid.
- [build.cjs](art/build.cjs) renders the PNG files and sample menu and checks text contrast using the opaque palette.

## Credits

[Outfit Medium](https://github.com/Outfitio/Outfit-Fonts) is bundled under its [SIL Open Font License](assets/Fonts/OFL.txt). [Mr Dafoe](https://github.com/google/fonts/tree/main/ofl/mrdafoe) supplies the banner lettering under its [SIL Open Font License](art/OFL.txt). Only Outfit is installed into Menyoo.

[joeplenty’s Menyoo DX12](https://github.com/joeplenty/menyoo-dx12) supplies the renderer and the [custom appearance interface](../../docs/ADDONS_AND_CUSTOMIZATION_GUIDE.md). The official trainer binary is distributed separately under the [upstream license](../../LICENSE).
