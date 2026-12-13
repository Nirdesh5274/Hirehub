require('dotenv').config();
const express=require('express');const cors=require('cors');const connectDB=require('./config/db');
const app=express();
app.use(cors({origin:true,credentials:true}));app.use(express.json({limit:'10mb'}));app.use(express.urlencoded({extended:true,limit:'10mb'}));
app.get('/api/health',(req,res)=>res.json({ok:true,service:'HireHub API'}));
app.use('/api/auth',require('./routes/auth'));app.use('/api/jobs',require('./routes/jobs'));app.use('/api/applications',require('./routes/applications'));app.use('/api/saved-jobs',require('./routes/savedJobs'));app.use('/api/notifications',require('./routes/notifications'));app.use('/api/admin',require('./routes/admin')); 
app.use((error,req,res,next)=>{console.error(error);res.status(error.statusCode||500).json({message:error.message||'Server error'});});
let dbPromise;function ensureDB(){dbPromise=dbPromise||connectDB();return dbPromise;}ensureDB().catch(error=>console.error('Database connection failed:',error.message));
if(require.main===module){ensureDB().then(()=>app.listen(process.env.PORT||5000,()=>console.log(`HireHub API running on ${process.env.PORT||5000}`))).catch(()=>process.exit(1));}
module.exports=app;
