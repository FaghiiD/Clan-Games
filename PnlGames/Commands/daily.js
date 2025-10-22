// commands/daily.js
const economy = require('../economy.js');

module.exports = {
  name: "daily",
  description: "احصل على مكافأة يومية",
  async execute(message) {
    const userId = message.author.id;
    const lastDaily = economy.getLastDaily(userId);
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    if (lastDaily && (now - lastDaily) < oneDay) {
      const timeLeft = oneDay - (now - lastDaily);
      const hours = Math.floor(timeLeft / (60 * 60 * 1000));
      const minutes = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));
      
      return message.reply(`⏰ لقد حصلت على مكافأتك اليومية بالفعل!\n⏱️ متبقى: ${hours} ساعة و ${minutes} دقيقة`);
    }

    const bonus = 50 + Math.floor(Math.random() * 50); // 50-100 coins
    economy.addCoins(userId, bonus);
    economy.setLastDaily(userId, now);

    message.reply(`🎁 مكافأة يومية!\n💰 حصلت على **${bonus}** 🪙\n📅 عد غدا للحصول على مكافأة أخرى!`);
  }
};
