
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("./models/user");

async function createRecruiter() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "recruiter.demo@example.com";
    const password = "Recruiter@123";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Recruiter account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "Demo Recruiter",
      email,
      password: hashedPassword,
      role: "recruiter"
    });

    console.log("Recruiter created successfully!");
    console.log("Email:", email);
    console.log("Password:", password);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createRecruiter();
