# 牢屋敷的魔女們（Discord 機器人合集）

> 這是粉絲自製的專案，與《魔法少女ノ魔女裁判》及其官方沒有任何關係。機器人的名字與人設取自該作角色，**角色圖片的版權屬於原作**，所以這裡不附頭像，請自己準備。

十五隻以牢屋敷角色為主題的 Discord 機器人，每隻負責一件事。下面每個資料夾都是一個獨立的專案，**點進去就會跳到那隻機器人的專案頁**，裡面有她自己的功能介紹和設定說明。

## 機器人一覽

| 資料夾 | 角色 | 負責什麼 | 需要開的特殊權限（Intent） |
|---|---|---|---|
| [蕾雅-入群歡迎](https://github.com/shioneko404/rea-welcome-bot) | 🎭 蓮見蕾雅 | 新成員加入時發歡迎詞，引導去看公告、領身分組；可開退出通知 | Server Members |
| [米莉亞-身分組面板](https://github.com/shioneko404/miria-role-panel-bot) | 🍄 佐伯米莉亞 | 按按鈕自助領取身分組 | 不用 |
| [亞里沙-聊天等級](https://github.com/shioneko404/arisa-level-bot) | 🔥 紫藤亞里沙 | 聊天累積「火力」升級、排行榜 | 不用 |
| [可可-人數看板](https://github.com/shioneko404/coco-member-count-bot) | 🟢 澤渡可可 | 把線上人數、語音人數、成員總數掛在頻道列表上 | 不用 |
| [漢娜-語音包廂](https://github.com/shioneko404/hanna-voice-room-bot) | 🫖 遠野漢娜 | 加入入口語音頻道就開一間專屬包廂 | 不用 |
| [瑪格-音樂](https://github.com/shioneko404/margo-music-bot) | 🎵 寶生瑪格 | 在語音頻道播音樂（Java） | 不用 |
| [安安-素描本](https://github.com/shioneko404/anan-sketchbook-bot) | 📓 夏目安安 | 把文字畫在素描本上、產生遊戲對話框圖 | 不用 |
| [諾亞-連結預覽](https://github.com/canaria3406/ermiana) | 🖼️ 城崎諾亞 | 補完整的網址預覽（原版 ermiana，加了一個本機修改：訊息右鍵「補上預覽」，見 [patches](patches/諾亞-補上預覽.patch)） | Message Content |
| [雪莉-AI 偵探](https://github.com/shioneko404/sherry-ai-bot) | 🔎 橘雪莉 | @她 就上網查資料回答（Python） | Message Content |
| [奈葉香-天氣預報](https://github.com/shioneko404/nanoka-weather-bot) | 🌤️ 黑部奈葉香 | 每天發台灣天氣預報、颱風警報、查成員加入紀錄 | Server Members |
| [艾瑪-櫻花樹](https://github.com/shioneko404/emma-sakura-bot) | 🌸 櫻羽艾瑪 | 大家每天來聊天，伺服器的櫻花樹就會長大 | 不用 |
| [希羅-伺服器備份](https://github.com/shioneko404/hiro-backup-bot) | 📸 二階堂希羅 | 定期備份頻道和身分組，被亂刪時可以補回來 | 不用 |
| [梅露露-機器人守護](https://github.com/shioneko404/meruru-watchdog-bot) | 🩹 冰上梅露露 | 監看用 pm2 跑的機器人，當機就自動重啟 | Presence |
| [看守-連結巡邏](https://github.com/shioneko404/guard-link-patrol-bot) | ⛓️ 看守 | 刪掉惡意連結、警告，滿三次踢出 | Message Content |
| [典獄長-使用說明](https://github.com/shioneko404/warden-guide-bot) | 🗝️ 典獄長 | 用 `/guide` 查每位魔女的使用說明 | 不用 |

**聊天（選用）**：除了看守和雪莉（雪莉本來就會聊），每隻魔女都可以填 Gemini API 金鑰開聊天，被 @ 或被回覆時用原作的口吻回話；開了聊天就要再打開 Message Content Intent。詳細看 [希羅的說明](https://github.com/shioneko404/hiro-backup-bot#聊天選用)。諾亞和瑪格的本體是別人的專案，聊天由 [諾亞與瑪格-聊天](諾亞與瑪格-聊天) 這個資料夾的小程式負責；只會聊天的月代雪（大魔女，只在劇透模式說話）也在那裡。

瑪格（Java）和雪莉（Python）的架設方式不一樣，請直接看她們自己的說明；諾亞請看原作者的說明。其他 12 隻都是 Node.js，架設方式一樣，照下面的共通教學就好。

---

## 共通架設教學（Node.js 的機器人）

以下用「蕾雅」當例子，其他隻只是名字和要開的權限不同。

### 1. 安裝 Node.js

到 [nodejs.org](https://nodejs.org/) 下載 **LTS 版**（22 或更新）並安裝。裝好後打開終端機（Windows 是「命令提示字元」或 PowerShell）輸入 `node -v`，有出現版本號就成功了。

### 2. 建立 Discord 機器人

1. 打開 [Discord Developer Portal](https://discord.com/developers/applications)，按右上角「**New Application**」（建立應用程式），取個名字。
2. 在「**General Information**」（一般資訊）頁面複製 **Application ID**（應用程式 ID），等一下填到 `CLIENT_ID`。
3. 左邊選「**Bot**」（機器人）→ 按「**Reset Token**」（重設 Token）→ 複製 Token，等一下填到 `DISCORD_TOKEN`。
   **Token 等於機器人的密碼，不要給任何人、不要貼到網路上。** 外流了就再按一次 Reset Token 換新的。
4. 同一頁往下找「**Privileged Gateway Intents**」（特權 Intent），照上面表格把那隻需要的打開（例如蕾雅要開「**Server Members Intent**」），按「**Save Changes**」（儲存）。表格寫「不用」的就全部保持關閉。

### 3. 把機器人邀請進伺服器

把下面網址的 `你的應用程式ID` 換掉、`權限數字` 換成那隻機器人說明裡寫的數字，貼到瀏覽器打開，選你的伺服器：

```
https://discord.com/oauth2/authorize?client_id=你的應用程式ID&scope=bot+applications.commands&permissions=權限數字
```

### 4. 下載程式

進到那隻機器人的專案頁，按綠色「**Code**」→「**Download ZIP**」（下載 ZIP），解壓縮到你想放的地方。會用 git 的話也可以 `git clone`。

### 5. 安裝套件、填設定

在機器人的資料夾裡打開終端機：

```
npm install
```

把 `.env.example` 複製一份，改名成 `.env`（Windows：`copy .env.example .env`；Mac / Linux：`cp .env.example .env`），用記事本打開，填入剛剛複製的 Token 和應用程式 ID。有些機器人還有其他欄位，說明都寫在 `.env.example` 裡。

### 6. 啟動

```
npm start
```

看到「上線」或「已登入」之類的訊息就成功了。斜線指令第一次註冊可能要等幾分鐘才會出現在 Discord 裡。

### 7. 讓它一直開著（選擇性）

關掉終端機機器人就會下線。想 24 小時運作的話，可以放在一直開著的電腦或雲端主機上，用 [pm2](https://pm2.keymetrics.io/) 管理：

```
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
```

每隻機器人的資料夾裡都附了 `ecosystem.config.js`。

### 機器人會自己產生的檔案

機器人執行後，會在資料夾裡產生 `guildConfig.json`（各伺服器的設定）和 `data/` 之類的資料檔。這些是你的伺服器資料，**不要上傳到網路上**，記得定期備份。各專案的 `.gitignore` 已經排除這些檔案了。

---

## 一次下載全部

這個總目錄用的是 Git 子模組（submodule），用 ZIP 下載只會拿到空資料夾。要一次抓全部的話：

```
git clone --recursive https://github.com/shioneko404/witch-bots.git
```

只需要其中幾隻的話，直接點進那隻的專案下載就好。

## 授權

各專案的授權寫在各自的 `LICENSE` 裡：我寫的部分是 MIT；雪莉、瑪格、諾亞沿用原專案的授權。角色名稱、人設與遊戲美術的權利屬於《魔法少女ノ魔女裁判》官方。
