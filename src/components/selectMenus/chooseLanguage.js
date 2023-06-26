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
          label: local["uniLabel"],
          //  "Universidade"
          value: "university",
          description: local["uniDescription"],
          //  "O servidor será configurado para uma Universidade"
        }),
        new StringSelectMenuOptionBuilder({
          label: local["facLabel"],
          //  "Faculdade"
          value: "faculty",
          description: local["facDescription"],
          //  "O servidor será configurado para uma Faculdade"
        }),
        new StringSelectMenuOptionBuilder({
          label: local["polyLabel"],
          //  "Instituto Politécnico"
          value: "polytechnicInstitute",
          description: local["polyDescription"],
          //  "O servidor será configurado para um Instituto Politécnico"
        }),
        new StringSelectMenuOptionBuilder({
          label: local["higherLabel"],
          //  "Instituto/Escola Superior"
          value: "higherInstitute",
          description: local["higherDescription"],
          //  "O servidor será configurado para um Instituto ou Escola Superior"
        }),
        new StringSelectMenuOptionBuilder({
          label: local["schoolLabel"],
          //  "Escola / Colégio"
          value: "school",
          description: local["schoolDescription"],
          //  "O servidor será configurado para um Escola ou Colégio"
        }),
        new StringSelectMenuOptionBuilder({
          label: local["courseLabel"],
          //  "Curso"
          value: "course",
          description: local["courseDescription"],
          //  "O servidor será configurado para um Curso"
        })
      );

    await interaction
      .reply({
        content: local["serverTypeDescription"],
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
              content: `${local["confirmAwaitContent"]}: ${
                local[confirmation.values[0]]
              }`,
              // `Você selecionou: ${confirmation.values[0]}`
              components: [],
            });
          } else {
            await interaction.editReply({
              content: local["actionCancelled"],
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
