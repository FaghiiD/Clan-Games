// commands/math.js
const economy = require('../economy.js');

module.exports = {
  name: "math",
  description: "حل العملية الحسابية",
  async execute(message) {
    const operations = ['+', '-', '*'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let a, b, correct;
    
    switch(operation) {
      case '+':
        a = Math.floor(Math.random() * 50) + 1;
        b = Math.floor(Math.random() * 50) + 1;
        correct = a + b;
        break;
      case '-':
        a = Math.floor(Math.random() * 50) + 25;
        b = Math.floor(Math.random() * 25) + 1;
        correct = a - b;
        break;
      case '*':
        a = Math.floor(Math.random() * 12) + 1;
        b = Math.floor(Math.random() * 12) + 1;
        correct = a * b;
        break;
    }

    await message.channel.send(`💡 احسب: **${a} ${operation} ${b}**\n⏰ لديك 20 ثانية!`);

    const eliminated = new Set();
    let gameEnded = false;

    const filter = msg => !msg.author.bot && !isNaN(msg.content) && !eliminated.has(msg.author.id);
    const collector = message.channel.createMessageCollector({ filter, time: 20000 });

    collector.on('collect', async msg => {
      if (gameEnded) return;
      
      const answer = parseInt(msg.content);
      const user = msg.author;
      
      if (answer === correct) {
        // Correct answer!
        gameEnded = true;
        economy.addCoins(user.id, 12);
        message.channel.send(`✅ ${user} جاوب صح! ربحت 12 🪙\nالإجابة الصحيحة كانت: **${correct}**`);
        collector.stop();
      } else {
        // Wrong answer - eliminate player
        eliminated.add(user.id);
        const remainingPlayers = message.channel.members.filter(member => 
          !member.user.bot && !eliminated.has(member.user.id)
        ).size;
        
        if (remainingPlayers > 0) {
          await msg.reply(`❌ إجابة خاطئة! تم إقصاؤك من اللعبة.\nالمتبقيين: ${remainingPlayers} لاعب`);
        }
      }
    });

    collector.on('end', () => {
      if (!gameEnded) {
        message.channel.send(`⏰ الوقت سالى! محدش جاوب صح.\nالإجابة الصحيحة كانت: **${correct}**`);
      }
    });
  }
};
