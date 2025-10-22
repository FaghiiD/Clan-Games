// commands/guessnumber.js
const economy = require('../economy.js');

module.exports = {
  name: "guessnumber",
  description: "خمن الرقم من 1 إلى 100",
  async execute(message) {
    const targetNumber = Math.floor(Math.random() * 100) + 1;
    const maxAttemptsPerPlayer = 3;

    const msg = await message.channel.send(`🔢 خمن الرقم من 1 إلى 100!\nكل لاعب لديه ${maxAttemptsPerPlayer} محاولات\nاكتب رقم واحد فقط!`);

    const playerAttempts = new Map(); // Track attempts per player
    let gameEnded = false;

    const filter = m => {
      if (m.author.bot) return false;
      if (!/^\d+$/.test(m.content)) return false;
      
      // Check if player has attempts left
      const attempts = playerAttempts.get(m.author.id) || 0;
      return attempts < maxAttemptsPerPlayer;
    };
    const collector = message.channel.createMessageCollector({ filter, time: 120000 });

    collector.on('collect', async m => {
      if (gameEnded) return;
      
      const guess = parseInt(m.content);
      const user = m.author;
      const userId = user.id;

      if (guess < 1 || guess > 100) {
        const reply = await m.reply("الرقم لازم يكون بين 1 و 100!");
        setTimeout(() => reply.delete().catch(() => {}), 2000);
        return;
      }

      // Initialize attempts for new players
      if (!playerAttempts.has(userId)) {
        playerAttempts.set(userId, 0);
      }

      const currentAttempts = playerAttempts.get(userId) + 1;
      playerAttempts.set(userId, currentAttempts);

      if (guess === targetNumber) {
        // Correct answer!
        gameEnded = true;
        const reward = Math.max(10, 20 - currentAttempts * 2); // More attempts = less reward
        economy.addCoins(user.id, reward);
        message.channel.send(`🎉 مبروك ${user}! الرقم كان **${targetNumber}**\nاستخدمت ${currentAttempts} محاولة وربحت ${reward} 🪙`);
        collector.stop();
        return;
      } else {
        // Wrong answer
        const remainingAttempts = maxAttemptsPerPlayer - currentAttempts;
        const hint = guess < targetNumber ? "أكبر" : "أصغر";
        
        if (remainingAttempts > 0) {
          // Still has attempts left
          await m.reply(`❌ الرقم ${hint}! محاولات متبقية: ${remainingAttempts}/${maxAttemptsPerPlayer}`);
        } else {
          // No more attempts - eliminate player
          const remainingPlayers = message.channel.members.filter(member => {
            if (member.user.bot) return false;
            const attempts = playerAttempts.get(member.user.id) || 0;
            return attempts < maxAttemptsPerPlayer;
          }).size;
          
          if (remainingPlayers > 0) {
            await m.reply(`❌ الرقم ${hint}! انتهت محاولاتك! تم إقصاؤك من اللعبة.\nالمتبقيين: ${remainingPlayers} لاعب`);
          }
        }
      }

      // Check if all players are eliminated
      const remainingPlayers = message.channel.members.filter(member => {
        if (member.user.bot) return false;
        const attempts = playerAttempts.get(member.user.id) || 0;
        return attempts < maxAttemptsPerPlayer;
      }).size;

      if (remainingPlayers === 0) {
        gameEnded = true;
        message.channel.send(`😔 كل اللاعبين تم إقصاؤهم! الرقم كان **${targetNumber}**`);
        collector.stop();
      }
    });

    collector.on('end', () => {
      if (!gameEnded) {
        message.channel.send("⏰ انتهى الوقت! اللعبة انتهت.");
      }
    });
  }
};