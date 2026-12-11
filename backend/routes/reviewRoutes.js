const router=require("express").Router();
const Review=require("../models/Review");
const {protect}=require("../middleware/auth");
router.get("/:dressId",async(req,res)=>{
 const reviews=await Review.find({dress:req.params.dressId}).populate("user","name").sort({createdAt:-1});
 const avg=reviews.length?reviews.reduce((s,r)=>s+r.rating,0)/reviews.length:0;
 res.json({reviews,average:Number(avg.toFixed(1)),count:reviews.length});
});
router.post("/:dressId",protect,async(req,res)=>{
 try{const review=await Review.findOneAndUpdate({dress:req.params.dressId,user:req.user._id},{rating:req.body.rating,comment:req.body.comment},{new:true,upsert:true,runValidators:true,setDefaultsOnInsert:true});res.status(201).json(await review.populate("user","name"));}
 catch(e){res.status(400).json({message:e.message});}
});
module.exports=router;
