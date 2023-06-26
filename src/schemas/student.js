const { Schema, model } = require("mongoose");
const studentSchema = new Schema({
  _id: Schema.Types.ObjectId,
  studentDiscordId: Number,
  studentDiscordTag: String,
  studentDiscordIcon: { type: String, require: false },
  studentNumber: Number,
  studentFirstName: String,
  studentLastName: String,
  studentYear: String,
  studentClasses: { type: String, require: false },
});

module.exports = new model("Student", studentSchema, "students");
