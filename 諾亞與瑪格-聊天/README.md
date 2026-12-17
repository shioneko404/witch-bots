# 諾亞與瑪格-聊天

讓 **城崎諾亞**（[ermiana](https://github.com/canaria3406/ermiana)）和 **寶生瑪格**（[瑪格-音樂](https://github.com/shioneko404/margo-music-bot)）也能像其他魔女一樣聊天的小程式。

這兩隻的本體是別人寫的開源專案，不方便直接改，所以這個程式用**同一個 bot token** 另外開一條連線，只負責聊天。本體的功能完全不動；這個程式掛了也只是不能聊天而已。

只會聊天的 **月代雪**（大魔女）也住在這裡，用她自己的 bot token。她本身就是最大的劇透，所以**只在你指定的頻道說話**：用她自己的 `/說話頻道` 指令（新增／移除／清單／全部清除；要有「管理伺服器」權限）設定，沒選頻道就是現在這個頻道，選分類的話底下的頻道都算。名單外的頻道被 @ 也完全不回應；名單上的頻道一律當成劇透模式（`chat/config.json` 的 `channelList`＋`spoilerOnly`）。名單每個伺服器分開，有 Redis 時存在 `wc:talk:<機器人>:<伺服器>`，沒有 Redis 時存在 `characters/yuki/talk-channels.json`。

## 怎麼運作

- 有人 @諾亞（或 @瑪格）、或回覆她們的訊息時，用 Gemini 以角色的口吻回話。聊天的規則、每日上限、白名單跟其他魔女一樣，見 [希羅的說明](https://github.com/shioneko404/hiro-backup-bot#聊天選用)。
- 瑪格的音樂指令是「@瑪格 play 歌名」這種格式，所以 `@瑪格` 後面接音樂指令（play、skip、queue……）的訊息不會被當成聊天。
- 人設在 `characters/<角色>/chat/`，想改口吻直接改。
- 角色只聊故事裡的事：回覆裡出現「伺服器」「機器人」「程式」「AI」這類幕後的詞時，會請模型改寫一次，改不掉就把那幾句拿掉（清單在 `lib/witchChat.js` 的 `META_RE`）。
- **魔女化**：兩個人設都有 `【魔女化的導火線】`，被一直戳痛處會魔女化、把害她的人禁言 1 分鐘，等梅露露來治療；規則見 [希羅的說明](https://github.com/shioneko404/hiro-backup-bot#聊天選用)。
- **分段補充**：預設每天的句數一次給完。`WITCH_CHAT_RESETS` 設成 1 以上的話，每天的句數會平均分成（次數＋1）段（例如每天 200 句、補 3 次 → 每段 50 句），一段用完後過 `WITCH_CHAT_RESET_HOURS` 小時（預設 3）才補下一段，最後一段用完就等隔天（台灣時間 0 點換日）。用完時魔女會說幾點再來（台詞在 `chat/lines.json` 的 `capReachedSoon`，`{time}` 會換成時間）。有填 Redis 時，可以用典獄長的 `/聊天上限`「分段重置」替個別伺服器另外設定（存在 `wc:refill`）。

## 架設

- 需要 Node.js 22 以上。`npm install` 後 `node index.js`（或用 pm2）。
- token 直接讀本體的設定檔，不用另外再填一次：
  - 諾亞：`NOA_ENV_FILE`（ermiana 的 `.env`，讀裡面的 `DISCORD_TOKEN`）
  - 瑪格：`MARGO_CONFIG_FILE`（音樂 bot 的 `config.txt`，讀裡面的 `token = "..."`）
  - 月代雪：`YUKI_TOKEN`（她沒有本體，token 直接填在這個程式的 `.env`；不填就不開她）
  - 只想開其中幾隻，就填 `WITCH_CHAT_ONLY=noa`、`WITCH_CHAT_ONLY=margo,yuki` 這樣。
- 聊天的設定（Gemini 金鑰等）跟其他魔女一樣，看 `.env.example`。
- 每一隻的 Developer Portal 都要打開 **Message Content Intent**。
- **要跟本體放在同一台主機**：如果你有用梅露露看守，她是看「在不在線」判斷機器人活著沒；放在別台的話，本體掛了這條連線還在，會讓她以為一切正常。

## 授權

MIT。角色名稱、人設的權利屬於《魔法少女ノ魔女裁判》官方。
