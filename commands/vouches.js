const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { readJSON } = require('../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('vouches')
        .setDescription('Show the vouch count of a specific member')
        .addUserOption(o =>
            o.setName('member').setDescription('The member to check').setRequired(true)),

    async execute(interaction) {
        const user = interaction.options.getUser('member');
        const guildId = interaction.guildId;

        const staffMembers = readJSON('staff_members.json', [], guildId);
        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        const publicVouches = readJSON('public_vouches.json', {}, guildId);

        const isStaff = staffMembers.includes(user.id);
        const staffData = staffVouches[user.id];
        const publicData = publicVouches[user.id];

        const embed = new EmbedBuilder()
            .setTitle(`📊 Vouches — ${user.username}`)
            .setThumbnail(user.displayAvatarURL())
            .setColor(0xf5c518)
            .setTimestamp();

        const fields = [];

        if (isStaff && staffData) {
            fields.push(
                { name: '🛡️ Staff Leaderboard Vouches', value: `**${staffData.vouches ?? 0}**`, inline: true },
                { name: '⛔ Staff Scam Vouches', value: `**${staffData.scamVouches ?? 0}**`, inline: true },
            );
        }

        if (publicData) {
            fields.push(
                { name: '🌐 Public Leaderboard Vouches', value: `**${publicData.vouches ?? 0}**`, inline: true },
            );
        }

        if (fields.length === 0) {
            embed.setDescription(`${user} has no vouch records yet.`);
        } else {
            embed.addFields(fields);
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },
};
