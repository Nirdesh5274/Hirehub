const mongoose = require('mongoose');
const applicationSchema = new mongoose.Schema({
  candidate:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},job:{type:mongoose.Schema.Types.ObjectId,ref:'Job',required:true},resumeUrl:{type:String,required:true},resumeName:String,stage:{type:String,enum:['Applied','Screening','Interview','Offer','Hired','Rejected'],default:'Applied'},interview:{date:String,time:String,meetingLink:String},offer:{status:{type:String,enum:['Pending','Accepted','Declined']},amount:{type:Number,min:0},currency:{type:String,enum:['INR','USD','EUR','GBP']},expiresAt:Date,message:{type:String,maxlength:1000},offeredAt:Date,respondedAt:Date},reviewNote:{type:String,default:'',select:false,maxlength:2000},rating:{type:Number,min:1,max:5,select:false}
},{timestamps:true});
applicationSchema.index({candidate:1,job:1},{unique:true});
module.exports=mongoose.model('Application',applicationSchema);
