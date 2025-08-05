import { app } from "./app.js";
import dotenv from "dotenv";
import connectDB from "./config/index.js";

dotenv.config();

const PORT = process.env.port || 8000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} `);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection error", error);
  });
