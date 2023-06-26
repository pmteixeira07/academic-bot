const { PermissionFlagsBits } = require("discord.js");
const { MODPermsAllow, GeneralPerms } = require("./Permissions/Permissions");

async function createRoles(Guild) {
  await Guild.roles
    .edit(Guild.roles.everyone.id, {
      permissions: [],
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "ADM",
      color: "#010000",
      permissions: [PermissionFlagsBits.Administrator],
    })
    .then(async (Role) => {
      await Guild.members.addRole({
        user: Guild.ownerId,
        role: Role,
      });
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "🤖BOT🤖",
      color: "#00e3ff",
      permissions: [PermissionFlagsBits.Administrator],
    })
    .then(async (Role) => {
      await Guild.members.me.roles.add(Role);
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "MOD",
      color: "#ff0000",
      permissions: MODPermsAllow,
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "LEEC",
      color: "#0b5796",
      permissions: GeneralPerms,
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "🏆Events & Games🎮",
      color: "#007502",
      permissions: GeneralPerms,
    })
    .catch(console.error);
  await Guild.roles
    .create({
      name: "💮Animes, Movies & Series🎥",
      color: "#f303d0",
      permissions: GeneralPerms,
    })
    .catch(console.error);
}

async function getRoleIDs(Guild) {
  const everyoneRoleID = Guild.roles.everyone.id;
  const admRoleID = await Guild.roles.cache.find((role) => role.name === "ADM")
    .id;
  const botRoleID = await Guild.roles.cache.find(
    (role) => role.name === "🤖BOT🤖"
  ).id;
  const modRoleID = await Guild.roles.cache.find((role) => role.name === "MOD")
    .id;
  const mainRoleID = await Guild.roles.cache.find(
    (role) => role.name === "LEEC"
  ).id;
  const gamesRoleID = await Guild.roles.cache.find(
    (role) => role.name === "🏆Events & Games🎮"
  ).id;
  const moviesRoleID = await Guild.roles.cache.find(
    (role) => role.name === "💮Animes, Movies & Series🎥"
  ).id;

  return {
    everyoneRoleID,
    admRoleID,
    botRoleID,
    modRoleID,
    mainRoleID,
    gamesRoleID,
    moviesRoleID,
  };
}

module.exports = { createRoles, getRoleIDs };
