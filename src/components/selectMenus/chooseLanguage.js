const {
  StringSelectMenuBuilder,
  ActionRowBuilder,
  StringSelectMenuOptionBuilder,
  ComponentType,
} = require("discord.js");
const Guild = require("../../schemas/guild");

module.exports = {
  data: {
    name: "chooseLanguage",
  },
  async execute(interaction) {
    const guildProfile = await Guild.findOne({ guildId: interaction.guild.id });

    const local = require("../../localization/" +
      interaction.values[0] +
      ".json");

    guildProfile["guildLanguage"] = interaction.values[0];
    await guildProfile.save().catch(console.error);
    //  console.log("Server profile updated!");
    //  console.log(guildProfile);

    const menu = new StringSelectMenuBuilder()
      .setCustomId("chooseServerType")
      .setMinValues(1)
      .setMaxValues(1)
      .setOptions(
        new StringSelectMenuOptionBuilder({
          label: local[1]["university"],
          //  "Universidade"
          value: "university",
          description: local[1]["uniDescription"],
          //  "O servidor será configurado para uma Universidade"
        }),
        new StringSelectMenuOptionBuilder({
          label: local[1]["faculty"],
          //  "Faculdade"
          value: "faculty",
          description: local[1]["facDescription"],
          //  "O servidor será configurado para uma Faculdade"
        }),
        new StringSelectMenuOptionBuilder({
          label: local[1]["polytechnicInstitute"],
          //  "Instituto Politécnico"
          value: "polytechnicInstitute",
          description: local[1]["polyDescription"],
          //  "O servidor será configurado para um Instituto Politécnico"
        }),
        new StringSelectMenuOptionBuilder({
          label: local[1]["higherInstitute"],
          //  "Instituto/Escola Superior"
          value: "higherInstitute",
          description: local[1]["higherDescription"],
          //  "O servidor será configurado para um Instituto ou Escola Superior"
        }),
        new StringSelectMenuOptionBuilder({
          label: local[1]["school"],
          //  "Escola / Colégio"
          value: "school",
          description: local[1]["schoolDescription"],
          //  "O servidor será configurado para um Escola ou Colégio"
        }),
        new StringSelectMenuOptionBuilder({
          label: local[1]["course"],
          //  "Curso"
          value: "course",
          description: local[1]["courseDescription"],
          //  "O servidor será configurado para um Curso"
        })
      );

    await interaction
      .reply({
        content: local[1]["serverTypeDescription"],
        //  "Por favor seleciona o tipo de servidor que desejas criar."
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

          if (confirmation.customId === "chooseServerType") {
            await interaction.editReply({
              content: `${local[2]["confirmSelected"]}: **${
                local[1][confirmation.values[0]]
              }**`,
              // `Você selecionou: ${confirmation.values[0]}`
              components: [],
            });
          } else {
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
