require("dotenv").config();
const mongoose = require("mongoose");
const Sign = require("./models/Sign");


const items = [
  ["আমি অসুস্থ", "I am sick", ["hospital"]],
  ["ডাক্তার ডাকুন", "Call a doctor", ["hospital"]],
  ["ব্যথা", "Pain", ["hospital"]],
  ["আমার ব্যথা করছে", "I am in pain", ["hospital"]],
  ["আমার ওষুধ লাগবে", "I need medicine", ["hospital"]],
  ["অ্যাম্বুলেন্স ডাকুন", "Call an ambulance", ["hospital", "police"]],
  ["আমার সাহায্য দরকার", "I need help", ["hospital", "police", "market"]],
  ["আমি শুনতে পাই না", "I cannot hear", ["hospital", "police", "market"]],
  ["পুলিশ", "Police", ["police"]],
  ["আমি বিপদে আছি", "I am in danger", ["police"]],
  ["আমি হারিয়ে গেছি", "I am lost", ["police"]],
  ["আমি দোভাষী চাই", "I need a sign language interpreter", ["hospital", "police"]],
  ["এটার দাম কত", "How much is this", ["market"]],
  ["আমি এটা নেব", "I will take this", ["market"]],
  ["দাম কমান", "Please reduce the price", ["market"]],
  ["ধন্যবাদ", "Thank you", ["market"]],
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  let i = 0;
  for (const [bangla, english, cats] of items) {
    await Sign.updateOne(
      { bangla },
      {
        $setOnInsert: { english, type: "phrase", order: 100 + i },
        $addToSet: { emergency: { $each: cats } },
      },
      { upsert: true }
    );
    i++;
  }
  console.log(`Emergency seed done: ${items.length} phrases`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});