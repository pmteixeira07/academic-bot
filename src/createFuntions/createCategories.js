const { PermissionFlagsBits, ChannelType } = require("discord.js");
const { getRoleIDs } = require("./createRoles");
const { MODPermsDeny, GeneralPerms } = require("./Permissions/Permissions");
const guildP = require("../schemas/guild.js");
//  const XLSX = require("xlsx");

async function createCategories(Guild) {
  const RoleIDs = await getRoleIDs(Guild);
  //	console.log(RoleIDs);

  const guildProfile = await guildP.findOne({ guildId: Guild.id });

  const guildLanguage = guildProfile["guildLanguage"];

  const local = require("../localization/" + guildLanguage + ".json");

  //  const guildType = guildProfile["guildType"];
  //  const filePath = guildProfile["filePath"];

  //  const workbook = XLSX.readFile(filePath);

  //  Reception Category
  await Guild.channels
    .create({
      name: local[5]["reception"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: RoleIDs.everyoneRoleID,
          type: 0,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: RoleIDs.mainRoleID,
          type: 0,
          deny: GeneralPerms,
        },
        {
          id: RoleIDs.moviesRoleID,
          type: 0,
          deny: GeneralPerms,
        },
        {
          id: RoleIDs.gamesRoleID,
          type: 0,
          deny: GeneralPerms,
        },
        {
          id: RoleIDs.modRoleID,
          type: 0,
          deny: MODPermsDeny,
        },
      ],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["welcome"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["rules"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (rulesChannel) => {
          await rulesChannel.send("First");
          await Guild.edit({
            rulesChannel: rulesChannel.id,
          }).catch(console.error);
        });
      await Guild.channels
        .create({
          name: local[5]["faq"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["login"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.UseApplicationCommands,
              ],
            },
            {
              id: RoleIDs.modRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            {
              id: RoleIDs.mainRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            {
              id: RoleIDs.moviesRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            {
              id: RoleIDs.gamesRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
    });

  // Staff Category
  await Guild.channels
    .create({
      name: local[5]["staff"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: RoleIDs.everyoneRoleID,
          type: 0,
          deny: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: RoleIDs.modRoleID,
          type: 0,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
          ],
          deny: [
            PermissionFlagsBits.ManageMessages,
            PermissionFlagsBits.ManageThreads,
            PermissionFlagsBits.UseApplicationCommands,
            PermissionFlagsBits.PrioritySpeaker,
            PermissionFlagsBits.MuteMembers,
            PermissionFlagsBits.DeafenMembers,
            PermissionFlagsBits.MoveMembers,
          ],
        },
      ],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["staffChat"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["staffCommands"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              deny: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
            {
              id: RoleIDs.modRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
              deny: [
                PermissionFlagsBits.ManageMessages,
                PermissionFlagsBits.ManageThreads,
              ],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["defaultLogs"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              deny: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
            {
              id: RoleIDs.modRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
              deny: MODPermsDeny,
            },
          ],
        })
        .then(async (updatesChannel) => {
          await updatesChannel.send("First");
          await Guild.edit({
            publicUpdatesChannel: updatesChannel.id,
          })
            .then(async (updatedGuild) => {
              await Guild.edit({
                defaultMessageNotifications: 1,
                explicitContentFilter: 2,
                verificationLevel: 2,
                features: [...Guild.features, "COMMUNITY"],
              }).catch(console.error);

              console.log("Edited guild:", updatedGuild.name);
            })
            .catch(console.error);
        })
        .catch(console.error);
      await Guild.channels
        .create({
          name: local[5]["messageLogs"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              deny: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
            {
              id: RoleIDs.modRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
              deny: MODPermsDeny,
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["staffLogs"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              deny: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
            {
              id: RoleIDs.modRoleID,
              type: 0,
              deny: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["staffVC"],
          type: ChannelType.GuildVoice,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
    });

  // Important Category
  await Guild.channels
    .create({
      name: local[5]["important"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: RoleIDs.everyoneRoleID,
          type: 0,
          allow: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: RoleIDs.moviesRoleID,
          type: 0,
          deny: GeneralPerms,
        },
        {
          id: RoleIDs.gamesRoleID,
          type: 0,
          deny: GeneralPerms,
        },
        {
          id: RoleIDs.modRoleID,
          type: 0,
          deny: [
            PermissionFlagsBits.CreatePublicThreads,
            PermissionFlagsBits.CreatePrivateThreads,
            PermissionFlagsBits.ManageMessages,
            PermissionFlagsBits.ManageThreads,
            PermissionFlagsBits.SendTTSMessages,
            PermissionFlagsBits.SendVoiceMessages,
            PermissionFlagsBits.UseApplicationCommands,
          ],
        },
      ],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["announcements"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["calendar"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["cUnitFiles"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["schedules"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["exams"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["support"],
          type: ChannelType.GuildForum,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.modRoleID,
              type: 0,
            },
          ],
        })
        .then(async (Channel) => {
          await Channel.setAvailableTags([
            { name: "Important", moderated: false, emoji: { name: "❗" } },
            { name: "Accepted", moderated: true, emoji: { name: "✅" } },
            { name: "Resolved", moderated: true, emoji: { name: "☑️" } },
            { name: "Pending", moderated: true, emoji: { name: "📌" } },
            { name: "Refused", moderated: true, emoji: { name: "❌" } },
            { name: "Question", moderated: false, emoji: { name: "❓" } },
            { name: "Sugestion", moderated: false, emoji: { name: "💭" } },
            { name: "Complaint", moderated: false, emoji: { name: "⛔" } },
            { name: "Server", moderated: false, emoji: { name: "🏠" } },
            { name: "Other", moderated: false, emoji: { name: "🌐" } },
          ]);
          //  Slowmode - Posts: 5 minutes
          await Channel.setDefaultThreadRateLimitPerUser(300);
          //  Filter Order: LatestActivity
          await Channel.setDefaultSortOrder(0);
          //  Default Layout: GalleryView
          await Channel.setDefaultForumLayout(2);
          //  Default Reaction: ⬆️
          await Channel.setDefaultReactionEmoji({ name: "⬆️" });
          //  Slowmode - Messages: 5 seconds
          await Channel.setRateLimitPerUser(5);
          //  Hide after inactivity: ThreeDays
          await Channel.setDefaultAutoArchiveDuration(4320);
          //  Posting Guidelines
          await Channel.setTopic(
            "**Respect the server rules.** \nUse the Forum to post **doubts** about subjects, to give **suggestions** to improve the server, or to **report** someone who is breaking the rules. \n**Use the tags** correctly in the posts, to make it easier to find the specific theme and **avoid repeated posts**.\n**Always search before posting.** Someone may have already asked the same question or given the same suggestion."
          );
          await Channel.threads.create({
            name: "How to make a post?",
            message: {
              content:
                "In this forum you can ask your questions or make suggestions for the server. \n\nTo make a post, just click the button in the search bar that says *New Post*, write a title, a description, select tags depending on the topic of the post, and add an image if you like. Then just click on *Post* and that's it, your post will appear below.\n**Don't forget to follow the *Post Guidelines* when making a post.** \n\n**How to make a GOOD post?**\n**- Have a good title:**The title should summarize the problem or question, or briefly present the suggestion; \n**- Have an explanatory and detailed description:** A good description helps to facilitate the understanding of the problem, doubt or suggestion. But it shouldn't be overdone either, or people might not have the patience to read it; \n**- Select the correct tags:** Having tags on posts is mandatory to make it easier for Staff and members to find your post. If no tag relates to the post, you must tag *🌐Other*; \n**- Sometimes text just isn't enough:**If you have an image or video that you think would help explain your post better, you can add it to the post at any time. \n\n**Other considerations regarding the Forum:** \n**- The Forum has slow mode enabled:**You can only make one post every 5 minutes; \n**- Beware of repeated posts:** Before making a post about a topic, doubt or suggestion, make sure that no one else has made a post about it recently. When you write a title, the Forum itself searches for similar posts to avoid duplicates. \n**- There is a maximum number of tags per post:**The maximum number of tags per post is 5, imposed by Discord itself. So don't try to put more than 3 or 4. \n**- View Closed Posts/Older Posts:**To view posts already closed by a Staff member, or because a week has passed, you have to change the filter setting from *Recent Activity* to *Create Time*.",
            },
            appliedTags: [
              Channel.availableTags[0].id,
              Channel.availableTags[8].id,
              Channel.availableTags[9].id,
            ],
          });
        });
      await Guild.channels
        .create({
          name: local[5]["roles"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.modRoleID,
              type: 0,
              deny: MODPermsDeny,
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
    });

  // Public Chats Category
  await Guild.channels
    .create({
      name: local[5]["publicChats"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["generalChat"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["worldChat"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["offTopic"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["emojis"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["divulgation"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["commandsRoom"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels.create({
        name: local[5]["generalVC"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
    });

  // Study Rooms Category
  await Guild.channels
    .create({
      name: local[5]["studyRooms"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      for (let i = 1; i < 9; i++) {
        await Guild.channels.create({
          name: `${local[5]["studyRoomVC"]} ${i}`,
          type: ChannelType.GuildVoice,
          parent: CategoryChannel,
        });
      }
    });

  /*
  let sheetnames, data;
  switch (guildType) {
    case "university":
      sheetnames = workbook.SheetNames[0];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
    case "faculty":
      sheetnames = workbook.SheetNames[1];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
    case "polytechnicInstitute":
      sheetnames = workbook.SheetNames[2];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
    case "higherInstitute":
      sheetnames = workbook.SheetNames[3];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
    case "school":
      sheetnames = workbook.SheetNames[4];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
    case "course":
      sheetnames = workbook.SheetNames[5];
      data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetnames]);
      break;
  }
  
  console.log(data);
  */

  // Animes, Movies & Series Category
  await Guild.channels
    .create({
      name: local[5]["AMSeries"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: RoleIDs.moviesRoleID,
          type: 0,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
      ],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["anime"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["moviesSeriesChat"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels.create({
        name: local[5]["animeCinema"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
      await Guild.channels.create({
        name: local[5]["movieCinema"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
      await Guild.channels.create({
        name: local[5]["seriesTV"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
    });

  // Events & Games Category
  await Guild.channels
    .create({
      name: local[5]["eventsGames"],
      type: ChannelType.GuildCategory,
      permissionOverwrites: [
        {
          id: RoleIDs.gamesRoleID,
          type: 0,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
      ],
    })
    .then(async (CategoryChannel) => {
      //	console.log(CategoryChannel.permissionOverwrites.cache);

      await Guild.channels
        .create({
          name: local[5]["events"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.gamesRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
              deny: GeneralPerms,
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["giveaways"],
          type: ChannelType.GuildAnnouncement,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.gamesRoleID,
              type: 0,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.ReadMessageHistory,
              ],
              deny: GeneralPerms,
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["gamingChat"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels
        .create({
          name: local[5]["giveawayCommands"],
          type: ChannelType.GuildText,
          parent: CategoryChannel,
          permissionOverwrites: [
            {
              id: RoleIDs.everyoneRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            {
              id: RoleIDs.gamesRoleID,
              type: 0,
              deny: [PermissionFlagsBits.ViewChannel],
            },
          ],
        })
        .then(async (Channel) => await Channel.send("First"));
      await Guild.channels.create({
        name: local[5]["eventVC"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
      await Guild.channels.create({
        name: local[5]["gamingVC"],
        type: ChannelType.GuildVoice,
        parent: CategoryChannel,
      });
    });
}

module.exports = { createCategories };
