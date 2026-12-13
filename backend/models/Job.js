const mongoose = require('mongoose');
const jobSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true},company:{type:String,required:true,trim:true},location:{type:String,required:true,trim:true},jobType:{type:String,enum:['Full-Time','Remote','Internship','Part-Time'],required:true},salary:{type:Number,default:0},skills:[{type:String,trim:true}],description:{type:String,required:true},status:{type:String,enum:['Open','Closed'],default:'Open'},recruiter:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}
},{timestamps:true});
module.exports=mongoose.model('Job',jobSchema);
