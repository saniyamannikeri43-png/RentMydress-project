const router=require("express").Router();
const User=require("../models/User");
const {protect}=require("../middleware/auth");
router.use(protect);
router.get("/me",async(req,res)=>res.json(req.user));
router.put("/me",async(req,res)=>{
 try{const user=await User.findByIdAndUpdate(req.user._id,{name:req.body.name,phone:req.body.phone},{new:true,runValidators:true}).select("-password");res.json(user);}
 catch(e){res.status(400).json({message:e.message});}
});
router.get("/wishlist",async(req,res)=>{
 const user=await User.findById(req.user._id).populate("wishlist");
 res.json(user.wishlist||[]);
});
router.post("/wishlist/:dressId",async(req,res)=>{
 const user=await User.findById(req.user._id);
 const id=req.params.dressId;
 const exists=user.wishlist.some(x=>x.toString()===id);
 user.wishlist=exists?user.wishlist.filter(x=>x.toString()!==id):[...user.wishlist,id];
 await user.save(); await user.populate("wishlist"); res.json(user.wishlist);
});
module.exports=router;
