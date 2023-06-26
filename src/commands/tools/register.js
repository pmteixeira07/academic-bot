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
    .setName("register")
    .setNameLocalizations({
      "pt-BR": "registar",
    })
    .setDescription("Register yourself to use the server!")
    .setDescriptionLocalizations({
      "pt-BR": "Regista-te para usares o servidor!",
    }),
  async execute(interaction) {
    const studentProfileId = await Student.findOne({
      studentDiscordId: interaction.user.id,
    });

    let modal,
      studentNumInput,
      studentNameInput,
      studentSurnameInput,
      studentYearInput,
      studentClassInput;

    switch (interaction.locale) {
      case "pt-BR":
        console.log("Linguagem local: pt-BR.");

        modal = new ModalBuilder()
          .setCustomId("registerForm")
          .setTitle("Preenche o formulário para te registares!");

        studentNumInput = new TextInputBuilder()
          .setCustomId("studentNumber")
          .setLabel("Qual é o teu número de aluno?")
          .setMinLength(7)
          .setMaxLength(7)
          .setPlaceholder("Ex.: 1000000")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentNameInput = new TextInputBuilder()
          .setCustomId("studentFirstName")
          .setLabel("Qual é o teu primeiro nome?")
          .setMinLength(1)
          .setMaxLength(20)
          .setPlaceholder("Ex.: Pedro")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentSurnameInput = new TextInputBuilder()
          .setCustomId("studentLastName")
          .setLabel("Qual é o teu último nome?")
          .setMinLength(1)
          .setMaxLength(50)
          .setPlaceholder("Ex.: Teixeira")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentYearInput = new TextInputBuilder()
          .setCustomId("studentYear")
          .setLabel("Que anos frequentas?")
          .setMinLength(1)
          .setMaxLength(5)
          .setPlaceholder("Ex.: 1,2,3")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentClassInput = new TextInputBuilder()
          .setCustomId("studentClasses")
          .setLabel("Que turmas frequentas?")
          .setMinLength(3)
          .setMaxLength(50)
          .setPlaceholder("Ex.: 3DA,3DB,3DC")
          .setRequired(false)
          .setStyle(TextInputStyle.Short);

        break;
      default:
        modal = new ModalBuilder()
          .setCustomId("registerForm")
          .setTitle("Fill out the form to complete registration!");

        studentNumInput = new TextInputBuilder()
          .setCustomId("studentNumber")
          .setLabel("What is your student number?")
          .setMinLength(7)
          .setMaxLength(7)
          .setPlaceholder("Ex.: 1000000")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentNameInput = new TextInputBuilder()
          .setCustomId("studentFirstName")
          .setLabel("What is your first name?")
          .setMinLength(1)
          .setMaxLength(20)
          .setPlaceholder("Ex.: Pedro")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentSurnameInput = new TextInputBuilder()
          .setCustomId("studentLastName")
          .setLabel("What is your last name?")
          .setMinLength(1)
          .setMaxLength(50)
          .setPlaceholder("Ex.: Teixeira")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentYearInput = new TextInputBuilder()
          .setCustomId("studentYear")
          .setLabel("What years are you in?")
          .setMinLength(1)
          .setMaxLength(5)
          .setPlaceholder("Ex.: 1,2,3")
          .setRequired(true)
          .setStyle(TextInputStyle.Short);

        studentClassInput = new TextInputBuilder()
          .setCustomId("studentClasses")
          .setLabel("Which classes are you in?")
          .setMinLength(3)
          .setMaxLength(50)
          .setPlaceholder("Ex.: 3DA,3DB,3DC")
          .setRequired(false)
          .setStyle(TextInputStyle.Short);

        break;
    }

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

    if (!studentProfileId) {
      await interaction.showModal(modal);
    } else {
      switch (interaction.locale) {
        case "pt-BR":
          await interaction.reply({
            content: "Já existe um perfil associado a esta conta do Discord.",
            ephemeral: true,
          });
          break;
        default:
          await interaction.reply({
            content:
              "There is already a profile associated to this Discord account.",
            ephemeral: true,
          });
          break;
      }
    }
  },
};
