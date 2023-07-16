const {
  StringSelectMenuBuilder,
  SlashCommandBuilder,
  ActionRowBuilder,
  PermissionFlagsBits,
  StringSelectMenuOptionBuilder,
  ComponentType,
} = require("discord.js");
const mongoose = require("mongoose");
const Guild = require("../../schemas/guild");
const fs = require("fs");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("start")
    .setNameLocalizations({
      "pt-BR": "começar",
    })
    .setDescription("Configures the server for you!")
    .setDescriptionLocalizations({
      "pt-BR": "Configura o servidor por ti!",
    })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    let guildProfile = await Guild.findOne({ guildId: interaction.guild.id });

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
      guildProfile["guildLanguage"] = "None";
      guildProfile["guildType"] = "None";
      guildProfile["filePath"] = "None";
      await guildProfile.save().catch(console.error);
      //  console.log("Server profile updated!");
      //  console.log(guildProfile);
    }

    if (!guildProfile["guildCreatedUsingBot"]) {
      const pathToDirectory = "src/localization";
      let myArray;
      const languages = [];
      const selectMenuOptions = [];
      let menu;

      fs.readdir(pathToDirectory, async (error, files) => {
        if (error) {
          console.log(error);
        } else {
          for (let i = 0; i < files.length; i++) {
            myArray = files[i].split(".json");
            languages.push(myArray[0]);
          }
          //  console.log(languages);

          for (const value of languages) {
            const local = require("../../localization/" + value + ".json");

            selectMenuOptions.push(
              new StringSelectMenuOptionBuilder({
                label: local[0]["language"],
                value: value,
                description: local[0]["langDescription"],
                emoji: {
                  name: local[0]["langEmoji"],
                },
              })
            );
          }
          //  console.log(selectMenuOptions);

          menu = new StringSelectMenuBuilder()
            .setCustomId("chooseLanguage")
            .setMinValues(1)
            .setMaxValues(1)
            .setOptions(selectMenuOptions);
        }
        await interaction
          .reply({
            content:
              "Por favor seleciona a linguagem que queres para o servidor.",
            //  "Please select the language you want for the server."
            ephemeral: true,
            components: [new ActionRowBuilder().addComponents(menu)],
          })
          .then(async (response) => {
            const collectorFilter = (i) => i.user.id === interaction.user.id;

            try {
              const confirmation = await response.awaitMessageComponent({
                filter: collectorFilter,
                type: ComponentType.StringSelect,
                time: 60000,
              });

              if (confirmation.customId === "chooseLanguage") {
                await interaction.editReply({
                  content: `Você selecionou: **${confirmation.values[0]}**`,
                  components: [],
                });
              } else {
                await interaction.editReply({
                  content: "Ação cancelada.",
                  components: [],
                });
              }
            } catch (e) {
              await interaction.editReply({
                content:
                  "Ação cancelada. Confirmação não recebida no espaço de 1 minuto.",
                components: [],
              });
            }
          });
      });
    } else {
      switch (interaction.locale) {
        case "pt-BR":
          await interaction.reply({
            content:
              "Este servidor já foi configurado do início usando o bot.\nSe quiseres mudar o servidor completamente, terás que criar um novo servidor e convidar toda a gente para ir para lá.",
            ephemeral: true,
          });
          break;
        default:
          await interaction.reply({
            content:
              "This server was already configured from scratch using the bot.\nIf you want to change the entire server, you will have to create a new server and invite everyone to go there.",
            ephemeral: true,
          });
          break;
      }
    }
  },
};
