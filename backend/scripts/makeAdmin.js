require("dotenv").config();
const mongoose=require("mongoose");
const User=require("../models/User");
(async()=>{try{
 if(!process.env.ADMIN_EMAIL)throw new Error("Set ADMIN_EMAIL to the registered account email.");
 await mongoose.connect(process.env.MONGO_URI);
 const user=await User.findOneAndUpdate({email:process.env.ADMIN_EMAIL.toLowerCase()},{role:"admin"},{new:true});
 if(!user)throw new Error("No account found for ADMIN_EMAIL. Register first, then run this script.");
 console.log(`${user.email} now has admin access.`);
}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}})();
