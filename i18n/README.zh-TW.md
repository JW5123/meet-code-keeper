# Meet Code Keeper

[English](../README.md) | 繁體中文

[![GitHub Release](https://img.shields.io/github/v/release/JW5123/meet-code-keeper)](https://github.com/JW5123/meet-code-keeper/releases/latest) [![Node.js 22.12+](https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

**Meet Code Keeper** 是一款 Chrome 擴充功能，讓你用好記的名稱儲存常用的 Google Meet 會議。例如，把每週例會存成「專案晨會」，下次只要在 Meet 首頁輸入「晨會」，選取結果就能填入代碼，再按「加入」即可。

會議清單與偏好設定只保存在目前的 Chrome 設定檔，不會跨裝置同步。

## 安裝方式

1. 前往[最新發布版本](https://github.com/JW5123/meet-code-keeper/releases/latest)，從 **Assets** 下載 `meet-code-keeper-v*.zip` 並解壓縮。
2. 在桌面版 Chrome 開啟 `chrome://extensions/`，啟用「開發人員模式」。
3. 點選「載入未封裝項目」，選擇解壓後含有 `manifest.json` 的資料夾。
4. 重新整理已開啟的 Meet 首頁，從 Chrome 工具列開啟 Meet Code Keeper，新增第一場會議。

## 使用技術

Chrome Extension MV3、TypeScript、React、react-i18next、Tailwind CSS、Lucide React、Vite、CRXJS。

## 從原始碼建置

準備 Node.js 22.12 以上與 npm，在專案根目錄執行

```sh
npm ci
npm run build
```

建置完成後，依照上方安裝步驟 2～4 載入 `dist/` 資料夾。

## 使用

- **工具列**　開啟 Meet Code Keeper，按「新增會議」，輸入名稱與代碼或網址。清單可搜尋、複製、編輯與刪除。
- **Meet 首頁**　點選代碼欄位，輸入名稱或部分代碼，選取結果後自行按「加入」。
- **顯示語言**　點右上角齒輪，選擇自動偵測、繁體中文、English 或日本語。預設跟隨 Chrome 介面語言，未支援的語言使用英文。設定會自動儲存並同步至 Meet 選單。
- **顯示會議代碼**　設定頁的「點擊 Meet 輸入框時顯示會議代碼」預設開啟。關閉後，點擊或聚焦不展開清單，輸入文字才會搜尋，清空即收合。

## 測試

```sh
npm test
npx playwright install chromium --no-shell
npm run test:e2e
```

<!-- [需求規格](../docs/MVP.md) · [測試報告](../docs/TEST_REPORT.md) -->
