// commands/fasttype.js
const economy = require('../economy.js');

module.exports = {
  name: "fasttype",
  description: "أسرع واحد يكتب الكلمة",
  async execute(message) {
    const words = ["synchronization", "development", "discordbot", "javascript", "programming", "computer", "gaming", "music", "keyboard", "challenge"];
    const randomWord = words[Math.floor(Math.random() * words.length)];

    await message.channel.send(`⏱️ أول واحد يكتب: **${randomWord}**\n⏰ لديك 20 ثانية!`);

    const eliminated = new Set();
    let gameEnded = false;

    const filter = msg => !msg.author.bot && !eliminated.has(msg.author.id);
    const collector = message.channel.createMessageCollector({ filter, time: 20000 });

    collector.on('collect', async msg => {
      if (gameEnded) return;
      
      const user = msg.author;
      
      if (msg.content.toLowerCase() === randomWord.toLowerCase()) {
        // Correct answer!
        gameEnded = true;
        economy.addCoins(user.id, 15);
        message.channel.send(`🎉 مبروك ${user}! ربحت 15 🪙\nالكلمة كانت: **${randomWord}**`);
        collector.stop();
      } else {
        // Wrong answer - eliminate player
        eliminated.add(user.id);
        const remainingPlayers = message.channel.members.filter(member => 
          !member.user.bot && !eliminated.has(member.user.id)
        ).size;
        
        if (remainingPlayers > 0) {
          await msg.reply(`❌ كلمة خاطئة! تم إقصاؤك من اللعبة.\nالمتبقيين: ${remainingPlayers} لاعب`);
        }
      }
    });

    collector.on('end', () => {
      if (!gameEnded) {
        message.channel.send(`⌛ الوقت سالى! محدش كتبها صح 😅\nالكلمة كانت: **${randomWord}**`);
      }
    });
  }
};
