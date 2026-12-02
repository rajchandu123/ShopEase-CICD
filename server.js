
const express = require("express");
const path = require("path");

const app = express();

// Port on which our website will run
const PORT = process.env.PORT || 3000;

// Serve frontend files from public folder
app.use(express.static(path.join(__dirname, "public")));

// Health check route for monitoring
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        message: "ShopEase server is running!"
    });
});

// Start the server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`ShopEase server running at http://localhost:${PORT}`);
});
