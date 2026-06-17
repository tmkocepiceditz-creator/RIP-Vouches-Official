const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'database');

/**
 * Returns the per-guild database folder, creating it if needed.
 */
function guildDir(guildId) {
    if (!guildId) throw new Error('[DB] guildId is required for per-server data isolation.');
    const dir = path.join(DB_DIR, 'guilds', guildId);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
}

/**
 * Reads a JSON file scoped to a specific guild.
 * Returns the default value if the file doesn't exist or is corrupted.
 */
function readJSON(filename, defaultValue = {}, guildId) {
    const filePath = path.join(guildDir(guildId), filename);
    try {
        if (!fs.existsSync(filePath)) return defaultValue;
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch {
        console.error(`[DB] Failed to read ${filename} for guild ${guildId}, returning default.`);
        return defaultValue;
    }
}

/**
 * Writes a value to a JSON file scoped to a specific guild.
 * Writes atomically to prevent corruption on crash.
 */
function writeJSON(filename, data, guildId) {
    const filePath = path.join(guildDir(guildId), filename);
    const tempPath = filePath + '.tmp';
    try {
        fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
        fs.renameSync(tempPath, filePath);
    } catch (err) {
        console.error(`[DB] Failed to write ${filename} for guild ${guildId}:`, err.message);
    }
}

module.exports = { readJSON, writeJSON };

