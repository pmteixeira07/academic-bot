const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Returns the user info."),
  async execute(interaction) {
    const date1 = new Date(interaction.user.createdAt);
    const date2 = new Date(interaction.member.joinedAt);
    const timestampInSeconds1 = Math.floor(date1.getTime() / 1000);
    const timestampInSeconds2 = Math.floor(date2.getTime() / 1000);

    const embed1 = new EmbedBuilder()
      .setTitle(interaction.user.username)
      .setColor(0x5865f2)
      .setThumbnail(interaction.user.displayAvatarURL())
      .setURL(`https://www.discord.com/users/${interaction.user.id}`)
      .setAuthor({
        name: "User Information",
      })
      .addFields([
        {
          name: ":computer: Discord ID",
          value: `${interaction.user.id}`,
          inline: true,
        },
        {
          name: ":label: Discord Tag",
          value: `${interaction.user.tag}`,
          inline: true,
        },
        {
          name: ":date: Account Creation Date",
          value: `<t:${timestampInSeconds1}> (<t:${timestampInSeconds1}:R>)`,
          inline: true,
        },
      ]);
    const embed2 = new EmbedBuilder()
      .setTitle(interaction.member.displayName)
      .setColor(interaction.member.displayHexColor)
      .setThumbnail(interaction.member.displayAvatarURL())
      .setAuthor({
        name: "Member Information",
      })
      .addFields([
        {
          name: ":date: Account Join Date",
          value: `<t:${timestampInSeconds2}> (<t:${timestampInSeconds2}:R>)`,
          inline: true,
        },
        {
          name: ":medal: Highest role",
          value: `${interaction.member.roles.highest}`,
          inline: true,
        },
      ]);

    await interaction.reply({
      embeds: [embed1, embed2],
    });
  },
};
