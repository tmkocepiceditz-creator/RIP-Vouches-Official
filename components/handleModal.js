const { readJSON, writeJSON } = require('../utils/db');
const { updateStaffPanel, updatePublicPanel } = require('../utils/panelUpdater');

const COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes

module.exports = async function handleModal(interaction) {
    // customId pattern: modal_staff_vouch_USERID or modal_public_scam_USERID
    const parts = interaction.customId.split('_');
    const panel  = parts[1]; // 'staff' or 'public'
    const type   = parts[2]; // 'vouch' or 'scam'
    const targetId = parts.slice(3).join('_'); // the user id
    const voterId  = interaction.user.id;
    const guildId  = interaction.guildId;

    // Block self-vouching
    if (voterId === targetId) {
        return interaction.reply({ content: '❌ You cannot vouch for yourself.', ephemeral: true });
    }

    // ── Cooldown check ──────────────────────────────────────────────────────
    const cooldowns = readJSON('cooldowns.json', {}, guildId);
    const cooldownKey = `${voterId}_${targetId}_${panel}_${type}`;
    const lastTime = cooldowns[cooldownKey] ?? 0;
    const now = Date.now();
    const remaining = COOLDOWN_MS - (now - lastTime);

    if (remaining > 0) {
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.ceil((remaining % 60000) / 1000);
        const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
        return interaction.reply({
            content: `⏳ You already submitted a ${type === 'scam' ? 'scam vouch' : 'vouch'} for this person recently. Please wait **${timeStr}**.`,
            ephemeral: true,
        });
    }

    // ── Read form values ────────────────────────────────────────────────────
    const reason = interaction.fields.getTextInputValue('reason');
    const date   = interaction.fields.getTextInputValue('date');

    // ── Save cooldown ───────────────────────────────────────────────────────
    cooldowns[cooldownKey] = now;
    writeJSON('cooldowns.json', cooldowns, guildId);

    // ── Apply vouch to the correct database ─────────────────────────────────
    const logEntry = { type, voterId, date, reason, timestamp: now };

    if (panel === 'staff') {
        const staffMembers = readJSON('staff_members.json', [], guildId);
        if (!staffMembers.includes(targetId)) {
            return interaction.reply({ content: '❌ This member has been removed from the staff leaderboard.', ephemeral: true });
        }

        const staffVouches = readJSON('staff_vouches.json', {}, guildId);
        if (!staffVouches[targetId]) staffVouches[targetId] = { vouches: 0, scamVouches: 0, log: [] };

        if (type === 'vouch') {
            staffVouches[targetId].vouches += 1;
        } else {
            staffVouches[targetId].scamVouches += 1;
        }
        staffVouches[targetId].log.push(logEntry);
        writeJSON('staff_vouches.json', staffVouches, guildId);

        await updateStaffPanel(interaction.client, guildId).catch(() => {});

        const total = type === 'vouch'
            ? staffVouches[targetId].vouches
            : staffVouches[targetId].scamVouches;

        const word = type === 'vouch' ? 'vouch' : 'scam vouch';

        await interaction.reply({
            content: `✅ Your **${word}** for <@${targetId}> has been recorded!\nThey now have **${total}** ${word}${total === 1 ? '' : 's'} on the staff leaderboard.`,
            ephemeral: true,
        });

    } else {
        // Public panel — auto-register target if not already tracked
        const publicVouches = readJSON('public_vouches.json', {}, guildId);
        if (!publicVouches[targetId]) publicVouches[targetId] = { vouches: 0, scamVouches: 0, log: [] };

        if (type === 'vouch') {
            publicVouches[targetId].vouches += 1;
        } else {
            publicVouches[targetId].scamVouches += 1;
        }
        publicVouches[targetId].log.push(logEntry);
        writeJSON('public_vouches.json', publicVouches, guildId);

        await updatePublicPanel(interaction.client, guildId).catch(() => {});

        const total = type === 'vouch'
            ? publicVouches[targetId].vouches
            : publicVouches[targetId].scamVouches;

        const word = type === 'vouch' ? 'vouch' : 'scam vouch';

        await interaction.reply({
            content: `✅ Your **${word}** for <@${targetId}> has been recorded!\nThey now have **${total}** ${word}${total === 1 ? '' : 's'} on the public leaderboard.`,
            ephemeral: true,
        });
    }
};
