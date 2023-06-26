const {
  SlashCommandBuilder,
  StringSelectMenuBuilder,
  ActionRowBuilder,
  StringSelectMenuOptionBuilder,
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("menu")
    .setNameLocalizations({
      "pt-BR": "menu",
    })
    .setDescription("Returns a select menu!")
    .setDescriptionLocalizations({
      "pt-BR": "Retorna um menu de seleção!",
    }),
  async execute(interaction) {
    const menu = new StringSelectMenuBuilder()
      .setCustomId("sub-menu")
      .setMinValues(1)
      .setMaxValues(1)
      .setOptions(
        new StringSelectMenuOptionBuilder({
          label: "Youtube",
          value: "https://youtube.com/@The_Gam3r_King",
        }),
        new StringSelectMenuOptionBuilder({
          label: "Twitch",
          value: "https://www.twitch.tv/the_gam3r_king",
        }),
        new StringSelectMenuOptionBuilder({
          label: "Tiktok",
          value: "https://www.tiktok.com/@the_gam3r_king",
        }),
        new StringSelectMenuOptionBuilder({
          label: "Twitter",
          value: "https://www.twitter.com/pmteixeira07",
        }),
        new StringSelectMenuOptionBuilder({
          label: "Discord",
          value: "https://discord.gg/gtSzdCC",
        })
      );

    await interaction.reply({
      components: [new ActionRowBuilder().addComponents(menu)],
    });
  },
};
