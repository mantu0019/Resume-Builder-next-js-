import mongoose from "mongoose";
import dns from "node:dns/promises";

 
dns.setServers(["1.1.1.1", "8.8.8.8"]);
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONOG_URI!);

    console.log("mongodb connected ");
  } catch (error) {
    console.log("some error from database connection", error);
  }
};

export default connectDB;
