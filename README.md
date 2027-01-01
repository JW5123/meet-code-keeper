# Meet Code Keeper

將常用 Google Meet 會議存成具名清單，在 Meet 首頁搜尋並填入代碼。資料只保存在目前的 Chrome 設定檔。

## 使用技術

Chrome Extension MV3、TypeScript、React、react-i18next、Tailwind CSS、Lucide React、Vite、CRXJS。

## 安裝

準備桌面版 Chrome、Node.js 22.12 以上與 npm，在專案根目錄執行

```sh
npm ci
npm run build
```

1. 開啟 `chrome://extensions/`，啟用「開發人員模式」。
2. 點選「載入未封裝項目」，選擇 `dist/`。
3. 重新整理已開啟的 Meet 首頁。

## 使用

- **工具列**　開啟 Meet Code Keeper，按「新增會議」，輸入名稱與代碼或網址。清單可搜尋、複製、編輯與刪除。
- **Meet 首頁**　點選代碼欄位，輸入名稱或部分代碼，選取結果後自行按「加入」。
- **顯示語言**　點右上角齒輪，選擇自動偵測、繁體中文、English 或日本語。預設跟隨 Chrome 介面語言，未支援的語言使用繁體中文。設定會自動儲存並同步至 Meet 選單。
- **顯示會議代碼**　設定頁的「點擊 Meet 輸入框時顯示會議代碼」預設開啟。關閉後，點擊或聚焦不展開清單，輸入文字才會搜尋，清空即收合。

## 測試

```sh
npm test
npx playwright install chromium --no-shell
npm run test:e2e
```

<!-- [需求規格](docs/MVP.md) · [測試報告](docs/TEST_REPORT.md) -->
