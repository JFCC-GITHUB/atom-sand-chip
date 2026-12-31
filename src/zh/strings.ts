import { keep, UNIT } from './units';

/** English as the original writes it, then the grown-up text, then the children's text where it differs. */
export type Row = [en: string, zh: string, kid?: string];

const WAFER: Row[] = [
  ['From sand to chips', '從沙子到晶片'],
  ['A wafer', '晶圓'],
  ['Every chip starts as part of a disc of pure silicon, together with hundreds of others.', '每顆晶片一開始，都和其他幾百顆一起，做在同一片純矽（Silicon）圓片上。', '每顆晶片都是和好幾百個同伴一起，在一片圓圓的矽（Silicon）上長大的。'],
  ['Wafer', '晶圓（Wafer）'],
  ['300 mm across, 0.775 mm thick', '直徑 300 mm，厚 0.775 mm'],
  ['Flaws assumed', '假設的缺陷（Defect）', '假設的小瑕疵（Defect）'],

  // parts
  ['Silicon crystal', '單晶矽（Silicon Crystal）'],
  ['One unbroken crystal, 300 mm across. The same atomic pattern runs from end to end.', '一整根完整的單晶（Single Crystal），直徑 300 mm，從頭到尾都是同一種原子排列。', '一整根完整的大晶體，裡面的原子從頭到尾都排得一樣整齊。'],
  ['Melted silicon', '熔融矽（Molten Silicon）', '熔化的矽（Molten Silicon）'],
  ['Held in a bowl of quartz. A little oxygen from the bowl dissolves into the crystal and makes it stronger.', '裝在石英坩堝（Quartz Crucible）裡。坩堝會有少量的氧溶進晶體，讓晶體更堅固。', '裝在很耐熱的石英（Quartz）碗裡。碗裡有一點點氧會跑進晶體，讓晶體更堅固。'],
  ['Larger wafers carry more chips for nearly the same work, so they have grown from 25 mm in 1960 to 300 mm since about 2000.', '晶圓越大，花差不多的工夫就能做出越多晶片，所以直徑從 1960 年的 25 mm，一路加大到 2000 年前後的 300 mm。', '晶圓越大，一次能做的晶片就越多。1960 年只有 25 mm 寬，現在有 300 mm 寬。'],
  ['Pencil', '鉛筆（Pencil）'],
  ['A new pencil, 19 cm long, for scale.', '一枝 19 cm 長的新鉛筆，用來比較大小。'],

  // steps
  ['Pull a crystal out of melted silicon', '長晶（Crystal Growth）'],
  ['Sand is refined until all but about one atom in a billion is silicon, then melted at more than 1,400 °C. A small seed crystal touches the surface and is drawn up slowly, turning. Atoms freeze onto it in the same pattern, so the whole block is one crystal. It rises only a few centimetres an hour. Real blocks grow up to 2 m long.',
    '把沙子提煉成高純度的多晶矽（Polysilicon），雜質大約只剩十億分之一，再加熱到 1,400 °C 以上熔化。把一小塊晶種（Seed Crystal）碰到液面，邊旋轉邊慢慢往上拉，矽原子照著同樣的排列凝固，長成一整根單晶矽晶棒（Silicon Ingot）。每小時只上升幾公分，最長可到 2 公尺。',
    '把沙子變成很純的矽（Silicon），加熱到熔化，再慢慢拉出一根大晶體（Crystal），叫做晶棒（Silicon Ingot）。'],
  ['Slice it', '切片（Wafer Slicing）'],
  ['A web of thin wire, running through the block with fine grit, cuts it into discs about 0.8 mm thick. The gaps are drawn wider than they are.',
    '用線鋸（Wire Saw），也就是一整排細線帶著研磨砂，把晶棒切成約 0.8 mm 厚的圓片。圖中的間隙畫得比實際寬。',
    '像切火腿一樣，把晶棒切成一片一片。'],
  ['Polish it', '拋光（Polishing）'],
  ['Each disc is pressed onto a turning pad wet with fine grit, until the surface is smooth to within an atom or so. From here on it is called a wafer.',
    '把圓片壓在沾了研磨液（Slurry）的旋轉拋光墊（Polishing Pad）上，把表面粗糙度（Surface Roughness）降到只剩約一個原子的起伏，像鏡面一樣光滑。從這裡開始叫晶圓（Wafer）。',
    '磨得比鏡子還要光滑，它的新名字叫晶圓（Wafer）。'],
  ['Print one layer', '微影（Photolithography）'],
  ['A machine projects the pattern onto one small patch, moves the wafer, and does the next. The light is a narrow slit that sweeps along each patch. The best machines print up to 200 wafers an hour, which is 18 seconds each, so this is about their real speed.',
    '先塗上光阻（Photoresist），曝光機（Scanner）讓光經過光罩（Photomask），把圖案投影到一小塊區域，曝光（Exposure）完再移到下一塊。光是一條細縫，沿著每一塊掃過去。最後顯影（Development），圖案就留在光阻上。最好的機器每小時約 200 片，一片約 18 秒。',
    '用光把圖案印在晶圓上，一格一格印。'],
  ['Repeat for three months', '重複約三個月（Repeat）'],
  ['Print, cut, fill, polish, and again. The wafer goes round this loop dozens of times, through hundreds of steps, and every chip on it is built at the same moment.',
    '微影、蝕刻（Etching）、薄膜沉積（Thin Film Deposition）、化學機械研磨（CMP），再來一次，中間還會做離子佈植（Ion Implantation）。晶圓在這個循環裡繞幾十圈、經過數百道步驟，上面每顆晶片同時長大。',
    '印圖、挖洞（蝕刻，Etching）、填滿（薄膜沉積，Thin Film Deposition）、磨平（化學機械研磨，CMP），像蓋高樓一樣一層一層蓋。'],
  ['Test every chip', '晶圓針測（Chip Probing）'],
  ['Fine needles touch each chip in turn and run it. A single speck of dust in the wrong place is enough to spoil one. Red chips failed. Many real ones are saved by switching the broken part off.',
    '用探針卡（Probe Card）上的細針，輪流碰每顆晶粒（Die），通電測試。一粒灰塵掉錯地方就可能毀掉一顆。紅色是壞的，實際上很多可以關掉壞掉的部分救回來。好的占多少，叫做良率（Yield）。',
    '用小小的針檢查每顆晶粒（Die），壞掉的變紅色。'],
  ['Cut them apart', '晶圓切割（Die Saw）'],
  ['A diamond blade or a laser runs along the lanes between the chips. The wafer sits on sticky tape, which is then stretched to part them.',
    '鑽石刀或雷射沿著晶粒之間的切割道（Scribe Line）切開。晶圓先貼在膠膜（Dicing Tape）上，切完把膠膜拉開，晶粒就分開了。',
    '沿著切割道（Scribe Line），把晶粒一顆一顆切開。'],
  ['Pick the good ones', '封裝（Packaging）'],
  ['The working chips are lifted off to be put in packages. The bigger the chip, the fewer fit, and the more likely each is to have been hit. Change the size to see.',
    '把好的晶粒取下來，黏到載板（Substrate）上，叫黏晶（Die Attach），再完成封裝。晶粒越大，一片晶圓放得越少，也越容易碰到缺陷（Defect）。可以調整大小看看。',
    '把好的晶粒挑出來，穿上保護殼，就成為晶片（Chip），可以裝進手機和電腦裡。'],

  // controls
  ['Step', '步驟'],
  ['Keep going', '自動播放下一步', '自動播放'],
  ['Chip size', '晶粒大小（Die Size）'],
];

