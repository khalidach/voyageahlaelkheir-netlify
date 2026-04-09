const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../prismaClient");

// Register User
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "Please enter all fields." });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ msg: "Password must be at least 6 characters long." });
    }

    const existingUser = await prisma.user.findUnique({ where: { username } });
    if (existingUser) {
      return res
        .status(400)
        .json({ msg: "User with this username already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
    });

    const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Set token as HttpOnly cookie
    res
      .cookie("token", token, {
        httpOnly: true,
        secure: true, // Must be true when SameSite is 'None'
        sameSite: "None", // Allow cross-site requests to send the cookie
      })
      .json({
        user: {
          id: newUser.id,
          username: newUser.username,
        },
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login User
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "Please enter all fields." });
    }

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials." });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    // Set token as HttpOnly cookie
    res
      .cookie("token", token, {
        httpOnly: true,
        secure: true, // Must be true when SameSite is 'None'
        sameSite: "None", // Allow cross-site requests to send the cookie
      })
      .json({
        user: {
          id: user.id,
          username: user.username,
        },
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validate Token (now checks cookie)
router.post("/tokenIsValid", async (req, res) => {
  try {
    const token = req.cookies.token; // Get token from cookie
    if (!token) return res.json(false);

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (!verified) return res.json(false);

    const user = await prisma.user.findUnique({ where: { id: verified.id } });
    if (!user) return res.json(false);

    return res.json(true);
  } catch (err) {
    res.json(false);
  }
});

module.exports = router;
