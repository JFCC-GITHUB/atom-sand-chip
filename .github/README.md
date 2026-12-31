# 鑽進晶片（Chip Descent）

[English](../README.md)

這是 [robertwt7/chipsimulator](https://github.com/robertwt7/chipsimulator) 的分支，加上了台灣用的正體中文，以及有注音的孩子版。3D 場景都是原作者的，沒有更動。

**直接開啟**：<https://jfcc-github.github.io/atom-sand-chip/>，或直接看[從沙子到晶片](https://jfcc-github.github.io/atom-sand-chip/#/wafer)。

挑一顆真實的晶片，從工作檯一路放大到單一矽原子的原子核，中間沒有任何中斷。這裡大約有 1,900 顆晶片，年代從 1964 年到 2026 年。

![工作檯：知名晶片依真實比例並排，從整片晶圓大小的，到手機裡的](../docs/screenshots/bench.webp)

## 這個分支新增了什麼

- **語言**：打開就是中文。畫面上方可以隨時切換中文和 English，瀏覽器會記住選擇。
- **大人版和孩子版**：孩子版的文字比較短、字比較大，每個中文字旁邊都有注音。兩版的專有名詞都附英文。
- **有中文的範圍**：每一頁和共用介面都有中文。公司名、產品名、單位，以及 CPU 這類通用縮寫保留英文。
- **跟上原作者的更新**：翻譯、注音、字體和樣式都放在 `src/zh/`，原檔只加了很短的接點。沒有翻譯的句子會顯示英文，`npx vitest run zh` 會列出還缺哪些。同步的步驟寫在 [src/zh/README.md](../src/zh/README.md)。
- **自動發布**：推到 `master` 就會自動建置，發布到 GitHub Pages。

| 大人版 | 孩子版（有注音） |
| --- | --- |
| ![大人版：長晶](../docs/screenshots/zh/pc-adult-1.webp) | ![孩子版：長晶](../docs/screenshots/zh/pc-kid-1.webp) |
| ![大人版：電晶體](../docs/screenshots/zh/pc-adult-transistor.webp) | ![孩子版：電晶體](../docs/screenshots/zh/pc-kid-transistor.webp) |
| <img src="../docs/screenshots/zh/phone-adult-8.webp" width="260" alt="手機上的大人版"> | <img src="../docs/screenshots/zh/phone-kid-8.webp" width="260" alt="手機上的孩子版"> |

## 一次完整的下降

一口氣鑽進 GeForce RTX 5090：

| | |
| --- | --- |
| ![拆開的封裝](../docs/screenshots/package.webp)<br>拆開的封裝（Package） | ![邏輯閘，旁邊放一隻細菌比較大小](../docs/screenshots/logic.webp)<br>邏輯閘（Logic Gate），旁邊放一隻細菌比較大小 |
| ![最底下幾層銅導線](../docs/screenshots/wiring.webp)<br>最底下幾層銅導線 | ![一個電晶體，旁邊是一段 DNA](../docs/screenshots/transistor.webp)<br>一個電晶體（Transistor），旁邊是一段 DNA |
| ![同一個電晶體，一顆一顆的原子](../docs/screenshots/atoms.webp)<br>同一個電晶體，一顆一顆的原子 | ![一個矽原子的原子核](../docs/screenshots/nucleus.webp)<br>一個矽原子的原子核 |

## 周圍還有

| | |
| --- | --- |
| ![目錄裡的每一顆晶片，真實大小](../docs/screenshots/every-chip.webp)<br>目錄裡的每一顆晶片，真實大小 | ![晶片怎麼做，從熔融的矽開始](../docs/screenshots/wafer.webp)<br>晶片怎麼做，從熔融的矽開始 |

![無塵室：印製晶片的機器，旁邊是擺滿晶片的桌子](../docs/screenshots/cleanroom.webp)

## 在手機上

<img src="../docs/screenshots/phone-bench.webp" width="260" alt="手機上的工作檯"> <img src="../docs/screenshots/phone-transistor.webp" width="260" alt="手機上的電晶體">

## 執行

```sh
npm install
npm run dev
```

用支援 WebGPU 的瀏覽器（目前版本的 Chrome、Edge、Safari 或 Firefox）打開畫面上印出的網址。不支援時會自動改用 WebGL 2；網址加上 `?webgl` 可以強制使用 WebGL 2。

| 操作 | 作用 |
| --- | --- |
| 滾輪或雙指縮放 | 朝選定的晶片放大；沒有選的話，朝離游標最近的那顆 |
| 拖曳 | 旋轉視角 |
| 按右鍵或 Shift 拖曳，或用兩根手指拖曳 | 平移 |
| 點一下 | 說明一個零件；再點一下就進去 |
| 自動導覽（Play the descent） | 自動一路降到選定晶片的最底層 |
| 上／下方向鍵 | 上一層／下一層 |
| Home | 回到工作檯 |
| 搜尋框 | 尋找任何一顆晶片 |

從工作檯往外縮，會看到一張桌子，上面是目錄裡每一顆晶片，都是真實大小；也可以用名稱、廠商、年份或製程搜尋。每一顆都能打開，看到它的封裝、晶粒、邏輯、導線、電晶體和原子（記憶體晶片還能打開記憶單元，從三電晶體 DRAM 到 232 層快閃記憶體），並依照當年的製程繪製：早期的平面電晶體、後來的平面電晶體、鰭式電晶體（FinFET）或奈米片（Nanosheet）。555 計時器、741 放大器和 7400 邏輯閘用的是雙極性電晶體，每個零件都畫出來了。大桌子上的「晶片怎麼做出來」跟著一片晶圓，從熔融的矽走到一顆顆分開的晶片。再往外縮一次，是無塵室和印製晶片的極紫外光（EUV）曝光機，可以從它的反射鏡一路看到一滴錫，或光罩上的原子。沒有公開過的尺寸或製程，頁面會說明，並用一個典型值代替。

晶片目錄來自維基百科，採用 CC BY-SA 4.0 授權。[docs/facts.md](../docs/facts.md) 說明哪些是已知的，哪些是補上的。

**很慢嗎？** 頁面最下面一行會寫出正在使用的顯示卡。如果不是比較快的那張：請開啟瀏覽器的硬體加速；在 Windows 上，到「設定 > 系統 > 顯示器 > 圖形」把瀏覽器設成「高效能」，然後重新啟動瀏覽器。在 WSL 裡執行的瀏覽器通常用不到顯示卡，請改用 Windows 的瀏覽器打開網址。

`npm run build` 會把靜態網站輸出到 `dist/`。`npm run check` 會檢查型別、執行測試，並用 WebGPU 畫出每一個場景。`npm run e2e` 會實際操作介面。後兩個會畫圖的指令，需要先執行一次 `npx playwright install chromium`。

給貢獻者和 AI 代理程式的指南：[AGENTS.md](../AGENTS.md)。數字的來源：[docs/facts.md](../docs/facts.md)。

## 授權

程式碼採用 [MIT 授權](../LICENSE)：可以自由使用，但要保留其中的著作權聲明。原作者是 [robertwt7](https://github.com/robertwt7/chipsimulator)。

`src/catalogue/data.json` 和 `scripts/catalogue/*.json` 裡的晶片資料不在 MIT 授權範圍內。這些資料來自維基百科和類似的網頁，維持 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 授權；來源列在 [docs/facts.md](../docs/facts.md)。

孩子版的注音字體是[源石注音黑體](https://github.com/ButTaiwan/bpmfvs)（Bpmf GenSeki Gothic，But Ko），採用 [SIL Open Font License 1.1](../src/zh/fonts/LICENSE-Gen.txt)，只保留用到的字。