const SHARED: Row[] = [
  // loading screen, and what it says when the page cannot start
  ['Chip Descent', '鑽進晶片 Chip Descent'],
  ['Setting out the chips', '正在擺放晶片'],
  ['This browser could not start 3D graphics', '這個瀏覽器無法啟動 3D 圖形'],
  ['Chip Descent needs WebGPU or WebGL 2. Turn on hardware acceleration in your browser settings, or open this page in a current version of Chrome, Edge, Firefox or Safari.', '這個網頁需要 WebGPU 或 WebGL 2。請在瀏覽器設定裡開啟硬體加速（Hardware Acceleration），或改用新版的 Chrome、Edge、Firefox 或 Safari。'],

  // panel
  ['Drag with two fingers to move around, and pinch to zoom. Hold one finger down to read the names.', '用兩根手指拖曳可以移動，張開或捏合可以縮放。按住一根手指可以看名稱。', '兩根手指可以移動和縮放。按住一下可以看名稱。'],
  ['Drag with the right mouse button to move around, or hold Shift and drag. Scroll to zoom.', '按住滑鼠右鍵拖曳可以移動，或按住 Shift 再拖曳。滾動滾輪可以縮放。', '按住滑鼠右鍵可以移動，滾動滾輪可以縮放。'],
  ['Zoom is aimed here. Pinch, or tap again.', '已經對準這裡。張開兩根手指，或再點一下就進去。'],
  ['Zoom is aimed here. Scroll in, or click again.', '已經對準這裡。滾動滾輪，或再點一下就進去。'],
  ['Zoom in', '放大'],
  ['Close', '關閉'],

  // footer
  ['Back out', '退回上一層', '退回'],
  ['Play the descent', '自動導覽'],
  ['Stop', '停止'],
  ['Familiar objects', '大小對照物'],
  ['Move', '平移'],
  ['Slide the view instead of turning it. Dragging with the right mouse button, or with Shift, always does.', '改成平移畫面，不是旋轉。用滑鼠右鍵或按住 Shift 拖曳，也可以平移。'],
  ['The wafer-scale chip is close to life size here.', '這時看到的晶圓級晶片（Wafer-Scale Chip），很接近實際大小。'],
  ['Unknown graphics', '未知的顯示晶片'],
  ['Your graphics card is not being used. Turn on hardware acceleration in the browser’s settings and restart it.', '目前沒有用到顯示卡。請在瀏覽器設定裡開啟硬體加速（Hardware Acceleration），再重新啟動瀏覽器。'],
  ['If this computer has a faster graphics card, set the browser to “High performance” in Windows graphics settings.', '如果這台電腦有更快的顯示卡，請在 Windows 的圖形設定裡，把瀏覽器設成「高效能」。'],

  // ruler
  ['Zoom level', '縮放程度'],
  ['Scale', '尺度'],
  ['Cleanroom', '無塵室'],
  ['Every chip', '所有晶片'],
  ['The bench', '工作檯'],
  ['A bus', '公車'],
  ['A person', '人'],
  ['Dinner plate', '餐盤'],
  ['Coin', '硬幣'],
  ['Pinhead', '大頭針的頭'],
  ['Human hair', '頭髮'],
  ['Red blood cell', '紅血球'],
  ['Green light, one wave', '綠光波長'],
  ['Coronavirus', '冠狀病毒'],
  ['EUV light, one wave', '極紫外光（EUV）波長'],
  ['DNA strand', 'DNA 雙螺旋'],
  ['Water molecule', '水分子'],
  ['Gamma ray, one wave', '伽瑪射線波長'],

  // finder
  ['All kinds', '所有種類'],
  ['Processors', '處理器'],
  ['Phones and devices', '手機與行動裝置'],
  ['Microcontrollers', '微控制器'],
  ['Support chips', '支援晶片'],
  ['Signal processors', '訊號處理器'],
  ['Timers, amplifiers, gates', '計時器、放大器、邏輯閘'],
  ['Programmable logic', '可程式化邏輯'],
  ['AI', '人工智慧（AI）'],
  ['Image sensors', '影像感測器'],
  ['Name, maker, year or process', '名稱、廠商、年份或製程'],
  ['Search all chips', '搜尋所有晶片'],
  ['Kind of chip', '晶片種類'],
  ['Any year', '所有年代'],
  ['Decade', '年代'],
  ['Find any chip', '尋找晶片'],
  ['Show more', '顯示更多'],
  ['Nothing matches. Try a maker, a year, or part of the name.', '找不到。請改用廠商、年份，或名稱的一部分來找。'],
];
export const ROWS = [...WAFER, ...SHARED];

