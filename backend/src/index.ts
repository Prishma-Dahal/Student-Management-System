import "dotenv/config";
import express from "express";
import cors from "cors";
import studentRoutes from "./routes/students";

const app = express();
const PORT = process.env.PORT || 3000;

// allow the Angular app (port 4200) to call this API
app.use(cors({ origin: "http://localhost:4200" }));
// lets the server read JSON sent in request bodies
app.use(express.json());

// simple test route
app.get("/", (req, res) => {
  res.json({ message: "Student Management API is running" });
});

app.use("/api/students", studentRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});