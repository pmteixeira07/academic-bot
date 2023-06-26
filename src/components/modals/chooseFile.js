const { createCategories } = require("../../createFuntions/createCategories");
const { createRoles } = require("../../createFuntions/createRoles");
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

    await interaction.guild
      .edit({
        defaultMessageNotifications: 1,
        explicitContentFilter: 2,
        verificationLevel: 2,
        features: [],
      })
      .then(async (updatedGuild) => {
        await updatedGuild.roles.cache.forEach(async (role) => {
          if (!(role.name == "University BOT" || role.name == "@everyone")) {
            await role.delete().catch(console.error);
          }
        });
        await updatedGuild.channels.cache.forEach(async (channel) => {
          if (!channel.isThread()) {
            // Looping through the guild channels.
            await channel.delete().catch(console.error);
          }
        });

        await createRoles(updatedGuild);
        await createCategories(updatedGuild);

        //  console.log(local);

        await updatedGuild.channels.cache
          .find((channel) => channel.name === local["welcome"])
          .send({ content: "Done!", ephemeral: true });

        guildProfile["guildCreatedUsingBot"] = true;
        await guildProfile.save().catch(console.error);
        console.log("Server profile updated!");
        console.log(guildProfile);
      })
      .catch(console.error);
  },
};
