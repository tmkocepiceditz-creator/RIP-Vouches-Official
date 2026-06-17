const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON, writeJSON } = require('../utils/db');
const { updateStaffPanel } = require('../utils/panelUpdater');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('addmembervouch')
        .setDescription('Add a member to the staff vouch leaderboard')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addUserOption(o =>
            o.setName('member').setDescription('The member to add').setRequired(true)),

    async execute(interaction) {
        const user = interaction.options.getUser('member');
        const guildId = interaction.guildId;

        if (user.bot) {
            return interaction.reply({ content: '❌ You cannot add bots to the staff vouch list.', ephemeral: true });
        }

        const staffMembers = readJSON('staff_members.json', [], guildId);
        if (staffMembers.includes(user.id)) {
            return interaction.reply({ content: `❌ ${user} is already on the staff vouch leaderboard.`, ephemeral: true });
        }

        staffMembers.push(user.id);
        writeJSON('staff_members.json', staffMembers, guildId);

        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        if (!staffVouches[user.id]) {
            staffVouches[user.id] = { vouches: 0, scamVouches: 0, log: [] };
            writeJSON('staff_vouches.json', staffVouches, guildId);
        }

        await updateStaffPanel(interaction.client, guildId).catch(() => {});

        await interaction.reply({ content: `✅ ${user} has been added to the staff vouch leaderboard.`, ephemeral: true });
    },
};
