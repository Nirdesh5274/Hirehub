const express=require('express');const Notification=require('../models/Notification');const {protect}=require('../middleware/auth');
const router=express.Router();router.use(protect);
router.get('/',async(req,res,next)=>{try{const notifications=await Notification.find({userId:req.user._id}).sort({createdAt:-1}).limit(30);const unreadCount=await Notification.countDocuments({userId:req.user._id,isRead:false});res.json({notifications,unreadCount});}catch(error){next(error)}});
router.patch('/read',async(req,res,next)=>{try{await Notification.updateMany({userId:req.user._id,isRead:false},{isRead:true});res.json({message:'Notifications marked as read'});}catch(error){next(error)}});
module.exports=router;
