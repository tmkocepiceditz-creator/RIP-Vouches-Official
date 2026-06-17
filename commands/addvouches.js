const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON, writeJSON } = require('../utils/db');
const { updateStaffPanel } = require('../utils/panelUpdater');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addvouches')
        .setDescription('Manually add vouches to a staff leaderboard member')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addUserOption(o =>
            o.setName('member').setDescription('The staff member').setRequired(true))
        .addIntegerOption(o =>
            o.setName('amount').setDescription('Number of vouches to add').setRequired(true).setMinValue(1)),

    async execute(interaction) {
        const user = interaction.options.getUser('member');
        const amount = interaction.options.getInteger('amount');
        const guildId = interaction.guildId;

        const staffMembers = readJSON('staff_members.json', [], guildId);
        if (!staffMembers.includes(user.id)) {
            return interaction.reply({ content: `❌ ${user} is not on the staff vouch leaderboard.`, ephemeral: true });
        }

        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        if (!staffVouches[user.id]) staffVouches[user.id] = { vouches: 0, scamVouches: 0, log: [] };

        staffVouches[user.id].vouches += amount;
        writeJSON('staff_vouches.json', staffVouches, guildId);

        await updateStaffPanel(interaction.client, guildId).catch(() => {});

        await interaction.reply({
            content: `✅ Added **${amount}** vouch(es) to ${user}. They now have **${staffVouches[user.id].vouches}** total.`,
            ephemeral: true,
        });
    },
};
