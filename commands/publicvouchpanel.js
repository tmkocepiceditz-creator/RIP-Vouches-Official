const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON, writeJSON } = require('../utils/db');
const { buildPublicLeaderboardEmbed } = require('../utils/leaderboard');
const { buildPublicRow } = require('../utils/panelUpdater');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('publicvouchpanel')
        .setDescription('Send or refresh the public vouch leaderboard panel in this channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guildId = interaction.guildId;

        const panel = readJSON('public_panel.json', {}, guildId);
        const embed = buildPublicLeaderboardEmbed(guildId);
        const row = buildPublicRow();

        if (panel.messageId && panel.channelId) {
            try {
                const channel = await interaction.client.channels.fetch(panel.channelId);
                const message = await channel.messages.fetch(panel.messageId);
                await message.edit({ embeds: [embed], components: [row] });
                return interaction.editReply({ content: '✅ Public vouch panel has been refreshed!' });
            } catch {
                // Message gone — create a new one
            }
        }

        const sent = await interaction.channel.send({ embeds: [embed], components: [row] });
        writeJSON('public_panel.json', { messageId: sent.id, channelId: sent.channelId }, guildId);
        await interaction.editReply({ content: '✅ Public vouch panel has been created!' });
    },
};
