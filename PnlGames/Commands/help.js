// commands/help.js
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: "help",
  description: "عرض جميع الأوامر المتاحة",
  async execute(message, args) {
    console.log('Help command executed by:', message.author.tag);
    
    const commands = [
      "**🎮 ألعاب:**",
      "`!coinflip heads/tails [مبلغ]` - لعبة العملة المعدنية مع رهان",
      "`!rps rock/paper/scissors [مبلغ]` - لعبة حجر ورقة مقص مع رهان",
      "`!fasttype` - لعبة الكتابة السريعة",
      "`!guess` - لعبة تخمين الكلمة",
      "`!guessnumber` - لعبة تخمين الرقم (1-100)",
      "`!math` - لعبة الحسابات",
      "`!trivia` - لعبة أسئلة عامة",
      "`!memory` - لعبة الذاكرة (احفظ التسلسل)",
      "`!scramble` - لعبة خلط الحروف",
      "",
      "**💰 الاقتصاد:**",
      "`!balance [@user]` - عرض رصيدك أو رصيد مستخدم آخر",
      "`!daily` - الحصول على مكافأة يومية",
      "`!leaderboard` - قائمة المتصدرين",
      "",
      "**❓ مساعدة:**",
      "`!help` - عرض هذه الرسالة"
    ];

    const helpEmbed = new EmbedBuilder()
      .setTitle("📚 قائمة الأوامر")
      .setDescription(commands.join("\n"))
      .setColor(0x0099ff)
      .setFooter({ text: "استخدم !daily للحصول على كوينز مجانية!" });

    await message.channel.send({ embeds: [helpEmbed] });
  }
};
