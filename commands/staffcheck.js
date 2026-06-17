const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON } = require('../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('staffcheck')
        .setDescription('Show all vouches on the staff leaderboard (who vouched who, date, reason)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guildId = interaction.guildId;

        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        const staffMembers = readJSON('staff_members.json', [], guildId);

        if (staffMembers.length === 0) {
            return interaction.editReply({ content: '❌ No staff members on the leaderboard yet.' });
        }

        const embeds = [];

        for (const memberId of staffMembers) {
            const data = staffVouches[memberId] ?? { vouches: 0, scamVouches: 0, log: [] };
            const allLogs = data.log ?? [];

            if (allLogs.length === 0) {
                embeds.push(
                    new EmbedBuilder()
                        .setTitle(`🛡️ Staff Vouch Log — <@${memberId}>`)
                        .setColor(0x5865f2)
                        .setDescription('*No vouches or scam vouches recorded yet.*')
                );
                continue;
            }

            const lines = allLogs.map((entry, i) => {
                const typeLabel = entry.type === 'scam' ? '⛔ Scam Vouch' : '✅ Vouch';
                return [
                    `**Entry #${i + 1} — ${typeLabel}**`,
                    `👤 **Submitted by:** <@${entry.voterId}>`,
                    `❓ **Why vouch/scam vouch this member?**`,
                    `> ${entry.reason}`,
                    `📅 **Date:** ${entry.date}`,
                ].join('\n');
            });

            const chunks = [];
            let current = '';
            for (const line of lines) {
                const next = current ? current + '\n\n' + line : line;
                if (next.length > 4000) {
                    chunks.push(current);
                    current = line;
                } else {
                    current = next;
                }
            }
            if (current) chunks.push(current);

            chunks.forEach((chunk, ci) => {
                embeds.push(
                    new EmbedBuilder()
                        .setTitle(
                            ci === 0
                                ? `🛡️ Staff Vouch Log — <@${memberId}> (${allLogs.length} entries)`
                                : `🛡️ Staff Vouch Log — <@${memberId}> (cont.)`
                        )
                        .setColor(0x5865f2)
                        .setDescription(chunk)
                        .setTimestamp()
                );
            });

            if (embeds.length >= 10) {
                await interaction.followUp({ embeds: embeds.splice(0, 10), ephemeral: true });
            }
        }

        if (embeds.length > 0) {
            await interaction.editReply({ embeds: embeds.slice(0, 10) });
        } else {
            await interaction.editReply({ content: '✅ All staff vouch logs have been sent.' });
        }
    },
};
