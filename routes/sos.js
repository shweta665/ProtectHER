const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const Contact = require("../models/contact");

// Nodemailer Transporter Setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

router.post("/send", async (req, res) => {
    try {
        const { userId, location } = req.body; 

        //fetch contact from database
        const contacts = await Contact.find({ userId: userId || "navinid123" });

        if (contacts.length === 0) {
            return res.status(400).json({ message: "No emergency contacts found!" });
        }

        const emailList = contacts.map(c => c.email).join(",");
        console.log("Alert pathvat ahe ya lokanna:", emailList);

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: emailList, // emaillist so that email goes to all saved contact people
            subject: '🚨 EMERGENCY ALERT: SafeSphere User in Danger!',
            html: `<h3>🚨 EMERGENCY ALERT!</h3>
                   <p>A SafeSphere user needs urgent help.</p>
                   <p><b>Current Location:</b> <a href="${location}">Click here to view on Google Maps</a></p>
                   <p>Please check the location and take action immediately!</p>`
        };

        // 3. Email send
        await transporter.sendMail(mailOptions);

        res.json({ message: `Emergency Email Sent to ${contacts.length} contacts! 📧` });

    } catch (err) {
        console.error("Email Error:", err);
        res.status(500).json({ error: "Failed to send Email alert." });
    }
});

router.get("/locations", async (req, res) => {
    try {
        
        const alerts = await Alert.find(); 
        res.json(alerts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;