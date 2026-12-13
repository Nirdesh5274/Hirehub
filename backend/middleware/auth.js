const jwt=require('jsonwebtoken');
const User=require('../models/User');
exports.protect=async(req,res,next)=>{try{const header=req.headers.authorization||'';const token=header.startsWith('Bearer ')&&header.slice(7);if(!token)return res.status(401).json({message:'Authentication required'});const decoded=jwt.verify(token,process.env.JWT_SECRET||'hirehub-development-secret');const user=await User.findById(decoded.id);if(!user)return res.status(401).json({message:'User no longer exists'});req.user=user;next();}catch(error){res.status(401).json({message:'Invalid or expired token'});}};
exports.authorizeRoles=(...roles)=>(req,res,next)=>{if(!roles.includes(req.user.role))return res.status(403).json({message:'You do not have permission for this action'});next();};
