// dashboard-backend/routes/programs.js

const router = require("express").Router();
const prisma = require("../prismaClient");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// --- GET ALL PROGRAMS ---
router.route("/").get(async (req, res) => {
  try {
    const programs = await prisma.program.findMany();
    res.json(programs);
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});

const uploadImage = async (file) => {
  try {
    const result = await cloudinary.uploader.upload(file.tempFilePath, {
      folder: "voyage-ahla-programs",
      resource_type: "image",
      transformation: [
        { width: 800, height: 600, crop: "fill" },
        { quality: "auto:low" },
      ],
    });
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload image to Cloudinary.");
  }
};

// --- ADD NEW PROGRAM ---
router.route("/add").post(async (req, res) => {
  try {
    let imageUrl = "";
    // ⭐️ UPDATED LOGIC HERE ⭐️
    if (req.files && req.files.imageFile) {
      imageUrl = await uploadImage(req.files.imageFile);
    } else if (req.body.image && typeof req.body.image === "string") {
      imageUrl = req.body.image;
    } else {
      return res
        .status(400)
        .json("Error: Image is required or invalid format.");
    }

    const {
      title,
      description,
      program_type,
      locations,
      packages,
      includes,
      days,
      nights,
    } = req.body;

    const newProgram = await prisma.program.create({
      data: {
        title,
        description,
        image: imageUrl,
        program_type,
        days: Number(days),
        nights: Number(nights),
        locations: typeof locations === 'string' ? JSON.parse(locations) : locations,
        packages: typeof packages === 'string' ? JSON.parse(packages) : packages,
        includes: typeof includes === 'string' ? JSON.parse(includes) : includes,
      },
    });

    res.json("Program added!");
  } catch (err) {
    console.error("Error adding program:", err);
    res.status(400).json("Error: " + err.message);
  }
});

// --- GET PROGRAM BY ID ---
router.route("/:id").get(async (req, res) => {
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

// --- DELETE PROGRAM BY ID ---
router.route("/:id").delete(async (req, res) => {
  try {
    await prisma.program.delete({
      where: { id: req.params.id },
    });
    res.json("Program deleted.");
  } catch (err) {
    res.status(400).json("Error: " + err.message);
  }
});

// --- UPDATE PROGRAM BY ID ---
router.route("/update/:id").post(async (req, res) => {
  try {
    const existingProgram = await prisma.program.findUnique({
      where: { id: req.params.id }
    });
    if (!existingProgram) return res.status(404).json("Program not found.");

    let imageUrl = existingProgram.image;
    // ⭐️ UPDATED LOGIC HERE ⭐️
    if (req.files && req.files.imageFile) {
      imageUrl = await uploadImage(req.files.imageFile);
    } else if (req.body.image && typeof req.body.image === "string") {
      imageUrl = req.body.image;
    }

    await prisma.program.update({
      where: { id: req.params.id },
      data: {
        title: req.body.title,
        description: req.body.description,
        image: imageUrl,
        program_type: req.body.program_type,
        days: Number(req.body.days),
        nights: Number(req.body.nights),
        locations: typeof req.body.locations === 'string' ? JSON.parse(req.body.locations) : req.body.locations,
        packages: typeof req.body.packages === 'string' ? JSON.parse(req.body.packages) : req.body.packages,
        includes: typeof req.body.includes === 'string' ? JSON.parse(req.body.includes) : req.body.includes,
      },
    });

    res.json("Program updated!");
  } catch (err) {
    console.error("Error updating program:", err);
    res.status(400).json("Error: " + err.message);
  }
});

module.exports = router;
