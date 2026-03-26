const mongoose = require("mongoose");

let isConnected = false;

async function connectDB() {
    if (isConnected) return;

    try {
        const db = await mongoose.connect(process.env.MONGO_URL);
        isConnected = db.connections[0].readyState;
        console.log("MongoDB Connected");
    } catch (err) {
        console.log("Mongo Error:", err);
        throw err;
    }
}

module.exports = connectDB;