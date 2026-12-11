// const express=require("express");
// const cors=require("cors");
// const mongoose=require("mongoose");
// require("dotenv").config();
// const app=express();
// app.use(cors({origin:process.env.CLIENT_URL?process.env.CLIENT_URL.split(","):true}));
// app.use(express.json({limit:"2mb"}));
// app.use("/api/auth",require("./routes/authRoutes"));
// app.use("/api/dresses",require("./routes/dressRoutes"));
// app.use("/api/bookings",require("./routes/bookingRoutes"));
// app.use("/api/users",require("./routes/userRoutes"));
// app.use("/api/reviews",require("./routes/reviewRoutes"));
// app.use("/api/payments",require("./routes/paymentRoutes"));
// app.get("/",(req,res)=>res.send("Rent My Dress API is running"));
// app.get("/api/test",(req,res)=>res.json({success:true,message:"Rent My Dress API is working!"}));
// app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:"Something went wrong"});});
// const PORT=process.env.PORT||5000;
// mongoose.connect(process.env.MONGO_URI).then(()=>{
//  console.log("MongoDB Connected Successfully!");
//  app.listen(PORT,()=>console.log(`Server running on port ${PORT}`));
// }).catch(e=>{console.error("MongoDB Connection Error:",e.message);process.exit(1);});



const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// CORS configuration
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map(url => url.trim())
  : [];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests without an origin (Postman, server-to-server)
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));

app.use(express.json({ limit: "2mb" }));

// API routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/dresses", require("./routes/dressRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));

// Test routes
app.get("/", (req, res) => {
  res.send("Rent My Dress API is running");
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Rent My Dress API is working!"
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: "Something went wrong"
  });
});

// Database connection and server startup
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  });
