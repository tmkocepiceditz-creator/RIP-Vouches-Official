const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON } = require('../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('scamvouches')
        .setDescription('Show all scam vouches on the staff leaderboard')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guildId = interaction.guildId;

        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        const staffMembers = readJSON('staff_members.json', [], guildId);

        const embeds = [];

        for (const memberId of staffMembers) {
            const data = staffVouches[memberId];
            if (!data) continue;

            const scamLogs = (data.log ?? []).filter(e => e.type === 'scam');
            if (scamLogs.length === 0) continue;

            const lines = scamLogs.map((entry, i) =>
                `**${i + 1}.** <@${entry.voterId}> reported on **${entry.date}**\n> ${entry.reason}`
            );

            const chunks = [];
            let current = '';
            for (const line of lines) {
                if ((current + '\n' + line).length > 4000) {
                    chunks.push(current);
                    current = line;
                } else {
                    current = current ? current + '\n\n' + line : line;
                }
            }
            if (current) chunks.push(current);

            chunks.forEach((chunk, ci) => {
                embeds.push(
                    new EmbedBuilder()
                        .setTitle(ci === 0 ? `⛔ Scam Vouches — <@${memberId}> (${scamLogs.length} reports)` : `⛔ Scam Vouches — <@${memberId}> (cont.)`)
                        .setColor(0xed4245)
                        .setDescription(chunk)
                );
            });

            if (embeds.length >= 10) {
                await interaction.followUp({ embeds: embeds.splice(0, 10), ephemeral: true });
            }
        }

        if (embeds.length === 0) {
            return interaction.editReply({ content: '✅ No scam vouches recorded on the staff leaderboard.' });
        }

        await interaction.editReply({ embeds: embeds.slice(0, 10) });
    },
};
