// commands/memory.js
const economy = require('../economy.js');

module.exports = {
  name: "memory",
  description: "لعبة الذاكرة - احفظ التسلسل",
  async execute(message) {
    const symbols = ["🔴", "🟡", "🔵", "🟢", "🟣", "🟠"];
    const sequenceLength = 4;
    const sequence = [];
    
    // Generate random sequence
    for (let i = 0; i < sequenceLength; i++) {
      sequence.push(symbols[Math.floor(Math.random() * symbols.length)]);
    }

    // Show sequence for 5 seconds
    await message.channel.send(`🧠 **لعبة الذاكرة**\nاحفظ هذا التسلسل:\n${sequence.join(" ")}\n\n⏰ سأحذف الرسالة بعد 5 ثواني...`);

    // Wait 5 seconds then delete and ask for input
    setTimeout(async () => {
      try {
        await message.channel.bulkDelete(1);
      } catch (error) {
        // If can't delete, just continue
      }

      const questionMsg = await message.channel.send(`🔢 الآن اكتب التسلسل بالترتيب الصحيح!\nاستخدم المسافات بين الرموز\n⏰ لديك 30 ثانية!`);

      const filter = msg => !msg.author.bot;
      message.channel.awaitMessages({ filter, max: 1, time: 30000, errors: ['time'] })
        .then(collected => {
          const userInput = collected.first().content.trim();
          const userSequence = userInput.split(/\s+/);
          const winner = collected.first().author;

          // Check if sequences match
          let isCorrect = true;
          if (userSequence.length !== sequence.length) {
            isCorrect = false;
          } else {
            for (let i = 0; i < sequence.length; i++) {
              if (userSequence[i] !== sequence[i]) {
                isCorrect = false;
                break;
              }
            }
          }

          if (isCorrect) {
            economy.addCoins(winner.id, 25);
            message.channel.send(`🎉 مبروك ${winner}! التسلسل صحيح!\nالتسلسل كان: ${sequence.join(" ")}\nربحت 25 🪙`);
          } else {
            message.channel.send(`❌ تسلسل خاطئ! التسلسل الصحيح كان: ${sequence.join(" ")}`);
          }
        })
        .catch(() => {
          message.channel.send(`⏰ الوقت سالى! التسلسل الصحيح كان: ${sequence.join(" ")}`);
        });
    }, 5000);
  }
};
