const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true,select:false},role:{type:String,enum:['admin','recruiter','candidate'],default:'candidate'},avatar:String,headline:{type:String,trim:true,maxlength:120},phone:{type:String,trim:true,maxlength:40},location:{type:String,trim:true,maxlength:120},skills:{type:[String],default:[]}
},{timestamps:true});
module.exports=mongoose.model('User',userSchema);
