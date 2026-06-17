const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
} = require('discord.js');

/**
 * Parses customId like "select_staff_vouch" or "select_public_scam"
 * then shows the modal form.
 */
module.exports = async function handleSelect(interaction) {
    const [, panel, type] = interaction.customId.split('_'); // e.g. ['select','staff','vouch']
    const targetId = interaction.values[0];

    let targetUsername = 'Unknown User';
    try {
        const user = await interaction.client.users.fetch(targetId);
        targetUsername = user.username;
    } catch { /* ignore */ }

    const isScam = type === 'scam';
    const isStaff = panel === 'staff';

    const modal = new ModalBuilder()
        .setCustomId(`modal_${panel}_${type}_${targetId}`)
        .setTitle(isScam ? `⛔ Scam Vouch — ${targetUsername}` : `✅ Vouch — ${targetUsername}`);

    // Q1 — Reason
    const reasonInput = new TextInputBuilder()
        .setCustomId('reason')
        .setLabel('Why do you want to ' + (isScam ? 'scam vouch' : 'vouch') + ' this member?')
        .setPlaceholder(isScam ? 'Scammed my 10 Skeles.' : 'Very trustworthy trader, fast and reliable.')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true)
        .setMaxLength(500);

    // Q2 — Date
    const dateInput = new TextInputBuilder()
        .setCustomId('date')
        .setLabel('What is the date today?')
        .setPlaceholder('15/06/2026')
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(20);

    const components = [
        new ActionRowBuilder().addComponents(reasonInput),
        new ActionRowBuilder().addComponents(dateInput),
    ];

    // Q3 — Only for staff scam vouch
    if (isScam && isStaff) {
        const proofInput = new TextInputBuilder()
            .setCustomId('proof')
            .setLabel('Send the proof in tickets!')
            .setPlaceholder('Open a ticket and send your proof there.')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(200);
        components.push(new ActionRowBuilder().addComponents(proofInput));
    }

    modal.addComponents(components);
    await interaction.showModal(modal);
};
