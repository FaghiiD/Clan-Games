// commands/coinflip.js
const economy = require('../economy.js');

module.exports = {
  name: "coinflip",
  description: "لعبة حظ: heads/tails مع إمكانية الرهان",
  async execute(message, args) {
    const choice = args[0];
    const betAmount = parseInt(args[1]) || 5; // Default bet is 5 coins
    
    if (!choice || !["heads", "tails"].includes(choice.toLowerCase())) {
      return message.reply("⚠️ استعمل: `!coinflip heads [مبلغ]` أو `!coinflip tails [مبلغ]`\nمثال: `!coinflip heads 10`");
    }

    const userCoins = economy.getCoins(message.author.id);
    
    if (betAmount > userCoins) {
      return message.reply(`❌ ماعندكش كفاية كوينز! عندك ${userCoins} 🪙 وبتطلب ${betAmount} 🪙`);
    }

    if (betAmount < 1) {
      return message.reply("❌ المبلغ لازم يكون أكبر من 0!");
    }

    // Deduct the bet amount
    economy.addCoins(message.author.id, -betAmount);

    const result = Math.random() < 0.5 ? "heads" : "tails";
    const winAmount = Math.floor(betAmount * 1.8); // 80% return on win
    
    if (choice.toLowerCase() === result) {
      economy.addCoins(message.author.id, winAmount);
      message.reply(`🎉 النتيجة ${result}! ربحت ${winAmount} 🪙\n(رهنت ${betAmount} 🪙)`);
    } else {
      message.reply(`😅 كانت ${result}! خسرت ${betAmount} 🪙\nحظ أوفر المرة الجاية!`);
    }
  }
};
