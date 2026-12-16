'use strict';

// 魔女聊天的「外掛」程序：諾亞（連結預覽）和瑪格（點歌台）原本的程式是別人寫的開源專案，
// 不方便直接改，所以這裡用同一個 bot token 另外開一條連線，只負責聊天。
// 兩隻原本的功能完全不動；這支程式掛了也只是不能聊天而已。
// 只會聊天的月代雪（大魔女）也住在這裡，用她自己的 bot token。
//
// 注意：要跟原本的 bot 放在同一台主機（梅露露看「在不在線」判斷主機活著沒，
// 放在別台的話，原本的 bot 掛了這條連線還在，會讓她以為一切正常）。

require('dotenv').config();
// 魔女聊天的共用設定（Gemini 金鑰等）放在另一個檔案，.env 的 WITCH_CHAT_ENV 指向它
if (process.env.WITCH_CHAT_ENV) require('dotenv').config({ path: process.env.WITCH_CHAT_ENV });
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits } = require('discord.js');
const { createWitchChat } = require('./lib/witchChat');

// token 直接讀原本 bot 的設定檔，不另外複製一份
function read(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}
function tokenFromEnv(file) {
  const m = read(file).match(/^\s*DISCORD_TOKEN\s*=\s*"?([^"\r\n]+)"?/m);
  return m ? m[1].trim() : null;
}
function tokenFromHocon(file) {
  const m = read(file).match(/^\s*token\s*=\s*"([^"]+)"/m);
  return m ? m[1] : null;
}

// 瑪格的音樂指令是「@瑪格 play 歌名」這種格式（前綴就是 @她）。
// 這種訊息交給音樂 bot 處理，聊天不回。
const MARGO_COMMANDS = new Set([
  'help', 'about', 'ping', 'settings', 'status', 'lang', 'language',
  'lyrics', 'nowplaying', 'np', 'current', 'play', 'playlist', 'playlists', 'pls',
  'queue', 'list', 'remove', 'delete', 'scsearch', 'search', 'ytsearch', 'shuffle',
  'skip', 'voteskip', 'seek', 'resume', 'clear',
  'prefix', 'setprefix', 'setdj', 'setskip', 'setskippercent', 'skippercent', 'setskipratio',
  'settc', 'setvc', 'forceremove', 'forcedelete', 'modremove', 'moddelete', 'modelete',
  'forceskip', 'modskip', 'movetrack', 'move', 'pause', 'playnext', 'queuetype', 'repeat',
  'skipto', 'jumpto', 'stop', 'leave', 'volume', 'vol',
  'autoplaylist', 'debug', 'eval', 'setavatar', 'setgame', 'setname', 'setstatus', 'shutdown',
]);
function isMargoCommand(message, client) {
  const m = message.content.match(/^\s*<@!?(\d+)>\s*(\S+)/);
  if (!m || m[1] !== client.user.id) return false;
  return MARGO_COMMANDS.has(m[2].toLowerCase());
}

const characters = [
  {
    key: 'noa',
    token: () => tokenFromEnv(process.env.NOA_ENV_FILE || '/home/bot/noa-bot/.env'),
  },
  {
    key: 'margo',
    token: () => tokenFromHocon(process.env.MARGO_CONFIG_FILE || '/home/bot/margo-nvc/config.txt'),
    skip: isMargoCommand,
  },
  {
    // 月代雪（大魔女）只有聊天、沒有原本的 bot，token 直接填在這支程式的 .env（YUKI_TOKEN）。
    // 她是最大的劇透，所以只在劇透模式的伺服器／頻道聊天（chat/config.json 的 spoilerOnly）
    key: 'yuki',
    token: () => (process.env.YUKI_TOKEN || '').trim() || null,
  },
];

const only = (process.env.WITCH_CHAT_ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);

for (const c of characters) {
  if (only.length && !only.includes(c.key)) continue;
  const token = c.token();
  if (!token) {
    console.error(`[${c.key}] 找不到 token，跳過`);
    continue;
  }
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  });
  const chat = createWitchChat(client, { dir: path.join(__dirname, 'characters', c.key) });
  client.on('messageCreate', (message) => {
    if (c.skip && c.skip(message, client)) return;
    chat.handle(message);
  });
  client.once('clientReady', () => console.log(`[${c.key}] 已登入：${client.user.tag}`));
  client.on('error', (err) => console.error(`[${c.key}] 連線錯誤：`, err.message));
  client.login(token).catch((err) => console.error(`[${c.key}] 登入失敗：`, err.message));
}
