# 聖誕拼字 150 單字

背誦、小考、寵物冒險遊戲。純靜態網頁（不用安裝、不用打包工具），單字題庫放在 `banks/`。進度存在瀏覽器（localStorage），用「複製進度碼」備份。

- 網址：https://leonlei1983.github.io/spell-xmas/
- three.js r128（MIT）從 cdnjs 載入；寵物與怪物為原創 SVG。

## 程式結構

| 檔案 | 內容 |
|---|---|
| `index.html` | 頁面骨架（HTML），載入 three.js、`banks/index.js`、`app.js` |
| `css/style.css` | 全部樣式 |
| `js/*.js` | 程式，依功能分檔（清單與載入順序在 `tools/build.js` 的 `FILES`） |
| `app.js` | **自動產生**：`js/` 依順序接起來、外面包一層 `{ }`。網頁實際載入的是這個 |
| `banks/` | 單字題庫（見下一節） |
| `tools/` | `build.js` 合併程式、`new_bank.js` 單字表轉題庫、`check_bank.js` 題庫檢查 |
| `tests/` | 測試（見最後一節） |

`js/` 各檔：`core` 存檔、題庫載入、熟悉度、發音 → `learn-quiz` 背誦、小考 → `art` 寵物／怪物／配件 SVG → `pet` 寵物狀態、金幣 → `fx` 金幣／寶石／碎片圖示、飛進上方欄動畫 → `3d-base`、`scenes`、`3d-render` 3D 迷宮與 8 種場景 → `game` 選寵物、商店、挑字、島嶼、任務 → `gacha` 扭蛋、圖鑑 → `maze` 迷宮題目、移動、HUD → `save-ui` 進度碼 → `race` 拼字比賽 → `main` 開機、分頁。

改程式：
- 改 `js/` 底下的檔，**不要直接改 `app.js`**。commit 時 pre-commit 會自動跑 `node tools/build.js`（重新合併 `app.js`、更新 `index.html` 的 `?v=`）。新 clone 的 repo 要先跑一次 `git config core.hooksPath .githooks`。
- 為什麼合併成一個檔：所有程式共用同一個範圍，函式寫在哪個檔都能互相呼叫；分開載入的話，前一個檔的計時器可能在後一個檔還沒下載完就先跑而出錯（拆檔時測試實際抓到過）。
- `?v=<內容雜湊>`：GitHub Pages 讓瀏覽器快取 10 分鐘，檔案一改網址就變，iPad 不會拿到新頁面配舊程式。
- 新增一個 `js/` 檔要加進 `tools/build.js` 的 `FILES`（沒加會被擋下）。

## 題庫（一批一批的單字）

遊戲本身固定，單字可以換。頁面最上面的「題庫」選單可以換一批，或選「全部混合」一起考。

- `banks/index.js`：題庫清單，**新的一批排最前面**（第一個就是預設題庫）。
- `banks/<id>.js`：一批單字。格式照 `banks/xmas150.js`：
  - `id`（跟檔名一樣，小寫英文／數字／底線／連字號）、`title`（標題，會接「N 單字」）、`short`（選單上的短名稱）
  - `groups`：`代號: [分類名, 英文名, 島名]`，最多 15 類；第 1 類放在第 1 座島，依此類推（島的場景、顏色、怪物屬性是固定的）。島名可以不寫，不寫就用分類名。
  - `words`：`{w, zh, pos, g, star}`。`w` 小寫英文（中間可以有一個空白或連字號），`g` 是分類代號，`star: 1` 是 ★ 字（可不寫）。
- `banks/_test.js`：測試用的小題庫，不在正式清單裡；網址加 `?testbank=1` 才會出現。

### 加新一批單字的步驟

1. 寫一份純文字單字表（例 `words.txt`）。一行一個字，`#` 開頭是分類，依序放進第 1～15 座島：
   ```
   id: grade5a
   title: 五年級上冊
   short: 五上
   # 動物 | Animals | 動物島
   cat | 貓 | n.
   ice cream | 冰淇淋 | n. | ★
   ```
   分類行是「分類名 | 英文名 | 島名」，島名可以不寫。單字行是「英文 | 中文 | 詞性」，第 4 欄寫 ★ 就是 ★ 字。
2. `node tools/new_bank.js words.txt`：產生 `banks/<id>.js`、跑格式檢查、列出每座島幾個字。有錯會列出來（exit 1）。
   檢查規則：欄位齊全、英文只用小寫字母、不重複、最多 15 類、每類至少 4 個字、整批至少 10 個字。
3. 確認沒問題後加 `--add` 再跑一次：把 id 加到 `banks/index.js` 最前面，變成預設題庫。
4. `node tests/run.cjs` 全部通過再上線。`index.html` 不用改。

要看現有題庫的純文字版：`node tools/new_bank.js --export xmas150`。

### 存檔與題庫

- 寵物、金幣、寶石、配件、扭蛋、每日任務、比賽紀錄是共用的；單字的熟悉度、收服、答錯紀錄以英文字為準（同一個字出現在兩批，紀錄共用）。
- 島嶼解放、最終島是每一批各自算（存在 `sp.pet` 的 `bk.<id>`）。
- 比賽碼帶題庫：`題庫代號/碼`，例如 `XMAS150/DAY1214`、`ALL/DAY1214`（全部混合）。沒有代號的舊比賽碼就是聖誕 150。

## 測試

`node tests/run.cjs`（只跑某幾個：`node tests/run.cjs load speech`）。會先檢查每個上架的題庫，再開一個本機伺服器（隨機 port），用 Chromium 跑：

| 測試 | 內容 |
|---|---|
| bank-tool | 單字表工具：題庫轉純文字再轉回來一樣、`--add`、壞的單字表會被擋 |
| load | 新存檔、v1、v3 存檔、測試題庫、全部混合，打開每一頁都沒有錯誤 |
| save-upgrade | 最早一版的存檔升級：不遺失、不重複發獎；小考、比賽、評審 |
| game | 存檔升級、屬性、島嶼地圖、帶誰出門、迷宮、手機版面 |
| banks | 換題庫、全部混合、各題庫進度分開、比賽碼帶題庫 |
| pick | 出題偏向還沒考過的字 |
| speech | 小考、比賽自動唸單字 |
| fx | 上方欄圖示；賺到時圖示飛進欄位、數字跳動、最後等於存檔值；看不到欄位時不飛 |

舊版頁面（存檔升級用）直接從 git 歷史拿，不另外存檔。需要 playwright-core：設 `PLAYWRIGHT_CORE=<node_modules/playwright-core 的路徑>`，或 `npm i -D playwright-core`。截圖放在 `SP_OUT`（沒設就放系統暫存資料夾）。
