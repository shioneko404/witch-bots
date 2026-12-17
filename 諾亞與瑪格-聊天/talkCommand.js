'use strict';

// 月代雪的 /說話頻道 指令：設定她會在哪些頻道說話。
// 名單外的頻道她完全不回應（chat/config.json 的 channelList）；名單每個伺服器分開，
// 存放方式見 lib/witchChat.js 開頭的說明。只有「管理伺服器」權限的人（或 WITCH_CHAT_OWNER_ID）能用。

const { MessageFlags, PermissionFlagsBits } = require('discord.js');

// 能選的頻道種類：文字、語音、分類、公告、討論串、舞台、論壇、媒體
const CHANNEL_TYPES = [0, 2, 4, 5, 10, 11, 12, 13, 15, 16];

const TALK_COMMAND = {
  name: 'talk-channel',
  name_localizations: { 'zh-TW': '說話頻道', 'zh-CN': '说话频道' },
  description: 'Choose where Yuki talks. She ignores every channel that is not on the list.',
  description_localizations: {
    'zh-TW': '設定月代雪會在哪些頻道說話（名單外的頻道完全不回應）',
    'zh-CN': '设定月代雪会在哪些频道说话（名单外的频道完全不回应）',
  },
  default_member_permissions: String(PermissionFlagsBits.ManageGuild),
  contexts: [0],
  integration_types: [0],
  options: [
    {
      type: 3, // 文字
      name: 'action',
      name_localizations: { 'zh-TW': '動作', 'zh-CN': '动作' },
      description: 'What to do',
      description_localizations: { 'zh-TW': '要做什麼', 'zh-CN': '要做什么' },
      required: true,
      choices: [
        { name: 'add', name_localizations: { 'zh-TW': '新增', 'zh-CN': '新增' }, value: 'add' },
        { name: 'remove', name_localizations: { 'zh-TW': '移除', 'zh-CN': '移除' }, value: 'remove' },
        { name: 'list', name_localizations: { 'zh-TW': '清單', 'zh-CN': '清单' }, value: 'list' },
        { name: 'clear all', name_localizations: { 'zh-TW': '全部清除', 'zh-CN': '全部清除' }, value: 'clear' },
      ],
    },
    {
      type: 7, // 頻道
      name: 'channel',
      name_localizations: { 'zh-TW': '頻道', 'zh-CN': '频道' },
      description: 'Channel or category (default: this channel)',
      description_localizations: {
        'zh-TW': '頻道或分類（沒選就是現在這個頻道；選分類的話底下的頻道都算）',
        'zh-CN': '频道或分类（没选就是现在这个频道；选分类的话底下的频道都算）',
      },
      channel_types: CHANNEL_TYPES,
      required: false,
    },
  ],
};

// 她在那個頻道看不看得到、能不能說話（分類不檢查）
async function cannotSpeak(interaction, channelId) {
  const channel = await interaction.client.channels.fetch(channelId).catch(() => null);
  if (!channel || channel.type === 4) return false;
  const me = interaction.guild?.members.me || (await interaction.guild?.members.fetchMe().catch(() => null));
  const perms = me && channel.permissionsFor?.(me);
  if (!perms) return false;
  const send = channel.isThread?.() ? 'SendMessagesInThreads' : 'SendMessages';
  return !perms.has(['ViewChannel', 'ReadMessageHistory', send]);
}

// 收到指令時呼叫；是 /說話頻道 才處理，回傳 true
async function handleTalkCommand(interaction, chat, { ownerId } = {}) {
  if (!interaction.isChatInputCommand?.() || interaction.commandName !== TALK_COMMAND.name) return false;
  const reply = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral, allowedMentions: { parse: [] } });
  try {
    const tc = chat?.talkChannels;
    const allowed = interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) || (ownerId && interaction.user.id === ownerId);
    const refusal = !interaction.inGuild() ? '這裡不行。'
      : !tc ? '……我現在沒辦法聽你說話。'
        : !allowed ? '這件事，只有管理這裡的人才能決定。' : null;
    if (refusal) {
      await reply(refusal);
      return true;
    }

    const guildId = interaction.guildId;
    const action = interaction.options.getString('action', true);
    const picked = interaction.options.getChannel('channel');
    const channelId = picked?.id || interaction.channelId;
    const isCategory = picked?.type === 4;
    // 這裡還沒開放聊天（典獄長的 /聊天開關）的話，提醒一下
    const closedNote = async () => ((await tc.chatAllowed(guildId).catch(() => true))
      ? '' : '\n-# 不過這裡還沒開放和我說話，要等擁有者開放之後才算數。');

    let text;
    if (action === 'list') {
      const ids = await tc.list(guildId);
      text = ids.length
        ? `我會回應的地方：\n${ids.map((id) => `- <#${id}>`).join('\n')}`
        : '名單是空的。在這裡，我不會回應任何人。';
      if (ids.length) text += await closedNote();
    } else if (action === 'clear') {
      const n = await tc.clear(guildId);
      text = n ? `都清掉了（${n} 個）。在這裡，我不會再回應任何人。` : '名單本來就是空的。';
    } else if (action === 'add') {
      const added = await tc.add(guildId, channelId);
      text = added
        ? `記下了。之後在 <#${channelId}>${isCategory ? ' 底下的頻道' : ' '}呼喚我，我會回應。`
        : `<#${channelId}> 本來就在名單上。`;
      if (await cannotSpeak(interaction, channelId)) text += '\n-# 不過我在那裡看不到訊息或不能說話，要先給我權限。';
      text += await closedNote();
    } else if (action === 'remove') {
      const removed = await tc.remove(guildId, channelId);
      text = removed ? `<#${channelId}> 已經從名單上拿掉了。` : `<#${channelId}> 本來就不在名單上。`;
    } else {
      text = '……我聽不懂你要做什麼。';
    }
    await reply(text);
  } catch (e) {
    console.error('[talk-channel] 錯誤：', e.message);
    if (!interaction.replied) await reply('……出了點問題。再試一次吧。').catch(() => {});
  }
  return true;
}

module.exports = { TALK_COMMAND, CHANNEL_TYPES, handleTalkCommand };
