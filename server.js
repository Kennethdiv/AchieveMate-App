const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const cors = require("cors");
const multer = require("multer");

const app = express();
const port = 3000;

// Middleware
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: "your-secret-key",
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "achievemate",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Error connecting to MySQL:", err.message);
  } else {
    console.log("✅ Connected to MySQL");
  }
});

// Multer setup for profile picture uploads (stored in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// 🔐 LOGIN
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const query = "SELECT * FROM login WHERE username = ?";
  db.query(query, [username], async (err, results) => {
    if (err) return res.status(500).json({ message: "Internal server error" });

    if (results.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const user = results[0];

    if (user.usertype !== "Student") {
      return res.status(403).json({ success: false, message: "Access denied: Only students are allowed." });
    }

    try {
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      const lookupQuery = "SELECT userId FROM studentmanagement WHERE Login_id = ?";
      db.query(lookupQuery, [user.Login_id], (lookupErr, lookupRes) => {
        if (lookupErr) return res.status(500).json({ message: "Database lookup error" });

        if (lookupRes.length === 0) {
          return res.status(404).json({ message: "Student profile not found" });
        }

        const userId = lookupRes[0].userId;
        req.session.user = {
          username: user.username,
          usertype: user.usertype,
          login_id: user.Login_id,
          userId: userId,
        };

        return res.json({
          success: true,
          usertype: user.usertype,
          login_id: user.Login_id,
          userId: userId,
        });
      });
    } catch (err) {
      return res.status(500).json({ message: "Server error during password check" });
    }
  });
});

// 🚪 LOGOUT
app.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    res.json({ success: true, message: "Logged out successfully" });
  });
});

// 📢 GET POSTS
app.get("/post", (req, res) => {
  const query = `
    SELECT Post_id, Title, Announcement, Start_date, End_date, TO_BASE64(image) AS image
    FROM post
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// 👤 GET USER PROFILE
app.get("/user/:userId", (req, res) => {
  const userId = req.params.userId;
  const query = `
    SELECT *, TO_BASE64(profilepic) AS profilepic
    FROM studentmanagement
    WHERE userId = ?
  `;
  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "User not found" });
    res.json(results[0]);
  });
});

// 📜 GET CERTIFICATES
app.get("/certificates/:userId", (req, res) => {
  const query = `
    SELECT certi_id, title, date_granted, TO_BASE64(certi) AS certi
    FROM certificate
    WHERE userId = ?
  `;
  db.query(query, [req.params.userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// 🏅 GET BADGES
app.get("/badges/:userId", (req, res) => {
  const query = `
    SELECT badge_id, badgetitle, badgetype, TO_BASE64(badge) AS badge
    FROM badges
    WHERE userId = ?
  `;
  db.query(query, [req.params.userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
});

// 🏆 GET HONORS
app.get("/achievements/:userId", (req, res) => {
  const query = `
    SELECT title, description
    FROM honors
    WHERE userId = ?
  `;
  db.query(query, [req.params.userId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error (honors)" });
    res.json(results);
  });
});

// ✏️ UPDATE PROFILE (info only)
app.put("/update-profile/:userId", (req, res) => {
  const { userId } = req.params;
  const { firstname, middlename, lastname, contact, email } = req.body;

  const query = `
    UPDATE studentmanagement
    SET firstname = ?, middlename = ?, lastname = ?, contact = ?, email = ?
    WHERE userId = ?
  `;
  db.query(query, [firstname, middlename, lastname, contact, email, userId], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found or no changes made" });
    res.json({ success: true, message: "Profile updated successfully" });
  });
});

// 📸 UPDATE PROFILE PICTURE ONLY
app.put("/update-profile-pic/:userId", upload.single("profilepic"), (req, res) => {
  const { userId } = req.params;
  const profilepic = req.file?.buffer;

  if (!profilepic) {
    return res.status(400).json({ message: "No image uploaded" });
  }

  const query = `
    UPDATE studentmanagement
    SET profilepic = ?
    WHERE userId = ?
  `;
  db.query(query, [profilepic, userId], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, message: "Profile picture updated successfully" });
  });
});

// 🚀 START SERVER
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
