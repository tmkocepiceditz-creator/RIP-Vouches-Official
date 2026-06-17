const {
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    ActionRowBuilder,
} = require('discord.js');
const { readJSON } = require('../utils/db');

/**
 * Shows a dropdown of members to vouch/scam for.
 * @param {import('discord.js').Interaction} interaction
 * @param {'staff'|'public'} panel
 * @param {'vouch'|'scam'} type
 * @param {boolean} update - whether to update the existing message
 */
module.exports = async function showDropdown(interaction, panel, type, update = false) {
    const guildId = interaction.guildId;
    let memberIds = [];

    if (panel === 'staff') {
        memberIds = readJSON('staff_members.json', [], guildId);
    } else {
        // Public: use members visible in the guild cache (no privileged intent needed)
        memberIds = interaction.guild.members.cache
            .filter(m => !m.user.bot)
            .map(m => m.id);
    }

    // Filter out the person clicking (no self-vouching)
    memberIds = memberIds.filter(id => id !== interaction.user.id);

    if (memberIds.length === 0) {
        const payload = {
            content: panel === 'staff'
                ? '❌ No staff members have been approved yet.'
                : '❌ No members found on the public leaderboard yet.',
            components: [],
            ephemeral: true,
        };
        return update ? interaction.update(payload) : interaction.reply(payload);
    }

    // Build options (max 25 per Discord limit)
    const options = [];
    for (const userId of memberIds.slice(0, 25)) {
        try {
            const user = await interaction.client.users.fetch(userId);
            options.push(
                new StringSelectMenuOptionBuilder()
                    .setLabel(user.username)
                    .setDescription(
                        type === 'vouch'
                            ? `Give a vouch to ${user.username}`
                            : `Report a scam vouch for ${user.username}`
                    )
                    .setValue(userId)
                    .setEmoji(type === 'vouch' ? '✅' : '⛔'),
            );
        } catch {
            // User no longer in server — skip
        }
    }

    if (options.length === 0) {
        const payload = {
            content: '❌ Could not load any members. Please try again.',
            components: [],
            ephemeral: true,
        };
        return update ? interaction.update(payload) : interaction.reply(payload);
    }

    const customId = `select_${panel}_${type}`;
    const select = new StringSelectMenuBuilder()
        .setCustomId(customId)
        .setPlaceholder(type === 'vouch' ? 'Select a member to vouch for...' : 'Select a member to scam report...')
        .addOptions(options);

    const row = new ActionRowBuilder().addComponents(select);

    const label = panel === 'staff' ? '🛡️ Staff' : '🌐 Public';
    const emoji = type === 'vouch' ? '✅' : '⛔';
    const action = type === 'vouch' ? 'vouch for' : 'scam report';

    const payload = {
        content: `${emoji} **Who would you like to ${action}?** (${label} Leaderboard)`,
        components: [row],
        ephemeral: true,
    };

    return update ? interaction.update(payload) : interaction.reply(payload);
};
