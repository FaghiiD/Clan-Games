// commands/trivia.js
const economy = require('../economy.js');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: "trivia",
  description: "لعبة أسئلة عامة مع خيارات متعددة",
  async execute(message) {
    const categories = {
      general: {
        name: "عامة",
        emoji: "🧠",
        questions: [
          {
            question: "ما هي عاصمة المغرب؟",
            options: ["الدار البيضاء", "الرباط", "مراكش", "فاس"],
            correct: 1,
            answer: "الرباط"
          },
          {
            question: "كم عدد قارات العالم؟",
            options: ["5", "6", "7", "8"],
            correct: 2,
            answer: "7"
          },
          {
            question: "ما هو أكبر محيط في العالم؟",
            options: ["الأطلسي", "الهندي", "الهادي", "المتجمد الشمالي"],
            correct: 2,
            answer: "الهادي"
          },
          {
            question: "من اخترع الهاتف؟",
            options: ["توماس إديسون", "ألكسندر جراهام بيل", "نيكولا تسلا", "هنري فورد"],
            correct: 1,
            answer: "ألكسندر جراهام بيل"
          },
          {
            question: "كم عدد أيام السنة الكبيسة؟",
            options: ["365", "366", "364", "367"],
            correct: 1,
            answer: "366"
          }
        ]
      },
      football: {
        name: "كرة القدم",
        emoji: "⚽",
        questions: [
          {
            question: "من فاز بكأس العالم 2022؟",
            options: ["الأرجنتين", "فرنسا", "البرازيل", "ألمانيا"],
            correct: 0,
            answer: "الأرجنتين"
          },
          {
            question: "كم عدد اللاعبين في فريق كرة القدم؟",
            options: ["10", "11", "12", "9"],
            correct: 1,
            answer: "11"
          },
          {
            question: "من هو أفضل لاعب في العالم حالياً؟",
            options: ["ميسي", "رونالدو", "نيمار", "محمد صلاح"],
            correct: 0,
            answer: "ميسي"
          },
          {
            question: "كم مدة المباراة في كرة القدم؟",
            options: ["80 دقيقة", "90 دقيقة", "100 دقيقة", "70 دقيقة"],
            correct: 1,
            answer: "90 دقيقة"
          },
          {
            question: "ما هو اسم أكبر ملعب في العالم؟",
            options: ["كامب نو", "البرنابيو", "أولترا سيتي", "سان سيرو"],
            correct: 2,
            answer: "أولترا سيتي"
          }
        ]
      },
      science: {
        name: "العلوم",
        emoji: "🔬",
        questions: [
          {
            question: "ما هو رمز العنصر الكيميائي للذهب؟",
            options: ["Go", "Gd", "Au", "Ag"],
            correct: 2,
            answer: "Au"
          },
          {
            question: "ما هو أقرب كوكب للشمس؟",
            options: ["الزهرة", "الأرض", "عطارد", "المريخ"],
            correct: 2,
            answer: "عطارد"
          },
          {
            question: "ما هي سرعة الضوء؟",
            options: ["300,000 كم/ث", "150,000 كم/ث", "450,000 كم/ث", "600,000 كم/ث"],
            correct: 0,
            answer: "300,000 كم/ث"
          },
          {
            question: "كم عدد أسنان الإنسان البالغ؟",
            options: ["28", "30", "32", "34"],
            correct: 2,
            answer: "32"
          },
          {
            question: "ما هو الغاز الذي نتنفسه؟",
            options: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"],
            correct: 0,
            answer: "الأكسجين"
          }
        ]
      },
      animals: {
        name: "الحيوانات",
        emoji: "🐾",
        questions: [
          {
            question: "ما هو أسرع حيوان بري؟",
            options: ["الأسد", "الفهد", "النمر", "الذئب"],
            correct: 1,
            answer: "الفهد"
          },
          {
            question: "كم عدد قلوب الأخطبوط؟",
            options: ["1", "2", "3", "4"],
            correct: 2,
            answer: "3"
          },
          {
            question: "ما هو أكبر حيوان في العالم؟",
            options: ["الفيل", "الحوت الأزرق", "الزرافة", "الدب القطبي"],
            correct: 1,
            answer: "الحوت الأزرق"
          },
          {
            question: "أي حيوان لا يستطيع القفز؟",
            options: ["الفيل", "الزرافة", "الكلب", "القط"],
            correct: 0,
            answer: "الفيل"
          },
          {
            question: "كم عدد أرجل العنكبوت؟",
            options: ["6", "8", "10", "12"],
            correct: 1,
            answer: "8"
          }
        ]
      },
      art: {
        name: "الفن والأدب",
        emoji: "🎨",
        questions: [
          {
            question: "من كتب رواية 'دون كيخوت'؟",
            options: ["شكسبير", "سرفانتس", "هوميروس", "فيرجيل"],
            correct: 1,
            answer: "سرفانتس"
          },
          {
            question: "من رسم لوحة 'الموناليزا'؟",
            options: ["فان جوخ", "بيكاسو", "ليوناردو دافنشي", "مونيه"],
            correct: 2,
            answer: "ليوناردو دافنشي"
          },
          {
            question: "ما هو اسم المؤلف الشهير لرواية '1984'؟",
            options: ["جورج أورويل", "ألدوس هكسلي", "راي برادبري", "إرنست همنغواي"],
            correct: 0,
            answer: "جورج أورويل"
          },
          {
            question: "من هو مؤلف مسرحية 'هاملت'؟",
            options: ["شكسبير", "موليير", "إبسن", "تشيخوف"],
            correct: 0,
            answer: "شكسبير"
          },
          {
            question: "ما هو اسم الحركة الفنية التي بدأها بيكاسو؟",
            options: ["الانطباعية", "التكعيبية", "السريالية", "التعبيرية"],
            correct: 1,
            answer: "التكعيبية"
          }
        ]
      }
    };

    // Create category selection embed
    const categoryEmbed = new EmbedBuilder()
      .setTitle("🧠 اختر فئة الأسئلة")
      .setDescription("اضغط على الزر لاختيار الفئة التي تريدها:")
      .setColor(0x0099ff);

    // Create buttons for each category
    const row = new ActionRowBuilder();
    Object.keys(categories).forEach((key, index) => {
      const category = categories[key];
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`trivia_${key}`)
          .setLabel(`${category.emoji} ${category.name}`)
          .setStyle(ButtonStyle.Primary)
      );
    });

    const categoryMessage = await message.channel.send({ 
      embeds: [categoryEmbed], 
      components: [row] 
    });

    // Collect button interactions
    const filter = (interaction) => interaction.isButton() && interaction.customId.startsWith('trivia_');
    const collector = categoryMessage.createMessageComponentCollector({ filter, time: 30000 });

    collector.on('collect', async (interaction) => {
      const categoryKey = interaction.customId.split('_')[1];
      const selectedCategory = categories[categoryKey];
      
      if (!selectedCategory) {
        await interaction.reply({ content: "❌ فئة غير صحيحة!", ephemeral: true });
        return;
      }

      await interaction.deferUpdate();
      
      // Delete the category selection message
      try {
        await categoryMessage.delete();
      } catch (error) {
        // If can't delete, just continue
      }

      // Start the trivia game with selected category
      await startTriviaGame(message, selectedCategory);
    });

    collector.on('end', async () => {
      try {
        await categoryMessage.delete();
      } catch (error) {
        // If can't delete, just continue
      }
    });
  }
};

