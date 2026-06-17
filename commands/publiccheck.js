const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { readJSON } = require('../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('publiccheck')
        .setDescription('Show all vouches on the public leaderboard (who vouched who, date, reason)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        const guildId = interaction.guildId;

        const publicVouches = readJSON('public_vouches.json', {}, guildId);
        const entries = Object.entries(publicVouches);

        if (entries.length === 0) {
            return interaction.editReply({ content: '❌ No public vouches recorded yet.' });
        }

        const embeds = [];

        for (const [memberId, data] of entries) {
            const allLogs = data.log ?? [];

            if (allLogs.length === 0) {
                embeds.push(
                    new EmbedBuilder()
                        .setTitle(`🌐 Public Vouch Log — <@${memberId}>`)
                        .setColor(0x57f287)
                        .setDescription('*No vouches recorded yet.*')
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
                                ? `🌐 Public Vouch Log — <@${memberId}> (${allLogs.length} entries)`
                                : `🌐 Public Vouch Log — <@${memberId}> (cont.)`
                        )
                        .setColor(0x57f287)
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
            await interaction.editReply({ content: '✅ All public vouch logs have been sent.' });
        }
    },
};
