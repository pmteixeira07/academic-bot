const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} = require("discord.js");
const guildP = require("../../schemas/guild.js");
const XLSX = require("xlsx");

module.exports = {
  data: {
    name: "chooseFile",
  },
  async execute(interaction) {
    const guildProfile = await guildP.findOne({
      guildId: interaction.guild.id,
    });

    const guildLanguage = guildProfile["guildLanguage"];

    const local = require("../../localization/" + guildLanguage + ".json");

    const filePath = interaction.fields.getTextInputValue("filePath");
    const workbook = XLSX.readFile(filePath);
    const sheetnames = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);

    console.log(data);

    const btnConfirm = new ButtonBuilder()
      .setCustomId("confirmStart")
      .setLabel("Confirm")
      .setStyle(ButtonStyle.Success);

    const btnCancel = new ButtonBuilder()
      .setCustomId("cancelBtn")
      .setLabel("Cancel")
      .setStyle(ButtonStyle.Danger);

    await interaction
      .reply({
        content: local["confirmStartMsg"],
        components: [
          new ActionRowBuilder().addComponents(btnConfirm, btnCancel),
        ],
        ephemeral: true,
      })
      .then(async (response) => {
        const collectorFilter = (i) => i.user.id === interaction.user.id;

        try {
          const confirmation = await response.awaitMessageComponent({
            filter: collectorFilter,
            type: ComponentType.Button,
            time: 60000,
          });

          if (confirmation.customId === "cancelBtn") {
            await interaction.deleteReply();
          } else if (
            confirmation.customId != "cancelBtn" &&
            confirmation.customId != "confirmStart"
          ) {
            await interaction.editReply({
              content: local["cancelMsg"],
              // "Ação cancelada."
              components: [],
            });
          }
        } catch (e) {
          await interaction.editReply({
            content: local["confirmNotReceived"],
            //  "Ação cancelada. Confirmação não recebida no espaço de 1 minuto."
            components: [],
          });
        }
      });
  },
};
