const guildP = require("../../schemas/guild.js");

module.exports = {
  data: {
    name: "cancelBtn",
  },
  async execute(interaction) {
    const guildProfile = await guildP.findOne({
      guildId: interaction.guild.id,
    });

    const guildLanguage = guildProfile["guildLanguage"];

    const local = require("../../localization/" + guildLanguage + ".json");

    await interaction.reply({
      content: local[2]["cancelMsg"],
      ephemeral: true,
    });
  },
};
