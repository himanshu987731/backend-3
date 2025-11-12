/**
 * 🏦 Account Transfer System with Balance Validation (Single File)
 * 
 * 👉 Instructions:
 * 1. Run:
 *      npm init -y
 *      npm install express mongoose
 * 2. Make sure MongoDB is running locally (default: mongodb://127.0.0.1:27017)
 * 3. Run this file with:
 *      node server.js
 * 4. Test using Postman or any API client
 *      - POST /create (to create users)
 *      - POST /transfer (to transfer money)
 */

const express = require("express");
const mongoose = require("mongoose");
const app = express();
app.use(express.json());

// ✅ Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/bank_system", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ Define User Schema
const userSchema = new mongoose.Schema({
  name: String,
  balance: Number,
});

const User = mongoose.model("User", userSchema);

// ✅ Route: Create User
app.post("/create", async (req, res) => {
  try {
    const { name, balance } = req.body;
    if (!name || balance == null)
      return res.status(400).json({ error: "Name and balance are required" });

    const newUser = await User.create({ name, balance });
    res.status(201).json({ message: "User created successfully", user: newUser });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Route: Transfer Money (No Transactions Used)
app.post("/transfer", async (req, res) => {
  try {
    const { from, to, amount } = req.body;

    if (!from || !to || !amount)
      return res.status(400).json({ error: "from, to, and amount are required" });

    // 1️⃣ Fetch both users
    const sender = await User.findOne({ name: from });
    const receiver = await User.findOne({ name: to });

    if (!sender) return res.status(404).json({ error: "Sender not found" });
    if (!receiver) return res.status(404).json({ error: "Receiver not found" });

    // 2️⃣ Check balance
    if (sender.balance < amount)
      return res.status(400).json({ error: "Insufficient balance" });

    // 3️⃣ Deduct and Add (Sequential, not transactional)
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    // 4️⃣ Respond
    res.json({
      message: `Successfully transferred ₹${amount} from ${from} to ${to}`,
      sender: { name: sender.name, balance: sender.balance },
      receiver: { name: receiver.name, balance: receiver.balance },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Route: View All Users
app.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// ✅ Start Server
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

