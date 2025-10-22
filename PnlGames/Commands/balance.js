// commands/balance.js
const economy = require('../economy.js');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: "balance",
  description: "تحقق من رصيدك",
  async execute(message, args) {
    const user = message.mentions.users.first() || message.author;
    const coins = economy.getCoins(user.id);
    
    const embed = new EmbedBuilder()
      .setColor(0x00ff00)
      .setTitle(`💰 رصيد ${user.username}`)
      .setDescription(`**${coins}** 🪙`)
      .setThumbnail(user.displayAvatarURL())
      .setFooter({ text: "استخدم !daily للحصول على مكافأة يومية!" });

    message.channel.send({ embeds: [embed] });
  }
};
