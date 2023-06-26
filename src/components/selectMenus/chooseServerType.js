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
      .setTitle(local["chooseFileTitle"]);
    //  "Selecione o config.xlsx"

    const filePath = new TextInputBuilder()
      .setCustomId("filePath")
      .setLabel(local["filePathLabel"])
      //  'Qual é o caminho para o ficheiro "config.xlsx"?'
      .setMinLength(3)
      .setPlaceholder("Ex.: C:\\Users\\<user>\\Downloads\\config.xlsx")
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const firstActionRow = new ActionRowBuilder().addComponents(filePath);

    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);

    /*    switch (interaction.values[0]) {
      case "university":
        await interaction.followUp({
          content: local["uniContent"],
          //  "Escolheu: **Universidade**"
          ephemeral: true,
        });
        break;
      case "faculty":
        await interaction.reply({
          content: local["facContent"],
          //  "Escolheu: **Faculdade**"
          ephemeral: true,
        });
        break;
      case "polytechnicInstitute":
        await interaction.reply({
          content: local["polyContent"],
          //  "Escolheu: **Instituto Politécnico**"
          ephemeral: true,
        });
        break;
      case "higherInstitute":
        await interaction.reply({
          content: local["higherContent"],
          //  "Escolheu: **Instituto/Escola Superior**"
          ephemeral: true,
        });
        break;
      case "school":
        await interaction.reply({
          content: local["schoolContent"],
          //  "Escolheu: **Escola/Colégio**",
          ephemeral: true,
        });
        break;
      case "course":
        await interaction.reply({
          content: local["courseContent"],
          // "Escolheu: **Curso**",
          ephemeral: true,
        });
        break;
    }*/
  },
};
