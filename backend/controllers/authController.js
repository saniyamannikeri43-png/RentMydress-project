const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const registerUser = async (req,res)=>{
 try{
  const {name,email,phone,password}=req.body;
  if(!name||!email||!phone||!password)return res.status(400).json({message:"Please fill all fields"});
  if(password.length<8)return res.status(400).json({message:"Password must contain at least 8 characters"});
  const normalized=email.toLowerCase().trim();
  if(await User.findOne({email:normalized}))return res.status(409).json({message:"Email already registered"});
  const user=await User.create({name,email:normalized,phone,password:await bcrypt.hash(password,10)});
  res.status(201).json({message:"Registration successful",user:{id:user._id,name:user.name,email:user.email}});
 }catch(e){res.status(500).json({message:e.message});}
};
const loginUser=async(req,res)=>{
 try{
  const {email,password}=req.body;
  const user=await User.findOne({email:(email||"").toLowerCase().trim()});
  if(!user||!await bcrypt.compare(password||"",user.password))return res.status(401).json({message:"Invalid email or password"});
  if(!process.env.JWT_SECRET)return res.status(500).json({message:"JWT_SECRET is not configured"});
  const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"7d"});
  res.json({message:"Login successful",token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){res.status(500).json({message:e.message});}
};

const forgotPassword=async(req,res)=>{
 try{
  const email=(req.body.email||"").toLowerCase().trim();
  if(!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS)return res.status(503).json({message:"Password reset email is not configured. Add SMTP settings to backend/.env."});
  const user=await User.findOne({email});
  // Do not reveal whether an email address is registered.
  if(!user)return res.json({message:"If that email is registered, reset instructions will be sent."});
  const token=crypto.randomBytes(32).toString("hex");
  user.passwordResetTokenHash=crypto.createHash("sha256").update(token).digest("hex");
  user.passwordResetExpires=Date.now()+30*60*1000;
  await user.save();
  const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==="true",auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
  const link=`${process.env.CLIENT_URL||"http://localhost:5173"}/reset-password?token=${token}`;
  await transporter.sendMail({from:process.env.SMTP_FROM||process.env.SMTP_USER,to:user.email,subject:"Reset your Rent My Dress password",text:`Use this link within 30 minutes to reset your password: ${link}`});
  res.json({message:"If that email is registered, reset instructions will be sent."});
 }catch(e){res.status(500).json({message:"Unable to send reset email right now."});}
};
const resetPassword=async(req,res)=>{
 try{
  const {token,password}=req.body;
  if(!token||!password||password.length<8)return res.status(400).json({message:"A valid reset token and password of at least 8 characters are required."});
  const hash=crypto.createHash("sha256").update(token).digest("hex");
  const user=await User.findOne({passwordResetTokenHash:hash,passwordResetExpires:{$gt:Date.now()}});
  if(!user)return res.status(400).json({message:"This reset link is invalid or has expired."});
  user.password=await bcrypt.hash(password,10);user.passwordResetTokenHash=undefined;user.passwordResetExpires=undefined;await user.save();
  res.json({message:"Password updated. You can now log in."});
 }catch(e){res.status(500).json({message:e.message});}
};
module.exports={registerUser,loginUser,forgotPassword,resetPassword};

