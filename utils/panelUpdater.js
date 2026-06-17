const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const { readJSON } = require('./db');
const { buildStaffLeaderboardEmbed, buildPublicLeaderboardEmbed } = require('./leaderboard');

function buildStaffRow() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('staff_vouch_button').setLabel('✅ Vouch').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('staff_scam_button').setLabel('⛔ Scam Vouch').setStyle(ButtonStyle.Danger),
    );
}

function buildPublicRow() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('public_vouch_button').setLabel('✅ Vouch').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('public_scam_button').setLabel('⛔ Scam Vouch').setStyle(ButtonStyle.Danger),
    );
}

async function updateStaffPanel(client, guildId) {
    const panel = readJSON('staff_panel.json', {}, guildId);
    if (!panel.messageId || !panel.channelId) return;
    try {
        const channel = await client.channels.fetch(panel.channelId);
        if (!channel?.isTextBased()) return;
        const message = await channel.messages.fetch(panel.messageId);
        await message.edit({ embeds: [buildStaffLeaderboardEmbed(guildId)], components: [buildStaffRow()] });
        console.log(`[Panel] Staff leaderboard updated for guild ${guildId}.`);
    } catch (err) {
        console.error('[Panel] Failed to update staff panel:', err.message);
    }
}

async function updatePublicPanel(client, guildId) {
    const panel = readJSON('public_panel.json', {}, guildId);
    if (!panel.messageId || !panel.channelId) return;
    try {
        const channel = await client.channels.fetch(panel.channelId);
        if (!channel?.isTextBased()) return;
        const message = await channel.messages.fetch(panel.messageId);
        await message.edit({ embeds: [buildPublicLeaderboardEmbed(guildId)], components: [buildPublicRow()] });
        console.log(`[Panel] Public leaderboard updated for guild ${guildId}.`);
    } catch (err) {
        console.error('[Panel] Failed to update public panel:', err.message);
    }
}

module.exports = { updateStaffPanel, updatePublicPanel, buildStaffRow, buildPublicRow };
