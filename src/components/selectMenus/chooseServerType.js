const {
  ModalBuilder,
  ActionRowBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require("discord.js");
const guildP = require("../../schemas/guild.js");

module.exports = {
  data: {
    name: "chooseServerType",
  },
  async execute(interaction) {
    const guildProfile = await guildP.findOne({
      guildId: interaction.guild.id,
    });

    guildProfile["guildType"] = interaction.values[0];
    await guildProfile.save().catch(console.error);
    //  console.log("Server profile updated!");
    //  console.log(guildProfile);

    const guildLanguage = guildProfile["guildLanguage"];

    const local = require("../../localization/" + guildLanguage + ".json");

    const modal = new ModalBuilder()
      .setCustomId("chooseFile")
      .setTitle(local[3]["chooseFileTitle"]);
    //  "Selecione o config.xlsx"

    const filePath = new TextInputBuilder()
      .setCustomId("filePath")
      .setLabel(local[3]["filePathLabel"])
      //  'Qual é o caminho para o ficheiro "config.xlsx"?'
      .setMinLength(3)
      .setPlaceholder("Ex.: C:\\Users\\<user>\\Downloads\\config.xlsx")
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const firstActionRow = new ActionRowBuilder().addComponents(filePath);

    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
  },
};
