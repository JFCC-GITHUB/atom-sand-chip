# 正體中文與注音版

中文和原作者的程式分開放。原檔裡的英文一個字都沒有改，文字在畫到畫面之前，才用「英文原句 → 中文」對照表換掉。表裡沒有的句子會顯示原本的英文。

## 檔案

| 檔案 | 內容 |
| --- | --- |
| `strings.ts` | 晶圓頁和共用介面的對照表。`ROWS` 是整句：英文、大人版、孩子版（和大人版相同就省略）。`RULES` 是含名稱的句型 |
| `site.json` | 其他各頁的對照表，一句一行，順序同上。英文裡的 `#` 代表任何數字，中文的 `#` 依序填入，`{2}` 指第二個數字。多句的段落會自動拆開，一句一句查。孩子版寫成空字串 `""`，就是略過這一句 |
| `units.ts` | 中文模式把單位寫成中文（奈米、毫米、伏特…）。MiB、fps 保留。晶片名稱裡的單位不動 |
| `readings.ts` | 破音字和「一」「不」的變調。`長1晶` 表示「長」選字體裡的第二個讀音（U+E01E1） |
| `index.ts` | 替換、開關、記住選擇（`localStorage` 的 `zh-lang` 和 `zh-age`） |
| `zh.css` | 中文和孩子版的樣式、字體 |
| `boot.ts` | 進入點：先把載入畫面換成中文，再載入 `main.ts` |
| `fonts/` | 源石注音黑體的子集、授權檔、產生子集的 `build.py`，以及各字讀音 `readings.json` |
| `readings.txt` | 測試產生的清單：孩子版每一句、每個字實際顯示的注音，供人核對 |

測試在 `tests/zh.test.ts`，`tests/zh-said.ts` 會把每一頁跑過一遍，收集畫面上會出現的文字。專案首頁顯示的中文說明是 `.github/README.md`：GitHub 會優先顯示這個資料夾裡的 README，所以根目錄的 `README.md` 可以留給原作者的英文版。

## 原檔裡的接點

合併時如果有衝突，只會在這些地方。保留原作者的新內容，再把接點加回去。

| 檔案 | 接點 |
| --- | --- |
| `index.html` | `<script src>` 改成 `/src/zh/boot.ts`；`og:url`、`og:image` 改成這個網站的網址 |
| `src/ui/dom.ts` | `h()` 的屬性用 `attr()`，文字用 `text()` |
| `src/ui/panel.ts` | 滑桿數值和 `update()` 的即時文字用 `zh()`；搜尋區放進面板時用 `fresh()` |
| `src/ui/labels.ts` | `widths` 記住場景裡文字的寬度，標籤會避開它們（英文版也適用）；往上讓位的次數從 4 改成 9，因為中文標籤比較長；`id` 後面加 `version()`，換語言時重做標籤；游標下的名稱（`peek`）用 `zh()` |
| `src/ui/ruler.ts` | 目前尺寸的讀數用 `zh()`；`aria-valuetext` 用 `attr()`；各站名稱用 `text(…, brief)`，窄的地方不附英文 |
| `src/ui/finder.ts` | 搜尋結果數量用 `text()` |
| `src/ui/footer.ts` | `set()` 開頭用 `zh()`；「Move」按鈕的 `title` 用 `attr()` |
| `src/main.ts` | 載入 `./zh/site`；分頁標題用 `setTitle()`；`app.append()` 加上 `switches()` |
| `src/engine/engine.ts` | 不是翻譯，是縮放的修正：`resize()` 和 `frame()` 用 `fitStage()`（在新檔 `src/engine/fit.ts`）讓高的場景完整入鏡；`CLOSEST` 是最底層能拉多近；`move()` 的 `spare` 讓畫面能多移一點 |
| `scripts/e2e.mjs` | 開頁前選英文，因為腳本用英文找按鈕 |
| `README.md` | 標題下方的中文連結，以及「About this fork」引言區塊；其餘都是原作者的內容 |

每一格畫面都會更新的文字，是先翻譯再和 `textContent` 比較，而且翻譯結果會記住，所以沒有變化時不會重寫。

## 和原作者同步

1. 在 GitHub 的 `master` 按 **Sync fork → Update branch**。有衝突時改在電腦上做：

   ```sh
   git remote add upstream https://github.com/robertwt7/chipsimulator   # 只需要一次
   git fetch upstream
   git merge upstream/master
   ```

2. `npm ci`，再跑 `npx vitest run zh`（約 15 秒）。缺中文的句子會列在 `add these to …` 下面，前面標出是哪一頁，原作者已經刪掉的句子也會列出來。還沒補之前，網站照常運作，那幾句顯示英文。
3. 在 `site.json`（各頁）或 `strings.ts`（共用介面）補上中文。一段裡只要有一句沒翻，整段都會顯示英文。孩子版有破音字，就在 `readings.ts` 加詞；「一」「不」後面的字是四聲或輕聲，就加進 `FALLING`。
4. 有新的字，就重做字體：`pip install fonttools brotli`，然後 `python3 src/zh/fonts/build.py`。
5. `npx vitest run zh -u` 更新 `readings.txt`，用教育部辭典核對有變動的那幾行。
6. `npm run check`、`npm run build`，看過畫面再推上去。推到 `master` 就會自動發布。

## 保留英文的地方

公司名、產品名、晶片型號、單位、音名，以及 AND、OR、XOR、CPU、SRAM 這類通用縮寫。

## 讀音的依據

以教育部《重編國語辭典修訂本》和《國語一字多音審訂表》為準。兩者不同時（例如「膜」ㄇㄛˊ、「刻」ㄎㄜˋ、「曳」ㄧˋ），採用審訂表，也就是字體的預設讀音。

## 字體授權

源石注音黑體（Bpmf GenSeki Gothic）v1.500，But Ko，<https://github.com/ButTaiwan/bpmfvs>，SIL Open Font License 1.1，全文在 `fonts/LICENSE-Gen.txt`。這裡的檔案只留下用到的字，並轉成 woff2。
