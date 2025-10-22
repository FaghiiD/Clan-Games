// index.js
require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const fs = require('fs');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.commands = new Map();
const commandFiles = fs.readdirSync('./Commands').filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(`./Commands/${file}`);
  client.commands.set(command.name, command);
}

const PREFIX = process.env.PREFIX || '!';

client.on('ready', () => {
  console.log(`${client.user.tag} is online!`);
});

client.on('messageCreate', async message => {
  if (!message.content.startsWith(PREFIX) || message.author.bot) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);

  if (command) {
    try {
      console.log(`Executing command: ${commandName} by ${message.author.tag}`);
      await command.execute(message, args);
    } catch (err) {
      console.error('Command error:', err);
      message.reply(`وقع خطأ داخلي فالأمر.\n\`\`\`${err.message}\`\`\``);
    }
  } else {
    message.reply(`❌ الأمر \`${commandName}\` غير موجود!`);
  }
});

client.login(process.env.TOKEN);
