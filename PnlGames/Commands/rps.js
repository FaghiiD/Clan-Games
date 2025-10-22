// commands/rps.js
const economy = require('../economy.js');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: "rps",
  description: "لعبة حجر ورقة مقص مع إمكانية الرهان",
  async execute(message, args) {
    // Check if user mentioned someone and provided bet amount
    if (args.length < 2) {
      return message.reply("⚠️ استعمل: `!rps @user [مبلغ]`\nمثال: `!rps @username 10`");
    }

    const mentionedUser = message.mentions.users.first();
    if (!mentionedUser) {
      return message.reply("❌ يجب أن تذكر مستخدم للعب معه!");
    }

    if (mentionedUser.bot) {
      return message.reply("❌ لا يمكنك اللعب مع البوت!");
    }

    if (mentionedUser.id === message.author.id) {
      return message.reply("❌ لا يمكنك اللعب مع نفسك!");
    }

    const betAmount = parseInt(args[1]);
    if (isNaN(betAmount) || betAmount < 1) {
      return message.reply("❌ المبلغ يجب أن يكون رقم صحيح أكبر من 0!");
    }

    // Check if both users have enough coins
    const player1Coins = economy.getCoins(message.author.id);
    const player2Coins = economy.getCoins(mentionedUser.id);

    if (betAmount > player1Coins) {
      return message.reply(`❌ ${message.author} ليس لديك كفاية كوينز! عندك ${player1Coins} 🪙 وبتطلب ${betAmount} 🪙`);
    }

    if (betAmount > player2Coins) {
      return message.reply(`❌ ${mentionedUser} ليس لديه كفاية كوينز! عنده ${player2Coins} 🪙 وبتطلب ${betAmount} 🪙`);
    }

    // Deduct coins from both players
    economy.addCoins(message.author.id, -betAmount);
    economy.addCoins(mentionedUser.id, -betAmount);

    // Create embed for player 1 choice
    const embed = new EmbedBuilder()
      .setTitle("🪨📄✂️ حجر ورقة مقص")
      .setDescription(`${message.author} تحدى ${mentionedUser}!\n\n**الرهان:** ${betAmount} 🪙 لكل لاعب\n\n${message.author} اختر خيارك:`)
      .setColor(0x0099ff);

    // Create buttons for player 1
    const row1 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId(`rps_${message.author.id}_rock`)
          .setEmoji('🪨')
          .setLabel('حجر')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`rps_${message.author.id}_paper`)
          .setEmoji('📄')
          .setLabel('ورقة')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`rps_${message.author.id}_scissors`)
          .setEmoji('✂️')
          .setLabel('مقص')
          .setStyle(ButtonStyle.Primary)
      );

    const gameMessage = await message.channel.send({ embeds: [embed], components: [row1] });

    let player1Choice = null;
    let player2Choice = null;
    let gameEnded = false;

    // Collect player 1 choice
    const filter1 = (interaction) => 
      interaction.isButton() && 
      interaction.customId.startsWith(`rps_${message.author.id}_`) &&
      interaction.user.id === message.author.id;

    const collector1 = gameMessage.createMessageComponentCollector({ filter: filter1, time: 10000 });

    collector1.on('collect', async (interaction) => {
      if (gameEnded) return;
      
      try {
        player1Choice = interaction.customId.split('_')[2];
        
        await interaction.deferUpdate();
        
        // Update embed for player 2
        const embed2 = new EmbedBuilder()
          .setTitle("🪨📄✂️ حجر ورقة مقص")
          .setDescription(`${message.author} اختار خياره!\n\n**الرهان:** ${betAmount} 🪙 لكل لاعب\n\n${mentionedUser} اختر خيارك:`)
          .setColor(0x0099ff);

        // Create buttons for player 2
        const row2 = new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setCustomId(`rps_${mentionedUser.id}_rock`)
              .setEmoji('🪨')
              .setLabel('حجر')
              .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
              .setCustomId(`rps_${mentionedUser.id}_paper`)
              .setEmoji('📄')
              .setLabel('ورقة')
              .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
              .setCustomId(`rps_${mentionedUser.id}_scissors`)
              .setEmoji('✂️')
              .setLabel('مقص')
              .setStyle(ButtonStyle.Primary)
          );

        await gameMessage.edit({ embeds: [embed2], components: [row2] });

        // Collect player 2 choice
        const filter2 = (interaction) => 
          interaction.isButton() && 
          interaction.customId.startsWith(`rps_${mentionedUser.id}_`) &&
          interaction.user.id === mentionedUser.id;

        const collector2 = gameMessage.createMessageComponentCollector({ filter: filter2, time: 10000 });

        collector2.on('collect', async (interaction2) => {
          if (gameEnded) return;
          
          try {
            player2Choice = interaction2.customId.split('_')[2];
            gameEnded = true;
            
            await interaction2.deferUpdate();
            
            // Determine winner
            const result = determineWinner(player1Choice, player2Choice);
            
            // Create result embed
            const resultEmbed = new EmbedBuilder()
              .setTitle("🪨📄✂️ نتيجة اللعبة")
              .setDescription(`**${message.author}:** ${getEmoji(player1Choice)} ${getChoiceName(player1Choice)}\n**${mentionedUser}:** ${getEmoji(player2Choice)} ${getChoiceName(player2Choice)}`)
              .setColor(result.color);

            if (result.winner === 'tie') {
              // Return coins to both players
              economy.addCoins(message.author.id, betAmount);
              economy.addCoins(mentionedUser.id, betAmount);
              resultEmbed.addFields({ name: "النتيجة", value: "🤝 تعادل! تم إرجاع الكوينز للاعبين", inline: false });
            } else if (result.winner === 'player1') {
              // Player 1 wins
              economy.addCoins(message.author.id, betAmount * 2);
              resultEmbed.addFields({ 
                name: "النتيجة", 
                value: `🎉 ${message.author} ربح!\nربح ${betAmount * 2} 🪙`, 
                inline: false 
              });
            } else {
              // Player 2 wins
              economy.addCoins(mentionedUser.id, betAmount * 2);
              resultEmbed.addFields({ 
                name: "النتيجة", 
                value: `🎉 ${mentionedUser} ربح!\nربح ${betAmount * 2} 🪙`, 
                inline: false 
              });
            }

            await gameMessage.edit({ embeds: [resultEmbed], components: [] });
            collector2.stop();
          } catch (error) {
            console.error('Error handling player 2 interaction:', error);
            if (!interaction2.replied && !interaction2.deferred) {
              await interaction2.reply({ content: 'حدث خطأ في اللعبة!', ephemeral: true });
            }
          }
        });

        collector2.on('end', async () => {
          if (!gameEnded && player2Choice === null) {
            // Player 2 didn't respond in time
            gameEnded = true;
            economy.addCoins(message.author.id, betAmount);
            economy.addCoins(mentionedUser.id, betAmount);
            
            const timeoutEmbed = new EmbedBuilder()
              .setTitle("⏰ انتهى الوقت")
              .setDescription(`${mentionedUser} لم يختر في الوقت المحدد!\nتم إرجاع الكوينز للاعبين`)
              .setColor(0xff0000);
            
            await gameMessage.edit({ embeds: [timeoutEmbed], components: [] });
          }
        });

        collector1.stop();
      } catch (error) {
        console.error('Error handling player 1 interaction:', error);
        if (!interaction.replied && !interaction.deferred) {
          await interaction.reply({ content: 'حدث خطأ في اللعبة!', ephemeral: true });
        }
      }
    });

    collector1.on('end', async () => {
      if (!gameEnded && player1Choice === null) {
        // Player 1 didn't respond in time
        gameEnded = true;
        economy.addCoins(message.author.id, betAmount);
        economy.addCoins(mentionedUser.id, betAmount);
        
        const timeoutEmbed = new EmbedBuilder()
          .setTitle("⏰ انتهى الوقت")
          .setDescription(`${message.author} لم يختر في الوقت المحدد!\nتم إرجاع الكوينز للاعبين`)
          .setColor(0xff0000);
        
        await gameMessage.edit({ embeds: [timeoutEmbed], components: [] });
      }
    });
  }
};

function determineWinner(choice1, choice2) {
  if (choice1 === choice2) {
    return { winner: 'tie', color: 0xffff00 };
  }
  
  const winConditions = {
    'rock': 'scissors',
    'paper': 'rock',
    'scissors': 'paper'
  };
  
  if (winConditions[choice1] === choice2) {
    return { winner: 'player1', color: 0x00ff00 };
  } else {
    return { winner: 'player2', color: 0xff0000 };
  }
}

function getEmoji(choice) {
  const emojis = {
    'rock': '🪨',
    'paper': '📄',
    'scissors': '✂️'
  };
  return emojis[choice];
}

function getChoiceName(choice) {
  const names = {
    'rock': 'حجر',
    'paper': 'ورقة',
    'scissors': 'مقص'
  };
  return names[choice];
}
