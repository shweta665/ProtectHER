require('dotenv').config(); 
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const sosRoutes = require("./routes/sos");

const app = express();

// Database URI from .env
const dbURI = process.env.MONGO_URI;

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static("public"));
app.use("/api/sos", sosRoutes);

// Connect MongoDB with Options (Error handling improve)
mongoose.connect(dbURI)
    .then(() => console.log("MongoDB Connected Successfully ✅"))
    .catch(err => {
        console.error("Mongo Connection Error ❌:", err.message);
        console.log("Tip: Check if your IP is whitelisted in MongoDB Atlas.");
    });

// Routes
const authRoutes = require("./routes/auth");
const contactRoutes = require("./routes/contact");

app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Women Safety App Backend Running 🚀");
});

// Port configuration
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});