const express = require("express");
const router = express.Router();
const Contact = require("../models/contact");

// Contact to Save 
router.post("/add", async (req, res) => {
    try {
        const { userId, name, email, phone } = req.body; // userId extract

        
        const newContact = new Contact({ 
            userId: userId || "651f1f1f1f1f1f1f1f1f1f1f", //  dummy id 
            name, 
            email,
            phone 
        });

        await newContact.save();
        res.status(201).json({ message: "Contact Saved!", contact: newContact });
    } catch (err) {
        console.error("Backend Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});


router.get("/all/:userId", async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const contacts = await Contact.find({ userId: userId });
        res.json(contacts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete("/delete/:id", async (req, res) => {
    try {
        const deletedContact = await Contact.findByIdAndDelete(req.params.id);
        if (!deletedContact) {
            return res.status(404).json({ message: "Contact not found" });
        }
        res.json({ message: "Contact Deleted Successfully! 🗑️" });
    } catch (err) {
        console.error("Delete Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;