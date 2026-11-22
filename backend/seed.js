require("dotenv").config();
const mongoose = require("mongoose");
const Sign = require("./models/Sign");

const vowels = "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ".split(" ");
const consonants =
  "ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ".split(" ");

const words = [
  ["আমি", "I"], ["তুমি", "You"], ["আপনি", "You (formal)"], ["হ্যাঁ", "Yes"],
  ["না", "No"], ["ধন্যবাদ", "Thank you"], ["পানি", "Water"], ["খাবার", "Food"],
  ["সাহায্য", "Help"], ["ভালো", "Good"], ["স্কুল", "School"], ["ডাক্তার", "Doctor"],
  ["ব্যথা", "Pain"], ["পুলিশ", "Police"],
];

const phrases = [
  ["আমার সাহায্য দরকার", "I need help"],
  ["আমি অসুস্থ", "I am sick"],
  ["ডাক্তার ডাকুন", "Call a doctor"],
  ["আপনার নাম কী", "What is your name"],
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const docs = [];
  vowels.forEach((b, i) => docs.push({ bangla: b, english: "Vowel", type: "alphabet", order: i }));
  consonants.forEach((b, i) =>
    docs.push({ bangla: b, english: "Consonant", type: "alphabet", order: vowels.length + i })
  );
  words.forEach(([b, e], i) => docs.push({ bangla: b, english: e, type: "word", order: i }));
  phrases.forEach(([b, e], i) => docs.push({ bangla: b, english: e, type: "phrase", order: i }));

  for (const d of docs) {
    const { bangla, ...rest } = d;
    await Sign.updateOne({ bangla }, { $setOnInsert: rest }, { upsert: true });
  }
  console.log(`Seed done: ${docs.length} signs`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});