/** Sentences with numbers or names in them. `t` translates a piece. `kid` is true in the children's version. */
const NOUN: Record<string, string> = {
  processor: '處理器', 'graphics chip': '繪圖晶片', 'system on a chip': '系統單晶片（SoC）', microcontroller: '微控制器', 'basic chip': '基本晶片', 'sound chip': '音效晶片', 'support chip': '支援晶片', 'memory chip': '記憶體晶片',
  'programmable logic chip': '可程式化邏輯晶片（FPGA）', 'AI processor': '人工智慧（AI）處理器', 'image sensor': '影像感測器', 'signal processor': '訊號處理器', 'switch chip': '交換晶片', 'timer chip': '計時器晶片', 'amplifier chip': '放大器晶片', 'logic chip': '邏輯晶片',
};
const NOUNS = Object.keys(NOUN).join('|');
const process = (s: string) => (s === 'process unknown' ? '製程不詳' : s);

export const RULES: [RegExp, (m: string[], t: (s: string) => string, kid: boolean) => string][] = [
  [/^(\d+) of (\d+)$/, ([, a, b]) => `第 ${a} 步，共 ${b} 步`],
  [/^(\d+) × (\d+) mm$/, ([s]) => s],
  [/^([\d.]+) per cm²$/, ([, n]) => `每 cm² 有 ${n} 個`],
  [/^([\d,]+) whole chips fit\. ([\d,]+) of them work, or (\d+)%\.$/, ([, all, good, pct], _, kid) => (kid ? `一片可以放 ${all} 顆晶粒，其中 ${good} 顆是好的，也就是 ${pct}%。` : `放得下 ${all} 顆完整的晶粒，其中 ${good} 顆是好的，良率（Yield）${pct}%。`)],
  [/^Received (.+?)(\.?)$/, ([, letters, end]) => `收到 ${letters}${end && '。'}`],
  [/^(.+), (taken apart|opened up)$/, ([, chip, how]) => `${how === 'opened up' ? '打開' : '拆開'}的 ${keep(chip)}`],
  // Catalogue chips. Names of companies and products stay as they are.
  [/^(?:(.*?) )?Sold as (.+)\.$/, ([, before, names], t) => `${before ? t(before) : ''}產品名稱：${keep(names.replace(/ and others$/, ''))}${names.endsWith(' and others') ? ' 等' : ''}。`],
  [new RegExp(`^(.+) (${NOUNS}), (\\d{4})\\.$`), ([, maker, noun, year]) => `${maker} 的${NOUN[noun]}，${year} 年。`],
  [new RegExp(`^An? (${NOUNS}) from (\\d{4})\\.$`), ([, noun, year]) => `${year} 年的${NOUN[noun]}。`],
  [/^(?:(.+), )?(\d{4}), (process unknown|[\d.]+ (?:nm|µm)|18A)$/, ([, maker, year, made]) => `${maker ? `${maker}，` : ''}${year} 年，${process(made)}`],
  [/^(.+) \| Chip Descent$/, ([, title], t) => `${t(title)} | ${t('Chip Descent')}`],
  [/^Zoom into (.+)$/, ([, s], t) => `放大：${t(s.replace(/^the /, 'The ')).replace(/（[^）]*）/g, '')}`],
  [/^([\d.,]+ [a-zµ]+) across, ([A-Z].*)$/, ([, len, title], t) => `畫面寬 ${len}，${t(title)}`],
  [/^Seen this small, the wafer-scale chip would be (.+) wide\.$/, ([, len]) => `縮到這麼小，晶圓級晶片（Wafer-Scale Chip）只有 ${len} 寬。`],
  [/^Magnified this much, the wafer-scale chip would be (.+) wide\.$/, ([, len]) => `放到這麼大，晶圓級晶片（Wafer-Scale Chip）會有 ${len} 寬。`],
  [/^Magnified this much, the wafer-scale chip would reach to the Sun\.$/, () => '放到這麼大，晶圓級晶片（Wafer-Scale Chip）可以從地球排到太陽。'],
  [/^Magnified this much, the wafer-scale chip would reach (\d+) times as far as the Sun\.$/, ([, n]) => `放到這麼大，晶圓級晶片（Wafer-Scale Chip）的長度是地球到太陽的 ${n} 倍。`],
  [/^Drawn by (.+?) with (WebGPU|WebGL 2)(?:, (\d+) fps)?\.(?: (.+))?$/, ([, gpu, api, fps, more], t) => `繪圖：${t(gpu)}，${api}${fps ? `，${fps} fps` : ''}。${more ? t(more) : ''}`],
  [/^([\d,]+) chips?$/, ([, n]) => `${n} 顆晶片`],
  [/^(\d{4})s$/, ([, y]) => `${y} 年代`],
  // Last, for figures that no rule above has taken: units.ts spells the unit.
  [new RegExp(`^(?:[A-G]♯?, )?[-−\\d.,+×– ]+(?:°C|m/s|(?:${UNIT})[²³]?)$`), ([s]) => s],
  [/^(.*\d) nm$/, ([s]) => s],
];
