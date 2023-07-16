const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} = require("discord.js");
const guildP = require("../../schemas/guild.js");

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

    guildProfile["filePath"] = interaction.fields.getTextInputValue("filePath");
    await guildProfile.save().catch(console.error);
    //  console.log("Server profile updated!");
    //  console.log(guildProfile);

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
        content: local[4]["confirmStartMsg"],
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
              content: local[2]["cancelMsg"],
              // "Ação cancelada."
              components: [],
            });
          }
        } catch (e) {
          await interaction.editReply({
            content: local[2]["confirmNotReceived"],
            //  "Ação cancelada. Confirmação não recebida no espaço de 1 minuto."
            components: [],
          });
        }
      });
  },
};
