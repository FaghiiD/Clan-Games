// commands/leaderboard.js
const economy = require('../economy.js');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: "leaderboard",
  description: "ترتيب الميمبرز",
  async execute(message) {
    const top = economy.leaderboard();
    if (!top.length) return message.reply("ما كاين حتى واحد عندو كوينز بعد 😅");

    const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];
    
    let leaderboardText = "";
    
    // Process users and get their usernames
    for (let i = 0; i < top.length; i++) {
      const user = top[i];
      const userId = user.ID.split('_')[1];
      const coins = user.data;
      const medal = medals[i] || `${i + 1}.`;
      
      // Try to get username from cache first, then fetch if needed
      let username = `User ${userId}`;
      try {
        const member = message.guild.members.cache.get(userId) || await message.guild.members.fetch(userId);
        if (member) {
          username = member.user.username;
        }
      } catch (error) {
        // If user not found, keep the fallback username
        console.log(`User ${userId} not found in guild`);
      }
      
      leaderboardText += `${medal} **${username}** — ${coins} 🪙\n`;
    }

    const leaderboardEmbed = new EmbedBuilder()
      .setTitle("🏆 قائمة المتصدرين")
      .setDescription(leaderboardText)
      .setColor(0xffd700)
      .setFooter({ text: "استخدم !daily للحصول على كوينز مجانية!" })
      .setTimestamp();

    message.channel.send({ embeds: [leaderboardEmbed] });
  }
};
