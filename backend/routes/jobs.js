const express=require('express');
const Job=require('../models/Job');
const Application=require('../models/Application');
const {protect,authorizeRoles}=require('../middleware/auth');
const router=express.Router();

router.get('/',async(req,res,next)=>{try{const {keyword,location,jobType,minSalary,sort='newest'}=req.query;const query={status:'Open'};if(keyword){const q=new RegExp(String(keyword),'i');query.$or=[{title:q},{company:q},{skills:q},{description:q}]}if(location)query.location=new RegExp(String(location),'i');if(jobType&&jobType!=='All')query.jobType=jobType;if(minSalary&&!Number.isNaN(Number(minSalary)))query.salary={$gte:Number(minSalary)};let cursor=Job.find(query).populate('recruiter','name email');cursor=sort==='salary-desc'?cursor.sort({salary:-1}):sort==='salary-asc'?cursor.sort({salary:1}):cursor.sort({createdAt:-1});res.json(await cursor);}catch(error){next(error)}});

router.get('/mine',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const filter=req.user.role==='admin'?{}:{recruiter:req.user._id};res.json(await Job.find(filter).populate('recruiter','name email').sort({createdAt:-1}));}catch(error){next(error)}});

router.get('/analytics/summary',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const filter=req.user.role==='admin'?{}:{recruiter:req.user._id};const jobs=await Job.find(filter).select('_id status');const ids=jobs.map(j=>j._id);const [applications,interviews]=await Promise.all([Application.countDocuments({job:{$in:ids}}),Application.countDocuments({job:{$in:ids},stage:'Interview'})]);res.json({jobs:jobs.length,open:jobs.filter(j=>j.status==='Open').length,closed:jobs.filter(j=>j.status==='Closed').length,applications,interviews});}catch(error){next(error)}});

router.get('/:id',async(req,res,next)=>{try{const job=await Job.findById(req.params.id).populate('recruiter','name email');if(!job)return res.status(404).json({message:'Job not found'});res.json(job);}catch(error){next(error)}});

router.post('/',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const payload={...req.body,recruiter:req.user._id};if(typeof payload.skills==='string')payload.skills=payload.skills.split(',').map(s=>s.trim()).filter(Boolean);if(!payload.title||!payload.company||!payload.location||!payload.description)return res.status(400).json({message:'Title, company, location and description are required'});res.status(201).json(await Job.create(payload));}catch(error){next(error)}});

router.put('/:id',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const job=await Job.findById(req.params.id);if(!job)return res.status(404).json({message:'Job not found'});if(req.user.role==='recruiter'&&!job.recruiter.equals(req.user._id))return res.status(403).json({message:'Not allowed'});for(const key of ['title','company','location','jobType','salary','skills','description','status'])if(req.body[key]!==undefined)job[key]=req.body[key];if(typeof req.body.skills==='string')job.skills=req.body.skills.split(',').map(s=>s.trim()).filter(Boolean);await job.save();res.json(job);}catch(error){next(error)}});

router.patch('/:id/status',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{if(!['Open','Closed'].includes(req.body.status))return res.status(400).json({message:'Invalid job status'});const job=await Job.findById(req.params.id);if(!job)return res.status(404).json({message:'Job not found'});if(req.user.role==='recruiter'&&!job.recruiter.equals(req.user._id))return res.status(403).json({message:'Not allowed'});job.status=req.body.status;await job.save();res.json(job);}catch(error){next(error)}});

router.patch('/:id/close',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const job=await Job.findById(req.params.id);if(!job)return res.status(404).json({message:'Job not found'});if(req.user.role==='recruiter'&&!job.recruiter.equals(req.user._id))return res.status(403).json({message:'Not allowed'});job.status='Closed';await job.save();res.json(job);}catch(error){next(error)}});

router.delete('/:id',protect,authorizeRoles('admin','recruiter'),async(req,res,next)=>{try{const job=await Job.findById(req.params.id);if(!job)return res.status(404).json({message:'Job not found'});if(req.user.role==='recruiter'&&!job.recruiter.equals(req.user._id))return res.status(403).json({message:'Not allowed'});await Application.deleteMany({job:job._id});await job.deleteOne();res.json({message:'Job deleted'});}catch(error){next(error)}});

module.exports=router;
