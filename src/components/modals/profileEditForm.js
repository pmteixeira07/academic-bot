const nodemailer = require("nodemailer");
require("dotenv").config();
const { SENDER_EMAIL, SENDER_PASS } = process.env;
const Student = require("../../schemas/student");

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
    name: "profileEditForm",
  },
  async execute(interaction) {
    const studentProfile = await Student.findOne({
      studentDiscordId: interaction.user.id,
    });

    if (studentProfile) {
      const studentNewNumber =
        interaction.fields.getTextInputValue("studentNumber");
      if (isNaN(studentNewNumber)) {
        await interaction.reply({
          content: "Invalid Number! A student number only contains 7 numbers.",
          ephemeral: true,
        });
        return;
      }

      const studentNewFirstName =
        interaction.fields.getTextInputValue("studentFirstName");
      if (/\d/.test(studentNewFirstName)) {
        await interaction.reply({
          content: "Invalid First Name! Names don't have numbers on them.",
          ephemeral: true,
        });
        return;
      }

      const studentNewLastName =
        interaction.fields.getTextInputValue("studentLastName");
      if (/\d/.test(studentNewLastName)) {
        await interaction.reply({
          content: "Invalid Last Name! Names don't have numbers on them.",
          ephemeral: true,
        });
        return;
      }

      let studentNewYear =
        interaction.fields.getTextInputValue("studentNewYear");
      const yearArray = studentNewYear.split(",");
      yearArray.sort();
      studentNewYear = yearArray.toString();
      const yearRole = studentNewYear;

      switch (studentNewYear) {
        case "1":
          studentNewYear = "1st";
          break;
        case "2":
          studentNewYear = "2nd";
          break;
        case "3":
          studentNewYear = "3rd";
          break;
        case "1,2":
          studentNewYear = "1st & 2nd";
          break;
        case "1,3":
          studentNewYear = "1st & 3rd";
          break;
        case "2,3":
          studentNewYear = "2nd & 3rd";
          break;
        case "1,2,3":
          studentNewYear = "1st, 2nd & 3rd";
          break;
        default:
          await interaction.reply({
            content:
              "Invalid Year! In ISEP there are only 3 years in each course.\nMake sure you separated them correctly (ex.: 1,2,3).",
            ephemeral: true,
          });
          return;
      }

      let studentNewClasses =
        interaction.fields.getTextInputValue("studentNewClasses") ??
        "No classes provided!";

      let classesArray;
      if (studentNewClasses !== "No classes provided!") {
        studentNewClasses = studentNewClasses.toUpperCase();
        classesArray = studentNewClasses.split(",");
        classesArray.sort();
        studentNewClasses = classesArray.toString();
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

      console.log(studentProfile["studentNumber"]);
      console.log(studentProfile["studentFirstName"]);
      console.log(studentProfile["studentLastName"]);
      console.log(studentProfile["studentYear"]);
      console.log(studentProfile["studentClasses"]);

      console.log(studentNewNumber);
      console.log(studentNewFirstName);
      console.log(studentNewLastName);
      console.log(studentNewYear);
      console.log(studentNewClasses);

      studentProfile["studentDiscordTag"] = interaction.user.tag;
      studentProfile["studentDiscordIcon"] = interaction.user.displayAvatarURL()
        ? interaction.user.displayAvatarURL()
        : "None.";

      const parsed = parseInt(studentNewNumber);
      const studentOldClasses = studentProfile["studentClasses"];
      const oldClassesArray = studentOldClasses.split(",");
      oldClassesArray.sort();

      if (
        parsed === studentProfile["studentNumber"] &&
        studentNewFirstName === studentProfile["studentFirstName"] &&
        studentNewLastName === studentProfile["studentLastName"] &&
        studentNewYear === studentProfile["studentYear"] &&
        studentNewClasses === studentProfile["studentClasses"]
      ) {
        await interaction.reply({
          content: "Your Discord information was updated.",
          ephemeral: true,
        });
        return;
      } else if (
        parsed === studentProfile["studentNumber"] &&
        studentNewFirstName === studentProfile["studentFirstName"] &&
        studentNewLastName === studentProfile["studentLastName"] &&
        studentNewYear === studentProfile["studentYear"] &&
        studentNewClasses !== studentProfile["studentClasses"]
      ) {
        studentProfile["studentClasses"] = studentNewClasses;

        if (studentOldClasses !== "No classes provided!") {
          for (let i = 0; i < oldClassesArray.length; i++) {
            const oldRoleName = `Turma/Class ${oldClassesArray[i]}`;
            const oldClassRole = interaction.guild.roles.cache.find(
              (role) => role.name === oldRoleName
            );
            interaction.member.roles.remove(oldClassRole);
          }
        }

        if (studentNewClasses !== "No classes provided!") {
          for (let i = 0; i < classesArray.length; i++) {
            const roleName = `Turma/Class ${classesArray[i]}`;
            const classRole = interaction.guild.roles.cache.find(
              (role) => role.name === roleName
            );
            interaction.member.roles.add(classRole);
          }
        }

        await interaction.reply({
          content:
            "Your Discord information was updated. Your classes were updated.",
          ephemeral: true,
        });
        studentProfile.save().catch(console.error);
        console.log("Student profile updated!");
        console.log(studentProfile);
        return;
      } else {
        studentProfile["studentNumber"] = studentNewNumber;
        studentProfile["studentFirstName"] = studentNewFirstName;
        studentProfile["studentLastName"] = studentNewLastName;
        studentProfile["studentYear"] = studentNewYear;
        studentProfile["studentClasses"] = studentNewClasses;

        const randomNum =
          `${Math.floor(Math.random() * 10)}` +
          `${Math.floor(Math.random() * 10)}` +
          `${Math.floor(Math.random() * 10)}` +
          `${Math.floor(Math.random() * 10)}` +
          `${Math.floor(Math.random() * 10)}` +
          `${Math.floor(Math.random() * 10)}`;

        console.log(randomNum);

        const mailOptions = {
          from: SENDER_EMAIL,
          to: studentNewNumber + "@isep.ipp.pt",
          subject: "LEEC Discord Server - Confirm your identity",
          text: `Confirm the data below and copy the confirmation code to Discord to confirm your identity.\n\nYour Number: ${studentNewNumber}\nYour Name: ${studentNewFirstName} ${studentNewLastName}\nYour Year: ${studentNewYear}\nYour Classes: ${studentNewClasses}\n\nConfirmation Code:  ${randomNum}`,
        };

        transporter.sendMail(mailOptions, function (error, info) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Email sent to ${studentProfile["studentNumber"]}@isep.ipp.pt\n${info.response}`
            );
            interaction.reply({
              content: `An email was sent to ${studentProfile["studentNumber"]}@isep.ipp.pt.\nAccess it to confirm data and complete server registration.`,
              ephemeral: true,
            });
          }
        });

        await interaction.user.send({
          content: `Your Number: ${studentProfile["studentNumber"]}\nYour Name: ${studentProfile["studentFirstName"]} ${studentProfile["studentLastName"]}\nYour Year: ${studentProfile["studentYear"]}\nYour Classes: ${studentProfile["studentClasses"]}\n\n`,
        });

        await interaction.user
          .send("Input the code you received on your email.")
          .then(() => {
            const filter = (m) => m.author.id === interaction.user.id;

            interaction.user.dmChannel
              .awaitMessages({ filter, time: 60000, max: 1, errors: ["time"] })
              .then((messages) => {
                const confirmCode = messages.first().content;
                console.log(confirmCode);
                if (confirmCode === randomNum) {
                  interaction.user.send(
                    "You've inserted the correct code. Your profile has been updated!"
                  );
                  studentProfile.save().catch(console.error);
                  console.log("Student profile updated!");
                  console.log(studentProfile);
                } else {
                  interaction.user.send(
                    "You've inserted the wrong code. No changes were made to your profile!"
                  );
                  return;
                }
              })
              .catch(() => {
                interaction.user.send("You did not enter any input!");
                return;
              });
          });

        const memberNickname = studentNewFirstName.concat(
          " ",
          studentNewLastName
        );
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
            if (interaction.member.roles.cache.has(Role2nd.id)) {
              interaction.member.roles.remove(Role2nd);
            }
            if (interaction.member.roles.cache.has(Role3rd.id)) {
              interaction.member.roles.remove(Role3rd);
            }

            interaction.member.roles.add(Role1st);
            break;
          case "2":
            if (interaction.member.roles.cache.has(Role1st.id)) {
              interaction.member.roles.remove(Role1st);
            }
            if (interaction.member.roles.cache.has(Role3rd.id)) {
              interaction.member.roles.remove(Role3rd);
            }

            interaction.member.roles.add(Role2nd);
            break;
          case "3":
            if (interaction.member.roles.cache.has(Role1st.id)) {
              interaction.member.roles.remove(Role1st);
            }
            if (interaction.member.roles.cache.has(Role2nd.id)) {
              interaction.member.roles.remove(Role2nd);
            }

            interaction.member.roles.add(Role3rd);
            break;
          case "1,2":
            if (interaction.member.roles.cache.has(Role3rd.id)) {
              interaction.member.roles.remove(Role3rd);
            }

            interaction.member.roles.add(Role1st);
            interaction.member.roles.add(Role2nd);
            break;
          case "1,3":
            if (interaction.member.roles.cache.has(Role2nd.id)) {
              interaction.member.roles.remove(Role2nd);
            }

            interaction.member.roles.add(Role1st);
            interaction.member.roles.add(Role3rd);
            break;
          case "2,3":
            if (interaction.member.roles.cache.has(Role1st.id)) {
              interaction.member.roles.remove(Role1st);
            }

            interaction.member.roles.add(Role2nd);
            interaction.member.roles.add(Role3rd);
            break;
          case "1,2,3":
            interaction.member.roles.add(Role1st);
            interaction.member.roles.add(Role2nd);
            interaction.member.roles.add(Role3rd);
            break;
        }

        if (studentOldClasses !== "No classes provided!") {
          for (let i = 0; i < oldClassesArray.length; i++) {
            const roleName = `Turma/Class ${oldClassesArray[i]}`;
            const classRole = interaction.guild.roles.cache.find(
              (role) => role.name === roleName
            );
            interaction.member.roles.remove(classRole);
          }
        }

        if (studentNewClasses !== "No classes provided!") {
          for (let i = 0; i < classesArray.length; i++) {
            const roleName = `Turma/Class ${classesArray[i]}`;
            const classRole = interaction.guild.roles.cache.find(
              (role) => role.name === roleName
            );
            interaction.member.roles.add(classRole);
          }
        }
      }
    } else {
      await interaction.reply({
        content: "There is no profile associated with this Discord account.",
        ephemeral: true,
      });
    }
  },
};
