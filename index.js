const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
    ],
});

client.commands = new Collection();

// Load commands
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
        client.commands.set(command.data.name, command);
        console.log(`[Commands] Loaded: ${command.data.name}`);
    } else {
        console.warn(`[Commands] Skipped ${file} — missing "data" or "execute".`);
    }
}

// Load events
const eventsPath = path.join(__dirname, 'events');
for (const file of fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'))) {
    const event = require(path.join(eventsPath, file));
    if (event.once) {
        client.once(event.name, (...args) => event.execute(client, ...args));
    } else {
        client.on(event.name, (...args) => event.execute(client, ...args));
    }
}

client.on('error', (error) => console.error('[Client Error]', error));
process.on('unhandledRejection', (error) => console.error('[Unhandled Rejection]', error));

client.login(process.env.TOKEN)
    .then(() => console.log('[Bot] Login successful.'))
    .catch((err) => console.error('[Bot] Login failed:', err));
