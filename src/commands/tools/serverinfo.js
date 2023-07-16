const Guild = require("../../schemas/guild");
const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const mongoose = require("mongoose");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("server-info")
    .setNameLocalizations({
      "pt-BR": "info-servidor",
    })
    .setDescription("Returns information about the server!")
    .setDescriptionLocalizations({
      "pt-BR": "Retorna informação sobre o servidor!",
    }),
  async execute(interaction) {
    let guildProfile = await Guild.findOne({ guildId: interaction.guild.id });
    let textChannelCount = 0,
      voiceChannelCount = 0,
      threadChannelCount = 0;
    let embed1;
    let channelInvite;

    const date1 = new Date(interaction.guild.createdAt);
    const timestampInSeconds1 = Math.floor(date1.getTime() / 1000);

    let categoryTimestamp = 0;
    let categoryID = 0;
    await interaction.guild.channels.cache.forEach((channel) => {
      if (channel.isVoiceBased()) {
        voiceChannelCount++;
      }
      if (channel.isThread()) {
        threadChannelCount++;
      }
      if (channel.isTextBased()) {
        textChannelCount++;
      }
      if (channel.type == 4) {
        if (
          channel.createdTimestamp < categoryTimestamp ||
          categoryTimestamp == 0
        ) {
          categoryTimestamp = channel.createdTimestamp;
          categoryID = channel.id;
        }
      }
    });

    let channelTimestamp = 0;
    let channelID = 0;
    await interaction.guild.channels.cache.forEach((channel) => {
      if (channel.parentId == categoryID) {
        if (
          channel.createdTimestamp < channelTimestamp ||
          channelTimestamp == 0
        ) {
          channelTimestamp = channel.createdTimestamp;
          channelID = channel.id;
        }
      }
    });
    //  console.log(channelID);

    let j = 0;

    if (channelID == 0) {
      channelID = interaction.channelId;
    }

    const channel = interaction.guild.channels.cache.get(channelID);
    await interaction.guild.invites
      .fetch({ channelId: channelID })
      .then(async (invites) => {
        //  console.log(invites);
        if (invites.size > 0) {
          await invites.forEach((invite) => {
            if (invite.maxAge == 0 && invite.maxUses == 0 && j == 0) {
              channelInvite = invite.toString();
              j++;
              //  console.log(channelInvite);
            }
          });
          if (j == 0) {
            await channel
              .createInvite({
                maxAge: 0,
                maxUses: 0,
              })
              .then((invite) => {
                channelInvite = invite.toString();
                //  console.log(channelInvite);
              });
            j++;
          }
        } else if (invites.size == 0 && j == 0) {
          await channel
            .createInvite({
              maxAge: 0,
              maxUses: 0,
            })
            .then((invite) => {
              channelInvite = invite.toString();
              //  console.log(channelInvite);
            });
          j++;
        }
        if (j == 1) {
          switch (interaction.locale) {
            case "pt-BR":
              embed1 = new EmbedBuilder()
                .setTitle(interaction.guild.name)
                .setColor(0x5865f2)
                .setThumbnail(interaction.guild.iconURL())
                .setURL(channelInvite)
                .setAuthor({
                  name: "Informação sobre o servidor",
                })
                .addFields([
                  {
                    name: ":crown: Dono do Servidor",
                    value: `<@${interaction.guild.ownerId}>`,
                    inline: true,
                  },
                  {
                    name: ":date: Data de Criação do Servidor",
                    value: `<t:${timestampInSeconds1}> (<t:${timestampInSeconds1}:R>)`,
                    inline: true,
                  },
                  {
                    name: ":arrow_up: Nível do Servidor",
                    value: `Level: ${interaction.guild.premiumTier}\n${interaction.guild.premiumSubscriptionCount} Boosts`,
                    inline: true,
                  },
                  {
                    name: ":mechanic: N.º de Cargos",
                    value: `${interaction.guild.roles.cache.size} Cargos`,
                    inline: true,
                  },
                  {
                    name: ":adult: Membros",
                    value: `${interaction.guild.memberCount} Members`,
                    inline: true,
                  },
                  {
                    name: ":card_box: N.º de Canais",
                    value: `${textChannelCount} Text Channels\n${voiceChannelCount} Voice Channels\n${threadChannelCount} Threads`,
                    inline: true,
                  },
                ]);
              break;
            default:
              embed1 = new EmbedBuilder()
                .setTitle(interaction.guild.name)
                .setColor(0x5865f2)
                .setThumbnail(interaction.guild.iconURL())
                .setURL(channelInvite)
                .setAuthor({
                  name: "Server Information",
                })
                .addFields([
                  {
                    name: ":crown: Server Owner",
                    value: `<@${interaction.guild.ownerId}>`,
                    inline: true,
                  },
                  {
                    name: ":date: Server Creation Date",
                    value: `<t:${timestampInSeconds1}> (<t:${timestampInSeconds1}:R>)`,
                    inline: true,
                  },
                  {
                    name: ":arrow_up: Booster Level",
                    value: `Level: ${interaction.guild.premiumTier}\n${interaction.guild.premiumSubscriptionCount} Boosts`,
                    inline: true,
                  },
                  {
                    name: ":mechanic: Total Roles",
                    value: `${interaction.guild.roles.cache.size} Roles`,
                    inline: true,
                  },
                  {
                    name: ":adult: Members",
                    value: `${interaction.guild.memberCount} Members`,
                    inline: true,
                  },
                  {
                    name: ":card_box: Total Channels",
                    value: `${textChannelCount} Text Channels\n${voiceChannelCount} Voice Channels\n${threadChannelCount} Threads`,
                    inline: true,
                  },
                ]);
              break;
          }

          if (!guildProfile) {
            guildProfile = await new Guild({
              _id: mongoose.Types.ObjectId(),
              guildId: interaction.guild.id,
              guildName: interaction.guild.name,
              guildIcon: interaction.guild.iconURL()
                ? interaction.guild.iconURL()
                : "None",
              guildLanguage: "None",
              guildType: "None",
              guildCreatedUsingBot: false,
              filePath: "None",
            });

            await guildProfile.save().catch(console.error);
            //  console.log("New Server profile created!");
            //  console.log(guildProfile);
          } else {
            guildProfile["guildName"] = interaction.guild.name;
            guildProfile["guildIcon"] = interaction.guild.iconURL()
              ? interaction.guild.iconURL()
              : "None";
            await guildProfile.save().catch(console.error);
            //  console.log("Server profile updated!");
            //  console.log(guildProfile);
          }

          await interaction.reply({
            // content: `Server ID: ${guildProfile.guildId}\nServer Name: ${guildProfile.guildName}\nServer Icon: ${guildProfile.guildIcon}`,
            embeds: [embed1],
          });
        }
      })
      .catch(console.error);
  },
};
