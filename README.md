# Meet Code Keeper

English | [繁體中文](i18n/README.zh-TW.md)

[![GitHub Release](https://img.shields.io/github/v/release/JW5123/meet-code-keeper)](https://github.com/JW5123/meet-code-keeper/releases/latest) [![Node.js 22.12+](https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

Save Google Meet links and codes under names you’ll remember. For example, save a meeting as **Project Standup**, type `standup` on the Meet homepage, and select the result to fill in the code. Click **Join** when you’re ready.

Meetings and preferences stay in your current Chrome profile and don’t sync across devices.

## Installation

1. Download `meet-code-keeper-v*.zip` from **Assets** on the [latest release](https://github.com/JW5123/meet-code-keeper/releases/latest) and unzip it.
2. Open `chrome://extensions/` in desktop Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Refresh any open Meet tabs. Open Meet Code Keeper from the Chrome toolbar to add your first meeting.

## Usage

- **Toolbar** — Click **Add meeting** and enter a name and a Meet link or code. Search, edit, or delete saved meetings and copy their codes.
- **Meet homepage** — Click the code field to see saved meetings. Type part of a name or code to filter the list.
- **Language** — Open the gear menu to choose English, Traditional Chinese, or Japanese. Automatic mode follows Chrome’s display language and uses English for unsupported languages.
- **Suggestions** — Turn off suggestions on click in Settings to show matches only as you type. Clearing the field hides the list.

## Tech stack

Chrome Extension Manifest V3, TypeScript, React, react-i18next, Tailwind CSS, Lucide React, Vite, and CRXJS.

## Build from source

With Node.js 22.12 or later and npm installed, run the following from the project root.

```sh
npm ci
npm run build
```

Follow installation steps 2–4 using the `dist/` folder.

## Tests

```sh
npm test
npx playwright install chromium --no-shell
npm run test:e2e
```
