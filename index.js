require('dotenv').config();
const express = require('express'); 
const cors = require('cors'); 
const mongoose = require('mongoose'); 
const bcrypt = require('bcryptjs'); // 1. IMPORT OUR SECURITY TOOL

const app = express();
app.use(cors()); 
app.use(express.json());
// This tells Node.js to host your HTML website!
app.use(express.static('public'));

// 2. CONNECT TO MONGODB (Paste your URL with the password here!)
// It will now magically read the URL from your secret .env file!
const mongoURI = process.env.MONGO_URI;

mongoose.connect(mongoURI)
    .then(() => console.log("🟢 Connected to MongoDB Successfully!"))
    .catch((err) => console.log("🔴 MongoDB Connection Error: ", err));

// 3. NEW BLUEPRINT (Schema): Now includes Email and Password!
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, required: true, unique: true }, // Emails must be unique!
    password: { type: String, required: true }, // Hidden hashed password
    role: { type: String, default: 'user' }
});

const User = mongoose.model('User', userSchema);

// ==========================================
// 🛡️ AUTHENTICATION ROUTES (SIGN UP & SIGN IN)
// ==========================================

// --- SIGN UP ---
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Check if the email already exists in our database
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use!" });
        }

        // 2. Scramble (Hash) the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 3. Save the new user with the scrambled password
        const newUser = new User({
            name: name,
            email: email,
            password: hashedPassword // Save the gibberish, not the real password!
        });

        await newUser.save();
        res.json({ message: "Sign up successful! You can now log in." });

    } catch (error) {
        res.status(500).json({ error: "Something went wrong during sign up." });
    }
});

// --- SIGN IN ---
app.post('/api/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find the user by their email
        const user = await User.findOne({ email: email });
        if (!user) {
            return res.status(400).json({ error: "User not found!" });
        }

        // 2. Check if the password matches the scrambled password in the database
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ error: "Incorrect password!" });
        }

        // 3. If everything is correct, send a success message!
        res.json({ 
            message: "Login successful! Welcome back!", 
            user: { name: user.name, email: user.email, role: user.role } 
        });

    } catch (error) {
        res.status(500).json({ error: "Something went wrong during sign in." });
    }
});

// Cloud providers use 'process.env.PORT'. If it doesn't exist, use 3000.
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});