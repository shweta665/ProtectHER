// models/contact.js

const mongoose = require("mongoose");

const ContactSchema = new mongoose.Schema({
    
    userId: { type: String, required: true }, 
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
});

module.exports = mongoose.model("Contact", ContactSchema);