async function startTriviaGame(message, category) {
  const randomQuestion = category.questions[Math.floor(Math.random() * category.questions.length)];
  
  const optionsText = randomQuestion.options.map((option, index) => 
    `${index + 1}. ${option}`
  ).join('\n');

  await message.channel.send(`🧠 **${category.emoji} ${category.name}**\n**سؤال:** ${randomQuestion.question}\n\n${optionsText}\n\n⏰ لديك 20 ثانية! اكتب رقم الإجابة (1-4)`);

  const eliminated = new Set();
  const participants = new Set(); // Track all participants
  let gameEnded = false;

  const filter = msg => !msg.author.bot && /^[1-4]$/.test(msg.content) && !eliminated.has(msg.author.id);
  const collector = message.channel.createMessageCollector({ filter, time: 20000 });

  collector.on('collect', async msg => {
    if (gameEnded) return;
    
    const answer = parseInt(msg.content);
    const user = msg.author;
    
    // Add user to participants if not already added
    participants.add(user.id);
    
    if (answer === randomQuestion.correct + 1) {
      // Correct answer!
      gameEnded = true;
      economy.addCoins(user.id, 20);
      message.channel.send(`🎉 مبروك ${user}! الإجابة صحيحة!\nالإجابة الصحيحة: **${randomQuestion.answer}**\nربحت 20 🪙`);
      collector.stop();
    } else {
      // Wrong answer - eliminate player
      eliminated.add(user.id);
      
      // Calculate remaining players from participants, not channel members
      const remainingPlayers = participants.size - eliminated.size;
      
      // Always give feedback for wrong answers
      if (remainingPlayers > 0) {
        await msg.reply(`❌ إجابة خاطئة! تم إقصاؤك من اللعبة.\nالمتبقيين: ${remainingPlayers} لاعب`);
      } else {
        await msg.reply(`❌ إجابة خاطئة! تم إقصاؤك من اللعبة.`);
      }
    }
  });

  collector.on('end', () => {
    if (!gameEnded) {
      message.channel.send(`⏰ الوقت سالى! محدش جاوب.\nالإجابة الصحيحة كانت: **${randomQuestion.answer}**`);
    }
  });
}