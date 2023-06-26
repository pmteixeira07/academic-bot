const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("button")
    .setNameLocalizations({
      "pt-BR": "botão",
    })
    .setDescription("Returns a button!")
    .setDescriptionLocalizations({
      "pt-BR": "Retorna um botão!",
    }),
  async execute(interaction) {
    const button = new ButtonBuilder()
      .setCustomId("sub-yt")
      .setLabel("Click Me!")
      .setStyle(ButtonStyle.Primary);

    await interaction.reply({
      components: [new ActionRowBuilder().addComponents(button)],
    });
  },
};
