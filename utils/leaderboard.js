const { EmbedBuilder } = require('discord.js');
const { readJSON } = require('./db');

const MEDALS = ['🥇', '🥈', '🥉'];

/**
 * Builds the staff vouch leaderboard embed (top 10, approved members only).
 */
function buildStaffLeaderboardEmbed(guildId) {
    const staffMembers = readJSON('staff_members.json', [], guildId);
    const staffVouches = readJSON('staff_vouches.json', {}, guildId);

    const sorted = staffMembers
        .map(id => ({ id, count: staffVouches[id]?.vouches ?? 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    const lines = sorted.map((entry, i) => {
        const medal = MEDALS[i] ?? `**${i + 1}.**`;
        const word = entry.count === 1 ? 'vouch' : 'vouches';
        return `${medal} <@${entry.id}> — **${entry.count}** ${word}`;
    });

    return new EmbedBuilder()
        .setTitle('🛡️ Staff Vouch Leaderboard')
        .setColor(0x5865f2)
        .setDescription(lines.length > 0 ? lines.join('\n') : '*No staff members added yet.*')
        .setFooter({ text: 'Use the buttons below to vouch or report a scam vouch!' })
        .setTimestamp();
}

/**
 * Builds the public vouch leaderboard embed (top 10, all members).
 */
function buildPublicLeaderboardEmbed(guildId) {
    const publicVouches = readJSON('public_vouches.json', {}, guildId);

    const sorted = Object.entries(publicVouches)
        .map(([id, data]) => ({ id, count: data.vouches ?? 0 }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    const lines = sorted.map((entry, i) => {
        const medal = MEDALS[i] ?? `**${i + 1}.**`;
        const word = entry.count === 1 ? 'vouch' : 'vouches';
        return `${medal} <@${entry.id}> — **${entry.count}** ${word}`;
    });

    return new EmbedBuilder()
        .setTitle('🌐 Public Vouch Leaderboard')
        .setColor(0x57f287)
        .setDescription(lines.length > 0 ? lines.join('\n') : '*No vouches yet. Be the first!*')
        .setFooter({ text: 'Use the buttons below to vouch or report a scam vouch!' })
        .setTimestamp();
}

module.exports = { buildStaffLeaderboardEmbed, buildPublicLeaderboardEmbed };
