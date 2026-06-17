module.exports = {
    name: 'interactionCreate',

    async execute(client, interaction) {
        try {
            // ── Slash commands ──────────────────────────────────────────────
            if (interaction.isChatInputCommand()) {
                const command = client.commands.get(interaction.commandName);
                if (!command) return;
                console.log(`[Command] /${interaction.commandName} by ${interaction.user.tag}`);
                await command.execute(interaction);
                return;
            }

            // ── Buttons ─────────────────────────────────────────────────────
            if (interaction.isButton()) {
                const id = interaction.customId;

                // Staff panel buttons → show staff member dropdown
                if (id === 'staff_vouch_button' || id === 'staff_scam_button') {
                    const type = id === 'staff_vouch_button' ? 'vouch' : 'scam';
                    await require('../components/showDropdown')(interaction, 'staff', type, false);
                    return;
                }

                // Public panel buttons → show public member dropdown
                if (id === 'public_vouch_button' || id === 'public_scam_button') {
                    const type = id === 'public_vouch_button' ? 'vouch' : 'scam';
                    await require('../components/showDropdown')(interaction, 'public', type, false);
                    return;
                }

                // Go back buttons
                if (id === 'go_back_staff_vouch')   { await require('../components/showDropdown')(interaction, 'staff', 'vouch', true);  return; }
                if (id === 'go_back_staff_scam')    { await require('../components/showDropdown')(interaction, 'staff', 'scam', true);   return; }
                if (id === 'go_back_public_vouch')  { await require('../components/showDropdown')(interaction, 'public', 'vouch', true); return; }
                if (id === 'go_back_public_scam')   { await require('../components/showDropdown')(interaction, 'public', 'scam', true);  return; }
            }

            // ── Select menus ─────────────────────────────────────────────────
            if (interaction.isStringSelectMenu()) {
                // Pattern: select_staff_vouch / select_public_scam
                if (interaction.customId.startsWith('select_')) {
                    await require('../components/handleSelect')(interaction);
                    return;
                }
            }

            // ── Modals ────────────────────────────────────────────────────────
            if (interaction.isModalSubmit()) {
                // Pattern: modal_staff_vouch_USERID / modal_public_scam_USERID
                if (interaction.customId.startsWith('modal_')) {
                    await require('../components/handleModal')(interaction);
                    return;
                }
            }

        } catch (error) {
            console.error('[Interaction Error]', error);
            const payload = { content: '❌ Something went wrong. Please try again.', ephemeral: true };
            try {
                if (interaction.replied || interaction.deferred) await interaction.followUp(payload);
                else await interaction.reply(payload);
            } catch { /* timed out */ }
        }
    },
};
