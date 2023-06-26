const { Schema, model } = require("mongoose");
const guildSchema = new Schema({
  _id: Schema.Types.ObjectId,
  guildId: Number,
  guildName: String,
  guildIcon: { type: String, require: false },
  guildLanguage: String,
  guildType: String,
  guildCreatedUsingBot: Boolean,
});

module.exports = new model("Guild", guildSchema, "guilds");
