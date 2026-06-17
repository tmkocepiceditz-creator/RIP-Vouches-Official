const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON, writeJSON } = require('../utils/db');
const { buildStaffLeaderboardEmbed } = require('../utils/leaderboard');
const { buildStaffRow } = require('../utils/panelUpdater');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('staffvouchpanel')
        .setDescription('Send or refresh the staff vouch leaderboard panel in this channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guildId = interaction.guildId;

        const panel = readJSON('staff_panel.json', {}, guildId);
        const embed = buildStaffLeaderboardEmbed(guildId);
        const row = buildStaffRow();

        if (panel.messageId && panel.channelId) {
            try {
                const channel = await interaction.client.channels.fetch(panel.channelId);
                const message = await channel.messages.fetch(panel.messageId);
                await message.edit({ embeds: [embed], components: [row] });
                return interaction.editReply({ content: '✅ Staff vouch panel has been refreshed!' });
            } catch {
                // Message gone — create a new one
            }
        }

        const sent = await interaction.channel.send({ embeds: [embed], components: [row] });
        writeJSON('staff_panel.json', { messageId: sent.id, channelId: sent.channelId }, guildId);
        await interaction.editReply({ content: '✅ Staff vouch panel has been created!' });
    },
};
