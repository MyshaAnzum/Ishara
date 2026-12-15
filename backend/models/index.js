const mongoose = require("mongoose");

const { Schema, model } = mongoose;

// User Schema
const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  role: {
    type: String,
    enum: ["LEARNER", "TEACHER", "ADMIN"],
    default: "LEARNER"
  },

  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streak: { type: Number, default: 0 },
  lastActiveDate: Date,
  badges: [String],

  classIds: [{
    type: Schema.Types.ObjectId,
    ref: "Class"
  }]

}, { timestamps: true });

// Class Schema
const classSchema = new Schema({
  name: String,

  joinCode: {
    type: String,
    unique: true
  },

  teacherId: {
    type: Schema.Types.ObjectId,
    ref: "User"
  }

}, { timestamps: true });

// Quiz Schema
const quizSchema = new Schema({
  title: String,

  classId: {
    type: Schema.Types.ObjectId,
    ref: "Class"
  },

  timeLimit: {
    type: Number,
    default: 300
  }

}, { timestamps: true });

// Question Schema
const questionSchema = new Schema({
  quizId: {
    type: Schema.Types.ObjectId,
    ref: "Quiz"
  },

  type: {
    type: String,
    enum: ["MCQ", "CAMERA"],
    required: true
  },

  signLabel: String,
  mediaUrl: String,
  options: [String],
  answer: String,

  difficulty: {
    type: Number,
    default: 1
  }
});

// Attempt Schema
const attemptSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },

  quizId: {
    type: Schema.Types.ObjectId,
    ref: "Quiz"
  },

  score: Number,
  total: Number,
  xpEarned: Number,

  mode: {
    type: String,
    default: "QUIZ"
  }

}, { timestamps: true });

// Sign Statistics Schema
const signStatSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },

  sign: String,

  correct: {
    type: Number,
    default: 0
  },

  wrong: {
    type: Number,
    default: 0
  }
});

signStatSchema.index(
  { userId: 1, sign: 1 },
  { unique: true }
);

// Create Models
const User = model("User", userSchema);
const Class = model("Class", classSchema);
const Quiz = model("Quiz", quizSchema);
const Question = model("Question", questionSchema);
const Attempt = model("Attempt", attemptSchema);
const SignStat = model("SignStat", signStatSchema);

// Export Models
module.exports = {
  User,
  Class,
  Quiz,
  Question,
  Attempt,
  SignStat
};