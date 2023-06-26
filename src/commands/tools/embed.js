const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("embed")
    .setDescription("Returns an embed!")
    .setDescriptionLocalizations({
      "pt-BR": "Retorna uma embed!",
    }),
  async execute(interaction, client) {
    const embed = new EmbedBuilder()
      .setTitle("This is an EMDED!")
      .setDescription("This is a very cool description!")
      .setColor(0x18e1ee)
      .setImage(client.user.displayAvatarURL())
      .setThumbnail(client.user.displayAvatarURL())
      .setTimestamp(Date.now())
      .setAuthor({
        url: "https://www.youtube.com/channel/UCvVOsRo11U14ENG72YAdc8A",
        iconURL: interaction.user.displayAvatarURL(),
        name: interaction.user.tag,
      })
      .setFooter({
        iconURL: client.user.displayAvatarURL(),
        text: client.user.tag,
      })
      .setURL("https://www.youtube.com/channel/UCvVOsRo11U14ENG72YAdc8A")
      .addFields([
        {
          name: "Field 1",
          value: "Field value 1",
          inline: true,
        },
        {
          name: "Field 2",
          value: "Field value 2",
          inline: true,
        },
      ]);

    await interaction.reply({
      embeds: [embed],
    });
  },
};
