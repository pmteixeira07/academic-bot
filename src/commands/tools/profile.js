const {
  SlashCommandBuilder,
  ModalBuilder,
  ActionRowBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require("discord.js");

const Student = require("../../schemas/student");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("profile")
    .setNameLocalizations({
      "pt-BR": "perfil",
    })
    .setDescription("See your or someone elses' profile, or edit your profile!")
    .setDescriptionLocalizations({
      "pt-BR":
        "Executa este comando para veres o teu perfil ou o de outra pessoa!",
    })
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("Info about a user!")
        .setDescriptionLocalizations({
          "pt-BR": "Informação sobre um usuário!",
        })
    )
    .addUserOption((option) =>
      option
        .setName("edit")
        .setDescription("Edit your profile!")
        .setDescriptionLocalizations({
          "pt-BR": "Edita o teu perfil!",
        })
    ),
  async execute(interaction) {
    const user = interaction.options.getUser("target");
    const edit = interaction.options.getBoolean("edit");
    let member;

    let studentProfile;
    if (user) {
      member = await interaction.guild.members
        .fetch(user.id)
        .catch(console.error);
      // console.log(member.id);
      studentProfile = await Student.findOne({
        studentDiscordId: member.id,
      });
    }

    const userProfile = await Student.findOne({
      studentDiscordId: interaction.user.id,
    });

    let userProfileNumber;
    let userProfileFirstName;
    let userProfileLastName;
    let userProfileYear;
    let userProfileClasses;

    if (userProfile) {
      userProfileNumber = await userProfile["studentNumber"].toString();

      userProfileFirstName = await userProfile["studentFirstName"];
      userProfileLastName = await userProfile["studentLastName"];

      userProfileYear = await userProfile["studentYear"];
      switch (userProfileYear) {
        case "1st":
          userProfileYear = "1";
          break;
        case "2nd":
          userProfileYear = "2";
          break;
        case "3rd":
          userProfileYear = "3";
          break;
        case "1st & 2nd":
          userProfileYear = "1,2";
          break;
        case "1st & 3rd":
          userProfileYear = "1,3";
          break;
        case "2nd & 3rd":
          userProfileYear = "2,3";
          break;
        case "1st, 2nd & 3rd":
          userProfileYear = "1,2,3";
          break;
      }
      userProfileClasses = await userProfile["studentClasses"];
      if (userProfileClasses == "No classes provided.") {
        userProfileClasses = "";
      }
    }

    const modal = new ModalBuilder()
      .setCustomId("profileEditForm")
      .setTitle("Edit the parameters you want to change!");

    const studentNumInput = new TextInputBuilder()
      .setCustomId("studentNumber")
      .setLabel("What is your number?")
      .setMinLength(7)
      .setMaxLength(7)
      .setPlaceholder("Ex.: 1000000")
      .setValue(userProfileNumber)
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const studentNameInput = new TextInputBuilder()
      .setCustomId("studentFirstName")
      .setLabel("What is your first name?")
      .setMinLength(1)
      .setMaxLength(20)
      .setPlaceholder("Ex.: Pedro")
      .setValue(userProfileFirstName)
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const studentSurnameInput = new TextInputBuilder()
      .setCustomId("studentLastName")
      .setLabel("What is your last name?")
      .setMinLength(1)
      .setMaxLength(50)
      .setPlaceholder("Ex.: Teixeira")
      .setValue(userProfileLastName)
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const studentYearInput = new TextInputBuilder()
      .setCustomId("studentNewYear")
      .setLabel("What years are you in?")
      .setMinLength(1)
      .setMaxLength(5)
      .setPlaceholder("Ex.: 1,2,3")
      .setValue(userProfileYear)
      .setRequired(true)
      .setStyle(TextInputStyle.Short);

    const studentClassInput = new TextInputBuilder()
      .setCustomId("studentNewClasses")
      .setLabel("Which classes are you in?")
      .setMinLength(3)
      .setMaxLength(40)
      .setPlaceholder("Ex.: 3DA,3DB,3DC")
      .setValue(userProfileClasses)
      .setRequired(false)
      .setStyle(TextInputStyle.Short);

    const firstActionRow = new ActionRowBuilder().addComponents(
      studentNumInput
    );
    const secondActionRow = new ActionRowBuilder().addComponents(
      studentNameInput
    );
    const thirdActionRow = new ActionRowBuilder().addComponents(
      studentSurnameInput
    );
    const fourthActionRow = new ActionRowBuilder().addComponents(
      studentYearInput
    );
    const fifthActionRow = new ActionRowBuilder().addComponents(
      studentClassInput
    );

    modal.addComponents(
      firstActionRow,
      secondActionRow,
      thirdActionRow,
      fourthActionRow,
      fifthActionRow
    );

    if (userProfile && edit) {
      await interaction.showModal(modal);
    } else if (studentProfile && user) {
      await interaction.reply({
        content: `${member.nickname}'s Number: ${studentProfile["studentNumber"]}\n${member.nickname}'s Name: ${studentProfile["studentFirstName"]} ${studentProfile["studentLastName"]}\n${member.nickname}'s Year: ${studentProfile["studentYear"]}\n${member.nickname}'s Classes: ${studentProfile["studentClasses"]}\n\n`,
      });
    } else if (userProfile && !edit && !user) {
      await interaction.reply({
        content: `Your Number: ${userProfile["studentNumber"]}\nYour Name: ${userProfile["studentFirstName"]} ${userProfile["studentLastName"]}\nYour Year: ${userProfile["studentYear"]}\nYour Classes: ${userProfile["studentClasses"]}\n\n`,
        ephemeral: true,
      });
    } else if (!studentProfile && user) {
      await interaction.reply({
        content: "This user doesn't have a profile yet.",
        ephemeral: true,
      });
    } else {
      await interaction.reply({
        content: "There is no profile associated to this Discord account.",
        ephemeral: true,
      });
    }
  },
};
