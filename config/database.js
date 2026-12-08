const mongoose = require("mongoose");

async function connectDatabase(uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/AC") {
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

module.exports = connectDatabase;
