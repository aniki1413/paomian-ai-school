# 泡麵家 AI 小學堂

親子一起認識 AI，再用自己寫的規則做一個對話機器人。完全免費，沒有登入，沒有注音，請爸爸媽媽陪著讀。

版權 2026 泡麵勲。

## 這一期有什麼

- 封面、闖關地圖、1 到 3 顆星
- 第一章八集動畫課與小考（a1–a8）
- 第二章對話機器人工坊（b1–b5）：取名、個性、五則規則、試聊、發佈
- 成果書架：只在這台裝置開啟自己的機器人
- 泡mi中古車贊助通知。外部連結會先確認再開

普通關 1 顆星即可往下。章節考 a8、b5 要 2 顆星。

進度存在 `localStorage` 的 `paomian-ai-school-v1`。廣告狀態在 `paomian-ai-sponsor-v1`。沒有外部語言模型，載入後可以離線上課、離線聊天。

## 本機

```bash
npm install
npm test
npm run dev
```

開發網址是 `http://127.0.0.1:5173/paomian-ai-school/`。

```bash
npm run build
npm run test:e2e
```

## 預覽

合併到 `main` 之後，GitHub Actions 會把網站發到 GitHub Pages。

預期網址：<https://aniki1413.github.io/paomian-ai-school/>

倉庫的 Pages 來源要選 GitHub Actions。第一次若還沒打開，到 Settings → Pages → Build and deployment → Source 選 GitHub Actions，再讓 `pages` workflow 跑一次。

## 台詞在哪裡改

- 八集對白：`src/game/episodes.ts`
- 小考：`src/game/quizzes.ts`

角色對話框預留 `audio`。有檔案才會播，旁白、小考、工坊和按鈕都不配音。靜音開關會記在進度裡。

角色圖來自泡麵家親子股海的 `public/characters`，名字與身份不改。名字用霞鶩文楷的網頁子集，授權見 `src/assets/LXGWWenKai-OFL.txt`。

主畫面圖示用已經裝好的 Playwright Chromium 畫出來，不另外裝套件：

```bash
node scripts/make-icons.mjs
```

會把泡麵放在 `#f6d2ae` 的圓角底上，寫到 `public/icons/`。maskable 那張把主角縮到 62% 的安全區。
