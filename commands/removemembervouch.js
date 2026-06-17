const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON, writeJSON } = require('../utils/db');
const { updateStaffPanel } = require('../utils/panelUpdater');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removemembervouch')
        .setDescription('Remove a member from the staff vouch leaderboard')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addUserOption(o =>
            o.setName('member').setDescription('The member to remove').setRequired(true)),

    async execute(interaction) {
        const user = interaction.options.getUser('member');
        const guildId = interaction.guildId;
        const staffMembers = readJSON('staff_members.json', [], guildId);

        if (!staffMembers.includes(user.id)) {
            return interaction.reply({ content: `❌ ${user} is not on the staff vouch leaderboard.`, ephemeral: true });
        }

        writeJSON('staff_members.json', staffMembers.filter(id => id !== user.id), guildId);
        await updateStaffPanel(interaction.client, guildId).catch(() => {});

        await interaction.reply({ content: `✅ ${user} has been removed from the staff vouch leaderboard.`, ephemeral: true });
    },
};
