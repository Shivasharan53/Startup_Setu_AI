import { useEffect, useState } from 'react'
import { LayoutDashboard, Building2, BriefcaseBusiness, Users, Handshake, GraduationCap, FileText, LogOut, Upload, Save, RefreshCw, Menu, X } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const empty = { incubator_name:'', organization_name:'', association:'', incubator_type:'', website:'', address:'', mission:'', vision:'', domains:'', linkedin_url:'' }

export default function App() {
  const [token,setToken] = useState(localStorage.getItem('setu_token') || '')
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [profile,setProfile] = useState(empty)
  const [hasProfile,setHasProfile] = useState(false)
  const [imageUrl,setImageUrl] = useState('')
  const [page,setPage] = useState('Dashboard')
  const [busy,setBusy] = useState(false)
  const [notice,setNotice] = useState('')
  const [mobile,setMobile] = useState(false)

  const request = async (path, options={}) => {
    const headers = { ...(options.headers || {}) }
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(API + path, {...options, headers})
    const data = await res.json().catch(()=>({}))
    if (!res.ok) throw new Error(data.detail || 'Request failed')
    return data
  }
  const loadProfile = async () => {
    try {
      const data = await request('/incubator/profile')
      setProfile({...empty,...data}); setHasProfile(true); setImageUrl(data.image_url || '')
    } catch (e) {
      if (e.message.toLowerCase().includes('not found')) { setHasProfile(false); return }
      if (e.message.includes('404')) { setHasProfile(false); return }
      setNotice(e.message)
    }
  }
  useEffect(()=>{ if(token) loadProfile() },[token])
  const login = async (e) => {
    e.preventDefault(); setBusy(true); setNotice('')
    try {
      const data = await fetch(API+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})}).then(async r=>{const j=await r.json();if(!r.ok)throw Error(j.detail||'Login failed');return j})
      localStorage.setItem('setu_token',data.access_token); setToken(data.access_token); setNotice('Welcome back!')
    } catch(err){setNotice(err.message)} finally{setBusy(false)}
  }
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setNotice('')
    try {
      const data = await request('/incubator/profile',{method:hasProfile?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(profile)})
      setProfile({...empty,...data});setHasProfile(true);setNotice('Incubator profile saved successfully.')
    } catch(err){setNotice(err.message)} finally{setBusy(false)}
  }
  const upload = async (e) => {
    const file=e.target.files?.[0]; if(!file)return
    const body=new FormData();body.append('image',file);setBusy(true);setNotice('')
    try { const data=await request('/incubator/profile/image',{method:'POST',body});setImageUrl(data.image_url || '');setNotice('Company image uploaded successfully.') }
    catch(err){setNotice(err.message)} finally{setBusy(false);e.target.value=''}
  }
  const logout=()=>{localStorage.removeItem('setu_token');setToken('');setProfile(empty);setHasProfile(false);setImageUrl('')}
  const nav=[['Dashboard',LayoutDashboard],['Incubator Profile',Building2],['Portfolio',BriefcaseBusiness],['Programs',FileText],['Cohort Application',Users],['Scheme',FileText],['Partners',Handshake],['Mentors',GraduationCap]]
  if(!token) return <main className="login-shell"><section className="login-card"><div className="brand-mark">S</div><p className="eyebrow">STARTUP SETUAI</p><h1>Welcome to your incubator portal</h1><p className="muted">Sign in to manage your incubator profile and programs.</p><form onSubmit={login} className="login-form"><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@organization.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Enter your password"/></label><button className="primary full" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>{notice&&<p className="notice">{notice}</p>}<small>Secure incubator workspace</small></section></main>
  return <div className="app-shell"><header className="topbar"><div className="brand"><div className="brand-mark small">S</div><div><b>Startup SetuAI</b><span>INCUBATOR PORTAL</span></div></div><button className="mobile-toggle" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button><nav className={mobile?'nav open':'nav'}>{nav.map(([name,Icon])=><button key={name} className={page===name?'nav-link active':'nav-link'} onClick={()=>{setPage(name);setMobile(false)}}><Icon size={16}/>{name}</button>)}</nav><button className="logout" onClick={logout}><LogOut size={16}/> Logout</button></header><main className="content"><div className="welcome-row"><div><p className="eyebrow">INCUBATOR WORKSPACE</p><h1>{page==='Dashboard'?'Good to see you again':page}</h1><p className="muted">Manage your organization, programs and startup ecosystem.</p></div><span className="status"><i/> Account active</span></div>{page==='Dashboard'?<><section className="hero"><div><span className="hero-tag">YOUR INNOVATION JOURNEY</span><h2>Build. Support. Scale.</h2><p>Keep your incubator information up to date and help founders move forward.</p><button className="light-button" onClick={()=>setPage('Incubator Profile')}>Manage incubator profile</button></div><div className="hero-art"><Building2 size={100}/></div></section><div className="stats"><article><span>Profile status</span><b>{hasProfile?'Created':'Not created'}</b><small>{hasProfile?'Your profile is saved':'Complete your profile to get started'}</small></article><article><span>Programs</span><b>0</b><small>Programs will appear here</small></article><article><span>Applications</span><b>0</b><small>New applications will appear here</small></article><article><span>Mentors</span><b>0</b><small>Mentors linked to your incubator</small></article></div><section className="panel"><div><h3>Complete your incubator profile</h3><p className="muted">Add your organization details and company logo.</p></div><button className="primary" onClick={()=>setPage('Incubator Profile')}>Open profile</button></section></>:page==='Incubator Profile'?<section className="panel profile-panel"><div className="section-head"><div><h3>Incubator profile</h3><p className="muted">Your organization's public identity and focus areas.</p></div><button className="outline" onClick={loadProfile}><RefreshCw size={15}/> Refresh</button></div><div className="image-row"><div className="avatar">{imageUrl?<img src={API+imageUrl} alt="Incubator logo"/>:<Building2 size={34}/>}</div><div><b>Company logo</b><p className="muted">PNG, JPG or WebP. Maximum 5 MB.</p><label className="upload-button"><Upload size={15}/> Upload image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></label></div></div><form className="profile-form" onSubmit={save}><label>Incubator name *<input required value={profile.incubator_name||''} onChange={e=>setProfile({...profile,incubator_name:e.target.value})}/></label><label>Organization name *<input required value={profile.organization_name||''} onChange={e=>setProfile({...profile,organization_name:e.target.value})}/></label><label>Association / Accreditation<input value={profile.association||''} onChange={e=>setProfile({...profile,association:e.target.value})}/></label><label>Incubator type<select value={profile.incubator_type||''} onChange={e=>setProfile({...profile,incubator_type:e.target.value})}><option value="">Select type</option><option>Physical</option><option>Virtual</option><option>Office</option></select></label><label>Website<input type="url" value={profile.website||''} onChange={e=>setProfile({...profile,website:e.target.value})} placeholder="https://"/></label><label>LinkedIn URL<input type="url" value={profile.linkedin_url||''} onChange={e=>setProfile({...profile,linkedin_url:e.target.value})} placeholder="https://linkedin.com/company/"/></label><label className="wide">Address<textarea rows="2" value={profile.address||''} onChange={e=>setProfile({...profile,address:e.target.value})}/></label><label className="wide">Mission<textarea rows="3" value={profile.mission||''} onChange={e=>setProfile({...profile,mission:e.target.value})}/></label><label className="wide">Vision<textarea rows="3" value={profile.vision||''} onChange={e=>setProfile({...profile,vision:e.target.value})}/></label><label className="wide">Focus domains<input value={profile.domains||''} onChange={e=>setProfile({...profile,domains:e.target.value})} placeholder="AI, Healthcare, Agriculture…"/></label><div className="wide form-actions"><button className="primary" disabled={busy}><Save size={16}/>{busy?'Saving…':'Save company profile'}</button></div></form></section>:<section className="panel empty-panel"><div className="empty-icon"><FileText/></div><h3>{page} workspace</h3><p className="muted">This section is ready for the next development phase. No sample records are displayed.</p></section>}{notice&&<div className="toast">{notice}</div>}<footer>© 2026 Startup SetuAI · Incubator Management Platform</footer></main></div>
}