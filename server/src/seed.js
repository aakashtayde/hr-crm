import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
import Employee from "./models/Employee.js";
import Department from "./models/Department.js";
import Designation from "./models/Designation.js";

await mongoose.connect(process.env.MONGO_URI);
const email = process.env.SEED_ADMIN_EMAIL,
  password = process.env.SEED_ADMIN_PASSWORD;
if (!(await User.findOne({ email }))) {
  const user = await User.create({
    name: "Super Admin",
    email,
    password,
    role: "SuperAdmin",
  });
  await Employee.create({
    employeeId: "EMP-0000",
    user: user._id,
    firstName: "Super",
    lastName: "Admin",
    email,
  });
  console.log(`SuperAdmin created: ${email}`);
}
for (const name of ["Engineering", "Human Resources", "Sales", "Finance"])
  await Department.updateOne({ name }, { name }, { upsert: true });
for (const title of [
  "Software Engineer",
  "HR Executive",
  "Sales Executive",
  "Accountant",
  "Manager",
])
  await Designation.updateOne({ title }, { title }, { upsert: true });
console.log("Seed done");
process.exit(0);
