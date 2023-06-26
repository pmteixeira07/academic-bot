const nodemailer = require("nodemailer");
require("dotenv").config();
const { SENDER_EMAIL, SENDER_PASS } = process.env;
const Student = require("../../schemas/student");
const mongoose = require("mongoose");

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  secure: false,
  auth: {
    user: SENDER_EMAIL,
    pass: SENDER_PASS,
  },
});

module.exports = {
  data: {
    name: "registerForm",
  },
  async execute(interaction) {
    const studentNumber = interaction.fields.getTextInputValue("studentNumber");
    if (isNaN(studentNumber)) {
      switch (interaction.locale) {
        case "pt-BR":
          await interaction.reply({
            content:
              "Número inválido! O número de estudante apenas contém 7 números.",
            ephemeral: true,
          });
          break;
        default:
          await interaction.reply({
            content:
              "Invalid number! A student number only contains 7 numbers.",
            ephemeral: true,
          });
          break;
      }
      return;
    }

    const studentFirstName =
      interaction.fields.getTextInputValue("studentFirstName");
    if (/\d/.test(studentFirstName)) {
      switch (interaction.locale) {
        case "pt-BR":
          await interaction.reply({
            content: "Primeiro nome inválido! Nomes não têm números.",
            ephemeral: true,
          });
          break;
        default:
          await interaction.reply({
            content: "Invalid first name! Names don't have numbers on them.",
            ephemeral: true,
          });
          break;
      }
      return;
    }

    const studentLastName =
      interaction.fields.getTextInputValue("studentLastName");
    if (/\d/.test(studentLastName)) {
      switch (interaction.locale) {
        case "pt-BR":
          await interaction.reply({
            content: "Último nome inválido! Nomes não têm números.",
            ephemeral: true,
          });
          break;
        default:
          await interaction.reply({
            content: "Invalid last name! Names don't have numbers on them.",
            ephemeral: true,
          });
          break;
      }
      return;
    }

    let studentYear = interaction.fields.getTextInputValue("studentYear");
    const yearArray = studentYear.split(",");
    yearArray.sort();
    studentYear = yearArray.toString();
    const yearRole = studentYear;
    switch (studentYear) {
      case "1":
        studentYear = "1st";
        break;
      case "2":
        studentYear = "2nd";
        break;
      case "3":
        studentYear = "3rd";
        break;
      case "1,2":
        studentYear = "1st & 2nd";
        break;
      case "1,3":
        studentYear = "1st & 3rd";
        break;
      case "2,3":
        studentYear = "2nd & 3rd";
        break;
      case "1,2,3":
        studentYear = "1st, 2nd & 3rd";
        break;
      default:
        switch (interaction.locale) {
          case "pt-BR":
            await interaction.reply({
              content:
                "Ano inválido! No ISEP existem apenas três anos numa licenciatura.\nCertifica-te de separá-los corretamente (ex.: 1,2,3).",
              ephemeral: true,
            });
            break;
          default:
            await interaction.reply({
              content:
                "Invalid year! In ISEP there are only three years in each course.\nMake sure you separated them correctly (ex.: 1,2,3).",
              ephemeral: true,
            });
            break;
        }
        return;
    }

    let studentClasses =
      interaction.fields.getTextInputValue("studentClasses") ??
      "No classes provided!";

    // console.log(studentClasses);

    let classesArray;
    if (studentClasses !== "No classes provided!") {
      studentClasses = studentClasses.toUpperCase();
      classesArray = studentClasses.split(",");
      classesArray.sort();
      studentClasses = classesArray.toString();
      for (let i = 0; i < classesArray.length; i++) {
        const roleName = `Turma/Class ${classesArray[i]}`;
        // console.log(roleName);
        const classRole = interaction.guild.roles.cache.find(
          (role) => role.name === roleName
        );
        // console.log(classRole);
        if (classRole === undefined) {
          await interaction.reply({
            content: `The class ${classesArray[i]} does not exist. Please correct it.`,
            ephemeral: true,
          });
          return;
        }
      }
    }
    // console.log(classesArray);

    let studentProfile;
    const studentProfileNum = await Student.findOne({
      studentNumber: studentNumber,
    });

    let randomNum = 0;
    let confirmCode = 0;

    if (!studentProfileNum) {
      randomNum =
        `${Math.floor(Math.random() * 10)}` +
        `${Math.floor(Math.random() * 10)}` +
        `${Math.floor(Math.random() * 10)}` +
        `${Math.floor(Math.random() * 10)}` +
        `${Math.floor(Math.random() * 10)}` +
        `${Math.floor(Math.random() * 10)}`;

      console.log(randomNum);

      const mailOptions = {
        from: SENDER_EMAIL,
        to: studentNumber + "@isep.ipp.pt",
        subject: "LEEC Discord Server - Confirm your identity",
        text: `Confirm the data below and copy the confirmation code to Discord to confirm your identity.\n\nYour Number: ${studentNumber}\nYour Name: ${studentFirstName} ${studentLastName}\nYour Year: ${studentYear}\nYour Classes: ${studentClasses}\n\nConfirmation Code:  ${randomNum}`,
      };

      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log(error);
        } else {
          console.log(
            `Email sent to ${studentNumber}@isep.ipp.pt\n${info.response}`
          );

          interaction.reply({
            content: `An email was sent to ${studentNumber}@isep.ipp.pt.\nAccess it to confirm your data and send here your confirmation code to confirm registration.`,
            ephemeral: true,
          });
        }
      });

      studentProfile = await new Student({
        _id: mongoose.Types.ObjectId(),
        studentDiscordId: interaction.user.id,
        studentDiscordTag: interaction.user.tag,
        studentDiscordIcon: interaction.user.displayAvatarURL()
          ? interaction.user.displayAvatarURL()
          : "None.",
        studentNumber: studentNumber,
        studentFirstName: studentFirstName,
        studentLastName: studentLastName,
        studentYear: studentYear,
        studentClasses: studentClasses,
      });

      await interaction.user.send(
        `Your Number: ${studentNumber}\nYour Name: ${studentFirstName} ${studentLastName}\nYour Year: ${studentYear}\nYour Classes: ${studentClasses}\n\n`
      );

      await interaction.user
        .send("Input the code you received on your email.")
        .then(() => {
          const filter = (m) => m.author.id === interaction.user.id;

          interaction.user.dmChannel
            .awaitMessages({ filter, time: 60000, max: 1, errors: ["time"] })
            .then((messages) => {
              confirmCode = messages.first().content;
              console.log(confirmCode);
              if (confirmCode === randomNum) {
                interaction.user.send(
                  "You've inserted the correct code. Your profile has been created!"
                );
                studentProfile.save().catch(console.error);
                console.log("New Student profile created!");
                console.log(studentProfile);
              } else {
                interaction.user.send(
                  "You've inserted the wrong code. Start the process from the beginning!"
                );
                return;
              }
            })
            .catch(() => {
              interaction.user.send("You did not enter any input!");
              return;
            });
        });

      const memberNickname = studentFirstName.concat(" ", studentLastName);
      if (interaction.user.id !== interaction.guild.ownerId) {
        interaction.member.setNickname(memberNickname);
      }

      const Role1st = interaction.guild.roles.cache.find(
        (role) => role.name === "1.º Ano / 1st Year"
      );
      const Role2nd = interaction.guild.roles.cache.find(
        (role) => role.name === "2.º Ano / 2nd Year"
      );
      const Role3rd = interaction.guild.roles.cache.find(
        (role) => role.name === "3.º Ano / 3rd Year"
      );

      switch (yearRole) {
        case "1":
          interaction.member.roles.add(Role1st);
          break;
        case "2":
          interaction.member.roles.add(Role2nd);
          break;
        case "3":
          interaction.member.roles.add(Role3rd);
          break;
        case "1,2":
          interaction.member.roles.add(Role1st);
          interaction.member.roles.add(Role2nd);
          break;
        case "1,3":
          interaction.member.roles.add(Role1st);
          interaction.member.roles.add(Role3rd);
          break;
        case "2,3":
          interaction.member.roles.add(Role2nd);
          interaction.member.roles.add(Role3rd);
          break;
        case "1,2,3":
          interaction.member.roles.add(Role1st);
          interaction.member.roles.add(Role2nd);
          interaction.member.roles.add(Role3rd);
          break;
      }

      if (studentClasses !== "No classes provided!") {
        for (let i = 0; i < classesArray.length; i++) {
          const roleName = `Turma/Class ${classesArray[i]}`;
          const classRole = interaction.guild.roles.cache.find(
            (role) => role.name === roleName
          );
          interaction.member.roles.add(classRole);
        }
      }
    } else {
      await interaction.reply({
        content:
          "This Student Number is already associated to another Discord account.",
        ephemeral: true,
      });
      return;
    }
  },
};
