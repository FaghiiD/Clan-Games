// commands/guess.js
const economy = require('../economy.js');

module.exports = {
  name: "guess",
  description: "خمن الكلمة",
  async execute(message) {
    // Words with 2-5 letters
    const words = [
      "cat", "dog", "sun", "car", "hat", "cup", "pen", "key", "box", "toy",
      "book", "tree", "fish", "bird", "moon", "star", "hand", "foot", "door", "wall",
      "house", "water", "apple", "happy", "green", "black", "white", "small", "large", "quick"
    ];
    const word = words[Math.floor(Math.random() * words.length)];
    
    const maxAttemptsPerPlayer = 6;
    const gameTime = 60 * 60 * 1000; // 60 minutes in milliseconds

    const msg = await message.channel.send(`🔠 الكلمة: ${word.split("").map(() => "_").join(" ")}\nكل لاعب لديه ${maxAttemptsPerPlayer} محاولات\nاكتب حرف واحد فقط!`);

    const playerAttempts = new Map(); // Track attempts per player
    const guessedLetters = new Set(); // Track all guessed letters
    let gameEnded = false;

    const filter = m => {
      if (m.author.bot) return false;
      if (!/^[a-zA-Z]$/.test(m.content)) return false;
      
      // Check if player has attempts left
      const attempts = playerAttempts.get(m.author.id) || 0;
      return attempts < maxAttemptsPerPlayer;
    };
    
    const collector = message.channel.createMessageCollector({ filter, time: gameTime });

    collector.on('collect', async m => {
      if (gameEnded) return;
      
      const letter = m.content.toLowerCase();
      const userId = m.author.id;
      
      // Initialize attempts for new players
      if (!playerAttempts.has(userId)) {
        playerAttempts.set(userId, 0);
      }

      const currentAttempts = playerAttempts.get(userId) + 1;
      playerAttempts.set(userId, currentAttempts);

      // Check if letter was already guessed by anyone
      if (guessedLetters.has(letter)) {
        const reply = await m.reply("هذا الحرف تم تخمينه من قبل!");
        setTimeout(() => reply.delete().catch(() => {}), 2000);
        playerAttempts.set(userId, currentAttempts - 1); // Don't count this attempt
        return;
      }

      guessedLetters.add(letter);
      
      // Check if letter is in the word
      const isCorrectLetter = word.toLowerCase().includes(letter);
      
      // Create display string
      const display = word.split("").map(l => 
        guessedLetters.has(l.toLowerCase()) ? l : "_"
      ).join(" ");

      // Check win condition
      if (!display.includes("_")) {
        gameEnded = true;
        economy.addCoins(userId, 20);
        message.channel.send(`🎉 مبروك ${m.author}! ربحت 20 🪙\nالكلمة كانت: **${word}**`);
        collector.stop();
        return;
      }

      // Give feedback to the player
      const remainingAttempts = maxAttemptsPerPlayer - currentAttempts;
      
      if (isCorrectLetter) {
        if (remainingAttempts > 0) {
          await m.reply(`✅ حرف صحيح! محاولات متبقية: ${remainingAttempts}/${maxAttemptsPerPlayer}`);
        } else {
          await m.reply(`✅ حرف صحيح! انتهت محاولاتك!`);
        }
      } else {
        if (remainingAttempts > 0) {
          await m.reply(`❌ حرف خاطئ! محاولات متبقية: ${remainingAttempts}/${maxAttemptsPerPlayer}`);
        } else {
          await m.reply(`❌ حرف خاطئ! انتهت محاولاتك!`);
        }
      }

      // Update the game message
      msg.edit(`🔠 الكلمة: ${display}\nالحروف المستخدمة: ${Array.from(guessedLetters).join(", ")}\nاللاعبون النشطون: ${Array.from(playerAttempts.keys()).filter(id => (playerAttempts.get(id) || 0) < maxAttemptsPerPlayer).length}`);
    });

    collector.on('end', () => {
      if (!gameEnded) {
        message.channel.send(`⏰ انتهى الوقت! الكلمة كانت: **${word}**`);
      }
    });
  }
};
