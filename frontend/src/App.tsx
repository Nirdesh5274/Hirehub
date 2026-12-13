import { useEffect, useState } from 'react'
import axios from 'axios'
import { BriefcaseBusiness } from 'lucide-react'
import type { Application, AuthUser, Job, OfferDraft, ProfileDraft } from './types'
import { Navbar, CandidateJobs, CandidateDashboard, RecruiterWorkspace, Kanban, AdminPage, AdvancedJobModal, ApplyModal, ScheduleModal } from './roleViews'
import ProfilePage from './ProfilePage'
import OfferModal from './OfferModal'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const api = axios.create({ baseURL: `${API}/api` })

function App() {
  const [auth, setAuth] = useState<{token:string;user:AuthUser}|null>(()=>{try{return JSON.parse(localStorage.getItem('hirehub-auth')||'null')}catch{return null}})
  const [page,setPage] = useState('jobs')
  const [jobs,setJobs] = useState<Job[]>([])
  const [savedJobs,setSavedJobs] = useState<Job[]>([])
  const [applications,setApplications] = useState<Application[]>([])
  const [notifications,setNotifications] = useState<{_id:string;message:string;isRead:boolean;createdAt:string}[]>([])
  const [unread,setUnread] = useState(0)
  const [showNotifications,setShowNotifications] = useState(false)
  const [showJob,setShowJob] = useState(false)
  const [showSchedule,setShowSchedule] = useState<Application|null>(null)
  const [offerApplication,setOfferApplication] = useState<Application|null>(null)
  const [applyJob,setApplyJob] = useState<Job|null>(null)
  const [resume,setResume] = useState<File|null>(null)
  const [toast,setToast] = useState('')
  const [filters,setFilters] = useState({keyword:'',location:'',jobType:'All',minSalary:''})
  const [adminUsers,setAdminUsers] = useState<AuthUser[]>([])
  const [metrics,setMetrics] = useState({users:0,jobs:0,applications:0,openJobs:0,interviews:0,roles:{admins:0,recruiters:0,candidates:0}})
  const [recruiterMetrics,setRecruiterMetrics] = useState({jobs:0,open:0,closed:0,applications:0,interviews:0})
  const [sort,setSort] = useState('newest')
  const [editJob,setEditJob] = useState<Job|null>(null)

  useEffect(()=>{api.defaults.headers.common.Authorization=auth?.token?`Bearer ${auth.token}`:''},[auth])
  useEffect(()=>{if(!auth?.token)return;api.get('/auth/me').then(({data})=>{setAuth(current=>{if(!current||current.token!==auth.token)return current;const next={...current,user:data};localStorage.setItem('hirehub-auth',JSON.stringify(next));return next})}).catch(()=>{})},[auth?.token])
  useEffect(()=>{if(auth){loadJobs();loadNotifications();const timer=window.setInterval(loadNotifications,5000);return()=>window.clearInterval(timer)}},[auth])
  useEffect(()=>{if(auth?.user.role==='candidate'){loadMine();loadSavedJobs()}},[page,auth])
  useEffect(()=>{if(auth?.user.role==='recruiter')loadRecruiterApps()},[page,auth])
  useEffect(()=>{if(auth?.user.role==='admin'&&page==='admin')loadAdmin()},[page,auth])

  async function loadJobs(){try{if(auth?.user.role==='recruiter'){const [mine,summary]=await Promise.all([api.get('/jobs/mine'),api.get('/jobs/analytics/summary')]);setJobs(mine.data);setRecruiterMetrics(summary.data);return}const params=new URLSearchParams();if(filters.keyword)params.set('keyword',filters.keyword);if(filters.location)params.set('location',filters.location);if(filters.jobType!=='All')params.set('jobType',filters.jobType);if(filters.minSalary)params.set('minSalary',filters.minSalary);params.set('sort',sort);const {data}=await api.get(`/jobs?${params}`);setJobs(data)}catch(e){notifyError(e)}}
  useEffect(()=>{if(auth){const timer=setTimeout(loadJobs,250);return()=>clearTimeout(timer)}},[filters,sort,auth])
  async function loadNotifications(){try{const {data}=await api.get('/notifications');setNotifications(data.notifications);setUnread(data.unreadCount)}catch{/* session may not be ready */}}
  async function loadMine(){try{const {data}=await api.get('/applications/mine');setApplications(data)}catch(e){notifyError(e)}}
  async function loadSavedJobs(){try{const {data}=await api.get('/saved-jobs');setSavedJobs(data)}catch(e){notifyError(e)}}
  async function toggleSavedJob(job:Job){try{const isSaved=savedJobs.some(saved=>saved._id===job._id);if(isSaved)await api.delete(`/saved-jobs/${job._id}`);else await api.post(`/saved-jobs/${job._id}`);await loadSavedJobs();setToast(isSaved?'Job removed from saved list':'Job saved')}catch(e){notifyError(e)}}
  async function saveProfile(profile:ProfileDraft){try{const {data}=await api.patch('/auth/me',profile);if(!auth)return;const next={...auth,user:data};setAuth(next);localStorage.setItem('hirehub-auth',JSON.stringify(next));setToast('Profile updated')}catch(e){notifyError(e)}}
  async function loadRecruiterApps(){try{const {data}=await api.get('/applications/recruiter/all');setApplications(data)}catch(e){notifyError(e)}}
  async function loadAdmin(){try{const [m,u,j]=await Promise.all([api.get('/admin/metrics'),api.get('/admin/users'),api.get('/admin/jobs')]);setMetrics(m.data);setAdminUsers(u.data);setJobs(j.data)}catch(e){notifyError(e)}}
  function notifyError(e:any){setToast(e?.response?.data?.message||e?.message||'Something went wrong');setTimeout(()=>setTimeout(()=>setToast(''),0),3000)}
  function login(next:{token:string;user:AuthUser}){localStorage.setItem('hirehub-auth',JSON.stringify(next));setAuth(next);setPage(next.user.role==='candidate'?'jobs':next.user.role==='recruiter'?'pipeline':'admin')}
  function logout(){localStorage.removeItem('hirehub-auth');setAuth(null);setPage('jobs')}

  if(!auth)return <AuthScreen onLogin={login}/>

  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <Navbar user={auth.user} page={page} setPage={setPage} logout={logout} unread={unread} showNotifications={showNotifications} setShowNotifications={setShowNotifications} notifications={notifications} onRead={async()=>{await api.patch('/notifications/read');setUnread(0);setNotifications(n=>n.map(x=>({...x,isRead:true})))}} />
    {toast&&<div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-xl">{toast}</div>}
    {auth.user.role==='candidate'&&(page==='jobs'||page==='saved')&&<CandidateJobs jobs={page==='saved'?savedJobs:jobs} filters={filters} setFilters={setFilters} applications={applications} onApply={setApplyJob} sort={sort} setSort={setSort} savedJobIds={savedJobs.map(job=>job._id)} onToggleSave={toggleSavedJob} savedOnly={page==='saved'}/>}
    {auth.user.role==='candidate'&&page==='applications'&&<CandidateDashboard applications={applications} onWithdraw={withdrawApplication} onOfferDecision={respondToOffer}/>}
    {page==='profile'&&<ProfilePage user={auth.user} onSave={saveProfile}/>}
    {auth.user.role==='recruiter'&&page==='jobs'&&<RecruiterWorkspace jobs={jobs} metrics={recruiterMetrics} onCreate={()=>setShowJob(true)} onEdit={setEditJob} onStatus={toggleJobStatus} onDelete={deleteRecruiterJob}/> }
    {auth.user.role==='recruiter'&&page==='pipeline'&&<Kanban applications={applications} onMove={async(app,stage)=>{if(stage==='Offer'){setOfferApplication(app);return}if(stage==='Hired'){setToast('Candidates move to Hired after accepting an offer');return}await moveStage(app,stage);if(stage==='Interview')setShowSchedule(app)}} onReview={saveApplicationReview} onCreateOffer={setOfferApplication}/>}
    {auth.user.role==='admin'&&<AdminPage metrics={metrics} users={adminUsers} jobs={jobs} onDeleteUser={deleteUser} onDeleteJob={deleteJob}/> }
    {showJob&&<AdvancedJobModal onClose={()=>setShowJob(false)} onSaved={payload=>saveJob(payload)} />}
    {editJob&&<AdvancedJobModal job={editJob} onClose={()=>setEditJob(null)} onSaved={payload=>saveJob(payload,editJob._id)} />}
    {applyJob&&<ApplyModal job={applyJob} resume={resume} setResume={setResume} onClose={()=>{setApplyJob(null);setResume(null)}} onSubmit={apply}/>} 
    {showSchedule&&<ScheduleModal app={showSchedule} onClose={()=>setShowSchedule(null)} onSave={schedule}/>} 
    {offerApplication&&<OfferModal key={offerApplication._id} app={offerApplication} onClose={()=>setOfferApplication(null)} onSave={sendOffer}/>}
  </div>

  async function apply(){if(!applyJob||!resume)return setToast('Choose a PDF resume');const form=new FormData();form.append('resume',resume);try{await api.post(`/applications/${applyJob._id}`,form,{headers:{'Content-Type':'multipart/form-data'}});setApplyJob(null);setResume(null);setToast('Application submitted');await loadMine()}catch(e){notifyError(e)}}
  async function moveStage(app:Application,stage:string){const previous=app.stage;app.stage=stage;setApplications(list=>list.map(x=>x._id===app._id?{...x,stage}:x));try{await api.patch(`/applications/${app._id}/stage`,{stage})}catch(e){app.stage=previous;await loadRecruiterApps();notifyError(e)}}
  async function saveApplicationReview(app:Application,note:string,rating:number|null){try{const {data}=await api.patch(`/applications/${app._id}/review`,{reviewNote:note,rating});setApplications(list=>list.map(item=>item._id===app._id?{...item,...data}:item));setToast('Review saved')}catch(e){notifyError(e)}}
  async function sendOffer(offer:OfferDraft){if(!offerApplication)return;try{await api.patch(`/applications/${offerApplication._id}/offer`,offer);setOfferApplication(null);await loadRecruiterApps();setToast(`Offer sent to ${offerApplication.candidate.name}`)}catch(e){notifyError(e)}}
  async function respondToOffer(application:Application,decision:'Accepted'|'Declined'){if(decision==='Declined'&&!window.confirm('Decline this offer? This will move the application to Rejected.'))return;try{await api.patch(`/applications/${application._id}/offer/decision`,{decision});await loadMine();setToast(decision==='Accepted'?'Offer accepted. You are marked as Hired!':'Offer declined')}catch(e){notifyError(e)}}
  async function schedule(data:{date:string;time:string;meetingLink:string}){if(!showSchedule)return;try{await api.patch(`/applications/${showSchedule._id}/interview`,data);setShowSchedule(null);await loadRecruiterApps();setToast('Interview scheduled')}catch(e){notifyError(e)}}
  async function deleteUser(id:string){try{await api.delete(`/admin/users/${id}`);await loadAdmin()}catch(e){notifyError(e)}}
  async function deleteJob(id:string){try{await api.delete(`/jobs/${id}`);await loadAdmin()}catch(e){notifyError(e)}}
  async function saveJob(payload:any,id?:string){try{if(id){await api.put(`/jobs/${id}`,payload);setEditJob(null);setToast('Job updated')}else{await api.post('/jobs',payload);setShowJob(false);setToast('Job published')}await loadJobs()}catch(e){notifyError(e)}
  }
  async function toggleJobStatus(job:Job){try{await api.patch(`/jobs/${job._id}/status`,{status:job.status==='Open'?'Closed':'Open'});await loadJobs();setToast(job.status==='Open'?'Job closed':'Job reopened')}catch(e){notifyError(e)}
  }
  async function deleteRecruiterJob(job:Job){if(!window.confirm(`Delete ${job.title}? This also removes associated applications.`))return;try{await api.delete(`/jobs/${job._id}`);await loadJobs();setToast('Job deleted')}catch(e){notifyError(e)}
  }
  async function withdrawApplication(application:Application){if(!window.confirm('Withdraw this application?'))return;try{await api.delete(`/applications/${application._id}`);await loadMine();setToast('Application withdrawn')}catch(e){notifyError(e)}
  }
}

function AuthScreen({onLogin}:{onLogin:(v:{token:string;user:AuthUser})=>void}){
  const [mode,setMode] = useState<'login'|'register'>('login');const [form,setForm] = useState({name:'',email:'',password:'',role:'candidate'});const [error,setError] = useState('');
  async function submit(e:React.FormEvent){e.preventDefault();try{const {data}=await api.post(`/auth/${mode}`,form);onLogin(data)}catch(e:any){setError(e?.response?.data?.message||'Unable to continue')}}
  async function demo(role:string){try{const {data}=await api.post('/auth/login',{email:`${role}@hirehub.com`,password:'demo123'});onLogin(data)}catch(e:any){setError(e?.response?.data?.message||'Seed accounts unavailable. Run the seed script.')}}
  return <main className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
    <section className="hidden lg:flex flex-col justify-between bg-[#10233f] p-12 text-white"><div className="flex items-center gap-3 text-xl font-bold"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400 text-[#10233f]"><BriefcaseBusiness size={21}/></div>HireHub</div><div className="max-w-xl"><p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">Recruitment, simplified</p><h1 className="text-6xl font-bold leading-[1.05]">Find the right people.<br/><span className="text-cyan-300">Build great teams.</span></h1><p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">One focused workspace for candidates, recruiters, and hiring leaders.</p></div><p className="text-sm text-slate-400">Trusted recruiting infrastructure for modern teams.</p></section>
    <section className="flex items-center justify-center bg-white px-6 py-12"><div className="w-full max-w-md"><div className="mb-10 lg:hidden flex items-center gap-3 text-xl font-bold"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#10233f] text-cyan-300"><BriefcaseBusiness size={21}/></div>HireHub</div><p className="text-sm font-bold text-cyan-700">WELCOME TO HIREHUB</p><h2 className="mt-2 text-3xl font-bold">{mode==='login'?'Sign in to your account':'Create your account'}</h2><p className="mt-2 text-slate-500">{mode==='login'?'Access your hiring workspace':'Start your recruiting journey'}</p>
      <div className="mt-8 grid grid-cols-2 rounded-xl bg-slate-100 p-1"><button onClick={()=>setMode('login')} className={`rounded-lg py-2.5 text-sm font-bold ${mode==='login'?'bg-white shadow text-slate-900':'text-slate-500'}`}>Sign in</button><button onClick={()=>setMode('register')} className={`rounded-lg py-2.5 text-sm font-bold ${mode==='register'?'bg-white shadow text-slate-900':'text-slate-500'}`}>Register</button></div>
      <form onSubmit={submit} className="mt-6 space-y-4">{mode==='register'&&<input required placeholder="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="input"/>}<input required type="email" placeholder="Email address" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="input"/><input required type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="input"/>{mode==='register'&&<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="input"><option value="candidate">Candidate</option><option value="recruiter">Recruiter</option></select>}{error&&<p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">{error}</p>}<button className="w-full rounded-xl bg-[#10233f] py-3.5 font-bold text-white hover:bg-[#183252]">{mode==='login'?'Sign in':'Create account'}</button></form>
      {mode==='login'&&<><div className="my-6 flex items-center gap-3 text-xs font-bold text-slate-400"><div className="h-px flex-1 bg-slate-200"/>QUICK DEMO LOGIN<div className="h-px flex-1 bg-slate-200"/></div><div className="grid grid-cols-3 gap-2"><button onClick={()=>demo('admin')} className="demo-btn">Admin</button><button onClick={()=>demo('recruiter')} className="demo-btn">Recruiter</button><button onClick={()=>demo('candidate')} className="demo-btn">Candidate</button></div></>}</div></section>
  </main>
}

export default App
