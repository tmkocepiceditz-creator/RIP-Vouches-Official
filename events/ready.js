const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'ready',
    once: true,

    async execute(client) {
        console.log(`[Ready] Logged in as ${client.user.tag} (${client.user.id})`);

        const commands = [];
        const commandsPath = path.join(__dirname, '..', 'commands');
        for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
            const command = require(path.join(commandsPath, file));
            if (command.data) commands.push(command.data.toJSON());
        }

        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

        try {
            if (process.env.GUILD_ID) {
                await rest.put(
                    Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID),
                    { body: commands },
                );
                console.log(`[Ready] Deployed ${commands.length} command(s) to guild ${process.env.GUILD_ID}`);
            } else {
                await rest.put(
                    Routes.applicationCommands(client.user.id),
                    { body: commands },
                );
                console.log(`[Ready] Deployed ${commands.length} command(s) globally`);
            }
        } catch (error) {
            console.error('[Ready] Command deploy failed:', error);
        }
    },
};
