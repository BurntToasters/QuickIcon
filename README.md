# QuickIcon

QuickIcon is a small Node.js CLI that takes one `1024x1024` PNG and generates icon assets for Tauri v2 and Electron.

## Install

```bash
npm install
```

## Usage

```bash
npm run quickicon -- <source-image.png> <destination-folder>
```

Short alias:

```bash
npm run qi -- <source-image.png> <destination-folder>
```

Examples:

```bash
npm run quickicon -- ./assets/source.png ./src-tauri/icons
npm run qi -- "C:\\icons\\app.png" "C:\\my-app\\icons"
```

Notes:

- Source file must be `.png` and exactly `1024x1024`.
- If destination folder does not exist, QuickIcon asks whether it should create it.
- Paths are resolved with Node path utilities and work on Windows, macOS, and Linux.

## Generated Files

- `icon.ico` (multi-size: 16, 24, 32, 48, 64, 128, 256)
- `icon.png` (512x512)
- `32x32.png`
- `64x64.png`
- `128x128.png`
- `128x128@2x.png` (256x256)
- `Square30x30Logo.png`
- `Square44x44Logo.png`
- `Square44x44Logo.targetsize-44_altform-unplated.png`
- `Square71x71Logo.png`
- `Square89x89Logo.png`
- `Square107x107Logo.png`
- `Square142x142Logo.png`
- `Square150x150Logo.png`
- `Square284x284Logo.png`
- `Square310x310Logo.png`
- `StoreLogo.png` (50x50)
