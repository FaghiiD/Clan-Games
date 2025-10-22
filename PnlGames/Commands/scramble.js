// commands/scramble.js
const economy = require('../economy.js');

module.exports = {
  name: "scramble",
  description: "لعبة خلط الحروف - رتب الكلمة",
  async execute(message) {
    const words = [
      { word: "computer", arabic: "كمبيوتر" },
      { word: "discord", arabic: "ديسكورد" },
      { word: "javascript", arabic: "جافا سكريبت" },
      { word: "programming", arabic: "برمجة" },
      { word: "gaming", arabic: "ألعاب" },
      { word: "music", arabic: "موسيقى" },
      { word: "morocco", arabic: "المغرب" },
      { word: "football", arabic: "كرة القدم" },
      { word: "keyboard", arabic: "لوحة المفاتيح" },
      { word: "challenge", arabic: "تحدي" },
      { word: "synchronization", arabic: "تزامن" },
      { word: "development", arabic: "تطوير" }
    ];

    const randomWord = words[Math.floor(Math.random() * words.length)];
    
    // Scramble the word
    const scrambled = randomWord.word.split('').sort(() => Math.random() - 0.5).join('');
    
    // Make sure it's actually scrambled
    let scrambledWord = scrambled;
    while (scrambledWord === randomWord.word) {
      scrambledWord = randomWord.word.split('').sort(() => Math.random() - 0.5).join('');
    }

    await message.channel.send(`🔤 **لعبة خلط الحروف**\nرتب هذه الحروف لتكوين كلمة:\n**${scrambledWord.toUpperCase()}**\n\n💡 تلميح: ${randomWord.arabic}\n⏰ لديك 20 ثانية!`);

    const eliminated = new Set();
    let gameEnded = false;

    const filter = msg => !msg.author.bot && !eliminated.has(msg.author.id);
    const collector = message.channel.createMessageCollector({ filter, time: 20000 });

    collector.on('collect', async msg => {
      if (gameEnded) return;
      
      const user = msg.author;
      
      if (msg.content.toLowerCase() === randomWord.word.toLowerCase()) {
        // Correct answer!
        gameEnded = true;
        economy.addCoins(user.id, 18);
        message.channel.send(`🎉 مبروك ${user}! الكلمة صحيحة!\nالكلمة كانت: **${randomWord.word}**\nربحت 18 🪙`);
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
        message.channel.send(`⏰ الوقت سالى! الكلمة الصحيحة كانت: **${randomWord.word}**`);
      }
    });
  }
};
