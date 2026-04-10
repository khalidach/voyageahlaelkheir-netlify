const express = require("express");
const cors = require("cors");
require("dotenv").config();
const fileUpload = require("express-fileupload");
const cookieParser = require("cookie-parser");
const prisma = require("./prismaClient");

const app = express();
const port = process.env.PORT || 5000;

// --- Middleware ---
app.use(
  cors({
    origin: [
      "http://localhost:8080",
      "http://localhost:5173",
      "https://voyageahlaelkheir.netlify.app",
      "https://voyageahlaelkheir.vercel.app",
      "https://voyageahloelkheir.netlify.app",
      process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true,
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/", // Add this line to specify the temporary directory
  })
);
app.use(cookieParser());

// --- Database Connection ---
// Prisma connection is established on the first query automatically,
// but we can test the connection here if we want.
prisma.$connect()
  .then(() => {
    console.log("PostgreSQL database connection established successfully!");
  })
  .catch((err) => {
    console.error("Failed to connect to PostgreSQL:", err);
  });

// --- API Routes ---
const programsRouter = require("./routes/programs");
const authRouter = require("./routes/auth");
const authMiddleware = require("./middleware/auth");

app.get("/", (req, res) => {
  res.send("Ahla Travel Agency Dashboard API is running!");
});

// Health check for Netlify
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Backend is running" });
});

// Optional: Wrap everything in /api if needed by the function loader
const apiRouter = express.Router();
app.use("/api", apiRouter);

// Duplicate public routes for /api prefix
apiRouter.use("/auth", authRouter);
apiRouter.get("/programs", async (req, res) => {
  try {
    const programs = await prisma.program.findMany();
    res.json(programs);
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});
apiRouter.get("/programs/:id", async (req, res) => {
  try {
    const program = await prisma.program.findUnique({
      where: { id: req.params.id },
    });
    if (!program) return res.status(404).json("Program not found.");
    res.json(program);
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});
apiRouter.use("/programs", authMiddleware, programsRouter);

app.use("/auth", authRouter);

// Public route for fetching all programs (for the main site)
app.get("/programs", async (req, res) => {
  try {
    const programs = await prisma.program.findMany();
    res.json(programs);
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});

// Public route for fetching a specific program by ID
app.get("/programs/:id", async (req, res) => {
  try {
    const program = await prisma.program.findUnique({
      where: { id: req.params.id },
    });
    if (!program) return res.status(404).json("Program not found.");
    res.json(program);
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});

// Protect all other /programs/* routes (POST, PUT, DELETE)
app.use("/programs", authMiddleware, programsRouter);

// --- Start the Server ---
if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
  });
}

module.exports = app;
