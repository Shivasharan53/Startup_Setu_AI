import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, Building2, Rocket, ClipboardList, Users, FolderKanban, Home,
  Handshake, CalendarDays, Wallet, ChartNoAxesCombined, Bell,
  Search, ChevronDown, ChevronRight, ChevronLeft, Plus, ArrowUpRight, RefreshCw,
  MoreHorizontal, Clock3, CheckCircle2, CircleAlert, FileText, Menu, X,
  SlidersHorizontal, Eye, Pencil, BriefcaseBusiness, GraduationCap,
  UserRoundCheck, TrendingUp, Target, Sparkles, IdCard, Layers, MessageSquareQuote, Trash2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const navGroups = [
 { label:'INCUBATOR', items:[
  {id:'overview',label:'Dashboard',icon:LayoutDashboard},
  {id:'profile',label:'Incubator Profile',icon:Building2},
  {id:'startups',label:'Portfolio',icon:BriefcaseBusiness},
  {id:'programs',label:'Programs',icon:Rocket,},
  {id:'applications',label:'Cohort Application',icon:ClipboardList,},
  {id:'schemes',label:'Scheme',icon:Wallet},
  {id:'partners',label:'Partners',icon:Handshake},
  {id:'mentors',label:'Mentor',icon:GraduationCap},
  {id:'pitch',label:'Pitch to Us',icon:ArrowUpRight}
 ]}
];
const chartData = [
 {month:'Jul',applications:18,startups:5},{month:'Aug',applications:25,startups:8},
 {month:'Sep',applications:21,startups:7},{month:'Oct',applications:34,startups:11},
 {month:'Nov',applications:29,startups:9},{month:'Dec',applications:42,startups:14}
];
const initialApplications = [];
const slug = value => value.toLowerCase().replaceAll(' ','-');

export default function App(){
 const [active,setActive]=useState('overview');
 const [authMode,setAuthMode]=useState('login');
 const [authenticated,setAuthenticated]=useState(Boolean(sessionStorage.getItem('access_token')));
 const [view,setView]=useState('public');
 const [showIntro,setShowIntro]=useState(true);
 const [globalQuery,setGlobalQuery]=useState('');
 const [showGlobalSearch,setShowGlobalSearch]=useState(false);
 const [profileSection,setProfileSection]=useState('basic');
 const [programSection,setProgramSection]=useState('highlights');
 const [cohortSection,setCohortSection]=useState('applications');
 const [portfolioSection,setPortfolioSection]=useState('program-details');
 const [apps,setApps]=useState(initialApplications);
 const [programs,setPrograms]=useState(()=>{try{return JSON.parse(localStorage.getItem('startupsetu_programs')||'[]')}catch{return []}});
 const [toast,setToast]=useState('');
 const [modal,setModal]=useState(false);
 const [editingProgram,setEditingProgram]=useState(null);
 const [notifications,setNotifications]=useState(false);
 const [profileMenu,setProfileMenu]=useState(false);
 const notificationRef=useRef(null),profileMenuRef=useRef(null);
 useEffect(()=>{const handleOutsideClick=e=>{if(notificationRef.current&&!notificationRef.current.contains(e.target))setNotifications(false);if(profileMenuRef.current&&!profileMenuRef.current.contains(e.target))setProfileMenu(false);};document.addEventListener('mousedown',handleOutsideClick);return()=>document.removeEventListener('mousedown',handleOutsideClick);},[]);
 const [demoMode,setDemoMode]=useState(false);
 const current=navGroups.flatMap(g=>g.items).find(i=>i.id===active);
 useEffect(()=>{const token=sessionStorage.getItem('access_token');if(!token){setAuthenticated(false);return;}fetch(`${API_BASE_URL}/auth/me`,{headers:{'Authorization':`Bearer ${token}`}}).then(r=>{if(!r.ok)throw Error('Session expired');return r.json();}).then(()=>{setAuthenticated(true);setView(current=>current==='public'?'readonly':current);}).catch(()=>{sessionStorage.removeItem('access_token');setAuthenticated(false);});},[]);
 useEffect(()=>{const timer=window.setTimeout(()=>setShowIntro(false),3000);return ()=>window.clearTimeout(timer);},[]);
 const filtered=apps;
 const searchIndex=[
  {id:'profile',label:'Basic Information',section:'basic',icon:Building2,keywords:'profile basic info incubator name organisation association accreditation office website address google maps social media linkedin'},
  {id:'profile',label:'Team & Leadership',section:'team',icon:Users,keywords:'profile team leadership ceo director manager head incubator managing team'},
  {id:'profile',label:'Board of Advisors',section:'board',icon:GraduationCap,keywords:'profile board advisors chairperson industry expert academic advisor'},
  {id:'profile',label:'Profiles in Detail',section:'details',icon:IdCard,keywords:'profile details mission vision purpose domain focus areas programs services contact support'},
  ...navGroups.flatMap(g=>g.items.map(item=>({...item,section:null,keywords:item.label}))),
  {id:'overview',label:'Program Performance',section:null,icon:ChartNoAxesCombined,keywords:'dashboard program performance applications activity'},
  {id:'overview',label:'Active Programs',section:null,icon:Rocket,keywords:'dashboard active programs running cohorts'},
  {id:'overview',label:'Things to take care of',section:null,icon:CircleAlert,keywords:'dashboard tasks pending attention'},
  {id:'overview',label:'Quick Actions',section:null,icon:Target,keywords:'dashboard quick actions new program add mentor schedule session funding'},
  {id:'startups',label:'Program Details',section:'program-details',icon:Rocket,keywords:'portfolio program details startup profile'},
  {id:'startups',label:'Startup Profile',section:'startup-profile',icon:Building2,keywords:'portfolio startup profile founder details'},
  {id:'startups',label:'Business Growth',section:'business-growth',icon:TrendingUp,keywords:'portfolio revenue growth traction'},
  {id:'startups',label:'Industry Connect & Market Connect',section:'industry-market-connect',icon:Handshake,keywords:'portfolio industry market connections'},
  {id:'startups',label:'Success Portfolio',section:'success-portfolio',icon:TrendingUp,keywords:'portfolio success funding achievements investor'},
  {id:'startups',label:'Exit Portfolio',section:'exit-portfolio',icon:ArrowUpRight,keywords:'portfolio exit acquisition'},
  {id:'programs',label:'Program Highlights',section:null,icon:Target,keywords:'programs highlights overview'},
  {id:'programs',label:'Program Impact',section:null,icon:ChartNoAxesCombined,keywords:'program impact participation outcomes'},
  {id:'programs',label:'Past Cohorts',section:null,icon:Users,keywords:'programs past cohorts batches'},
  {id:'programs',label:'Past Startup Feedback',section:null,icon:MessageSquareQuote,keywords:'program feedback startup reviews'},
  {id:'programs',label:'Program Details',section:'details',icon:Layers,keywords:'program details activities eligibility funding deliverables'},
  {id:'applications',label:'Create Cohort',section:'create',icon:Plus,keywords:'cohort create new cohort'},
  {id:'applications',label:'Applications',section:'applications',icon:ClipboardList,keywords:'cohort application startup applications review'},
  {id:'applications',label:'Selected Startups',section:'selected',icon:Users,keywords:'cohort selected startups'},
  {id:'applications',label:'Onboarding',section:'onboarding',icon:Layers,keywords:'cohort onboarding guidelines documents'},
  {id:'applications',label:'Onboarded',section:'onboarded',icon:CheckCircle2,keywords:'cohort onboarded completed startups'}
 ];
 const searchablePages=useMemo(()=>{const term=globalQuery.trim().toLowerCase();if(!term)return [];return searchIndex.filter(item=>[item.label,...item.keywords.split(' '),item.id].some(word=>word.toLowerCase().startsWith(term)));},[globalQuery]);
 const openSearchResult=item=>{setActive(item.id);if(item.id==='profile')setProfileSection(item.section||'basic');if(item.id==='programs')setProgramSection(item.section||'highlights');if(item.id==='applications')setCohortSection(item.section||'applications');if(item.id==='startups')setPortfolioSection(item.section||'overview');setGlobalQuery('');setShowGlobalSearch(false);};
 const notify=message=>{setToast(message);window.setTimeout(()=>setToast(''),2600)};
 const setStatus=(name,status)=>{setApps(old=>old.map(a=>a.name===name?{...a,status}:a));notify(`${name} moved to ${status}`)};
 if (demoMode) return <DemoWorkspace onExit={()=>setDemoMode(false)}/>;
 if (authenticated && view === 'readonly') return <ReadOnlyViewPage onOpenAdmin={()=>setView('dashboard')} onLogout={()=>{sessionStorage.removeItem('access_token');setAuthenticated(false);setAuthMode('login');setView('public');}}/>;
 if (authenticated && view !== 'public') return <><div className="app-shell">
  <main className="main-area">
   <header className="topbar"><div className="topbar-left"><div className="top-brand"><img className="top-brand-logo" src="/logo.webp" alt="PRAGYAN AI - Grow with Gyan"/></div><div className="breadcrumb">Incubator <ChevronRight size={14}/><strong>{current?.label||'Dashboard'}</strong></div></div><div className="topbar-actions"><div className="global-search-wrap" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setShowGlobalSearch(false);}}}><label className="search-box"><Search size={16}/><input value={globalQuery} onFocus={()=>setShowGlobalSearch(true)} onChange={e=>{setGlobalQuery(e.target.value);setShowGlobalSearch(true)}} onKeyDown={e=>{if(e.key==="Enter"&&searchablePages.length)openSearchResult(searchablePages[0]);if(e.key==="Escape"){setShowGlobalSearch(false);setGlobalQuery("");e.currentTarget.blur();}}} placeholder="Search anything..."/><kbd>Enter</kbd></label>{showGlobalSearch&&globalQuery.trim()&&<div className="global-search-results">{searchablePages.length?searchablePages.slice(0,5).map(item=>{const Icon=item.icon;return <button key={item.id+'-'+item.label} onMouseDown={e=>e.preventDefault()} onClick={()=>openSearchResult(item)}><Icon size={15}/><span>{item.label}</span><small>Open</small></button>}):<p>No match</p>}</div>}</div><button className="btn secondary dashboard-view-button" onClick={()=>setView('readonly')}><Eye size={15}/> Incubator View</button><button className="btn secondary dashboard-home-button" onClick={()=>setView('public')}><Home size={15}/> Go Home</button><div className="popover-wrap" ref={notificationRef}><button className="icon-btn notification-btn" onClick={()=>{setNotifications(!notifications);setProfileMenu(false)}}><Bell size={19}/><i/></button>{notifications&&<div className="popover"><strong>Notifications</strong><p>3 new startup applications received.</p><p>Complete your incubator profile.</p></div>}</div><div className="popover-wrap" ref={profileMenuRef}><button className="user-menu" onClick={()=>{setProfileMenu(!profileMenu);setNotifications(false)}}><div className="user-avatar">IA</div><span><strong>Incubator Admin</strong><small>Administrator</small></span><ChevronDown size={14}/></button>{profileMenu&&<div className="popover profile-pop"><button onClick={()=>{setActive('profile');setProfileMenu(false)}}>Incubator profile</button><button onClick={()=>{setActive("account");setProfileMenu(false)}}>Account settings</button><button onClick={()=>{sessionStorage.removeItem('access_token');setAuthenticated(false);setAuthMode('login');setView('public');setProfileMenu(false)}}>Log out</button></div>}</div></div></header>
   <nav className="top-navigation" aria-label="Incubator navigation">{navGroups.map(group=><div className="top-nav-group" key={group.label}><span className="top-nav-label">{group.label}</span><div className="top-nav-items">{group.items.map(item=>{const Icon=item.icon;return <button key={item.id} className={`top-nav-item ${active===item.id?'active':''}`} onClick={()=>setActive(item.id)}><Icon size={15}/><span>{item.label}</span>{item.count&&<small>{item.count}</small>}</button>})}</div></div>)}</nav>
   {active==='account'?<AccountSettings onNotify={notify}/>:active==='overview'?<Dashboard filtered={filtered} apps={apps} setStatus={setStatus} setActive={setActive} notify={notify} openModal={()=>setModal(true)}/>:<ModulePage active={active} title={current?.label||'Dashboard'} onNotify={notify} onCreate={()=>{setEditingProgram(null);setModal(true)}} onEdit={item=>{setEditingProgram(item);setModal(true)}} onDelete={item=>{if(window.confirm('Delete this program? This cannot be undone.')){const next=programs.filter(p=>p.id!==item.id);setPrograms(next);localStorage.setItem('startupsetu_programs',JSON.stringify(next));notify('Program deleted.');}}} programs={programs} profileSection={profileSection} programSection={programSection} cohortSection={cohortSection} portfolioSection={portfolioSection}/>}
  </main>
  {modal&&<ProgramModal initialProgram={editingProgram} onClose={()=>{setModal(false);setEditingProgram(null)}} onCreate={program=>{const next=editingProgram?programs.map(item=>item.id===editingProgram.id?{...item,...program}:item):[...programs,{...program,id:crypto.randomUUID(),status:'Draft'}];setPrograms(next);localStorage.setItem('startupsetu_programs',JSON.stringify(next));setModal(false);setEditingProgram(null);notify(editingProgram?'Program updated successfully.':'Program saved successfully.');}}/>}
  {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
 </div>{showIntro&&<IntroSplash/>}</>;
 if (view==='auth') return <><AuthPage mode={authMode} setMode={setAuthMode} onBack={()=>setView('public')} onSuccess={()=>{setAuthenticated(true);setView('readonly');}}/>{showIntro&&<IntroSplash/>}</>;
 return <><PublicHome onLogin={()=>{if(authenticated){setView('readonly')}else{setAuthMode('login');setView('auth')}}} onRegister={()=>{setAuthMode('register');setView('auth')}} onDemo={()=>setDemoMode(true)}/>{showIntro&&<IntroSplash/>}</>;
}



function ReadOnlyViewPage({onOpenAdmin,onLogout}){
 const [menuOpen,setMenuOpen]=useState(false);
 const [section,setSection]=useState('profile');
 const [directory,setDirectory]=useState([]);
 const [selectedProfile,setSelectedProfile]=useState(null);
 const [people,setPeople]=useState([]);
 const [programs,setPrograms]=useState([]);
 const [partnerLogos,setPartnerLogos]=useState({});
 const [loading,setLoading]=useState(true);
 const [detailLoading,setDetailLoading]=useState(false);
 const [error,setError]=useState('');
 const items=navGroups[0].items.filter(item=>item.id!=='pitch');
 useEffect(()=>{
  fetch(`${API_BASE_URL}/incubator/profile/directory`)
   .then(async response=>{if(!response.ok)throw new Error('Unable to load incubator directory.');return response.json();})
   .then(setDirectory).catch(e=>setError(e.message||'Unable to load incubators.')).finally(()=>setLoading(false));
  try{setPrograms(JSON.parse(localStorage.getItem('startupsetu_programs')||'[]'));}catch{setPrograms([]);}
  try{setPartnerLogos(JSON.parse(localStorage.getItem('startupsetu_partner_logos')||'{}'));}catch{setPartnerLogos({});}
 },[]);
 const openProfile=async profile=>{
  setSelectedProfile(profile);setPeople([]);setDetailLoading(true);setError('');
  try{
   const [profileResponse,peopleResponse]=await Promise.all([
    fetch(`${API_BASE_URL}/incubator/profile/directory/${profile.id}`),
    fetch(`${API_BASE_URL}/incubator/profile/directory/${profile.id}/people`)
   ]);
   if(!profileResponse.ok)throw new Error('Unable to load this incubator profile.');
   const fullProfile=await profileResponse.json();setSelectedProfile(fullProfile);
   if(peopleResponse.ok)setPeople(await peopleResponse.json());
   else throw new Error('Unable to load team and advisor details.');
  }catch(e){setError(e.message||'Unable to load profile details.');}
  finally{setDetailLoading(false);}
 };
 const details=[
  ['Organisation',selectedProfile?.organization_name],['Association / Accreditation',selectedProfile?.association],
  ['Incubator type',selectedProfile?.incubator_type],['Office information',selectedProfile?.office_information],
  ['Website',selectedProfile?.website],['Address',selectedProfile?.current_address||selectedProfile?.address],
  ['Location',[selectedProfile?.city,selectedProfile?.state,selectedProfile?.country,selectedProfile?.pincode].filter(Boolean).join(', ')],
  ['Mission',selectedProfile?.mission],['Vision',selectedProfile?.vision],['Focus domains',selectedProfile?.domains],
  ['LinkedIn',selectedProfile?.linkedin_url],['Contact person',selectedProfile?.contact_person],
  ['Contact email',selectedProfile?.contact_email],['Contact phone',selectedProfile?.contact_phone],
  ['Support email',selectedProfile?.support_email],['Support phone',selectedProfile?.support_phone],['Support details',selectedProfile?.support_details]
 ].filter(([,v])=>String(v||'').trim());
 const peopleGroups=[['leadership','Incubator Leadership'],['managing_team','Managing Team'],['board_advisor','Board of Advisors']];
 const choose=id=>{setSection(id);setMenuOpen(false);};
 const heading=items.find(x=>x.id===section)?.label||'Incubator Profile';
 const Empty=({message='No saved records are available in this section yet.'})=><div className="view-empty"><FileText size={25}/><strong>No saved information</strong><p>{message}</p></div>;
 const imageUrl=value=>value?(value.startsWith('http')||value.startsWith('data:')?value:`${API_BASE_URL}${value}`):'';
 return <div className="view-page-shell">
  <header className="view-page-header">
   <div className="view-page-brand">
    <button className="view-menu-button" type="button" onClick={()=>setMenuOpen(v=>!v)} aria-label="Open sections menu" aria-expanded={menuOpen}>{menuOpen?<X size={21}/>:<Menu size={21}/>}</button>
    <span className="view-directory-brand-title">Incubator Directory</span>
   </div>
   <div className="view-page-header-actions"><button className="btn secondary" onClick={onOpenAdmin}>Open Incubator Admin</button><button className="btn secondary" onClick={onLogout}>Log out</button></div>
  </header>
  {menuOpen&&<><button className="view-menu-backdrop" onClick={()=>setMenuOpen(false)} aria-label="Close menu"/><aside className="view-menu-panel"><div className="view-menu-title"><strong>Main Sections</strong><button onClick={()=>setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>{items.map(item=>{const Icon=item.icon;return <button key={item.id} className={section===item.id?'selected':''} onClick={()=>choose(item.id)}><Icon size={17}/><span>{item.label}</span></button>})}</aside></>}
  <main className="view-page-content">
   <div className="view-page-heading"><span>READ-ONLY DIRECTORY</span><h1>{selectedProfile&&section==='profile'?selectedProfile.incubator_name:heading}</h1><p>{selectedProfile&&section==='profile'?'Complete incubator information and people.':'Browse incubators and view their saved profiles.'}</p></div>
   {loading?<div className="view-content-card"><p>Loading incubators...</p></div>:error&&!selectedProfile?<div className="view-content-card"><Empty message={error}/></div>:
    section==='profile'?selectedProfile?<div className="view-content-card">
     <button className="view-back-button" onClick={()=>{setSelectedProfile(null);setPeople([]);setError('');}}><ChevronLeft size={16}/> Back to incubators</button>
     {detailLoading?<p>Loading full profile...</p>:<><div className="view-profile-hero">{selectedProfile.image_url?<img src={imageUrl(selectedProfile.image_url)} alt="Incubator logo"/>:<div className="view-profile-placeholder"><Building2 size={27}/></div>}<div><small>INCUBATOR PROFILE</small><h2>{selectedProfile.incubator_name||'Incubator'}</h2><p>{selectedProfile.organization_name||''}</p></div></div>
      <div className="view-detail-grid">{details.map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
      {selectedProfile.website&&<p><a href={selectedProfile.website} target="_blank" rel="noreferrer">Visit website <ArrowUpRight size={14}/></a></p>}
      {selectedProfile.google_maps_url&&<p><a href={selectedProfile.google_maps_url} target="_blank" rel="noreferrer">Open location map <ArrowUpRight size={14}/></a></p>}
      <div className="view-people-area"><h2>Team, Leadership and Advisors</h2>{peopleGroups.map(([key,label])=>{const members=people.filter(p=>p.group_key===key);return <section className="view-directory-people-group" key={key}><h3>{label}</h3>{members.length?<div className="view-directory-people-grid">{members.map(person=><article className="view-directory-person" key={person.id}>{person.photo&&<img src={imageUrl(person.photo)} alt={person.name}/>}<div><strong>{person.name}</strong><small>{[person.designation,person.role].filter(Boolean).join(' · ')}</small><p>{person.experience}</p>{person.email&&<a href={`mailto:${person.email}`}>{person.email}</a>}{person.phone&&<p>{person.phone}</p>}{person.linkedin&&<a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13}/></a>}</div></article>)}</div>:<p className="view-muted">No saved members.</p>}</section>})}</div>
      {error&&<p className="view-error-text">{error}</p>}
     </>}
    </div>:<div className="view-directory-grid">{directory.length?[...directory].sort((a,b)=>Number(a.id)-Number(b.id)).map(item=><article className="view-directory-card" key={item.id}><h2 className="view-directory-card-title">{item.incubator_name}</h2><div className="view-directory-logo">{item.image_url?<img src={imageUrl(item.image_url)} alt={`${item.incubator_name} logo`}/>:<span><Building2 size={36}/></span>}</div><div className="view-directory-card-copy"><p>{[item.city,item.state,item.country].filter(value=>value&&!/^(string|null|undefined|test|demo)$/i.test(String(value).trim())).join(', ')}</p><button className="view-directory-details-link" onClick={()=>openProfile(item)}>View Details <ArrowUpRight size={15}/></button></div></article>):<div className="view-content-card"><Empty message="No incubator profiles have been published yet. Create and save an incubator profile to see it here."/></div>}</div>:
    section==='programs'?<div className="view-content-card"><h2>Saved Programs</h2>{programs.length?programs.map((p,i)=><article className="view-record" key={p.id||i}><h3>{p.name||p.programName||'Program'}</h3><p>{p.description||p.objective||''}</p><div>{[p.type,p.status,p.startDate,p.endDate].filter(Boolean).join(' · ')}</div></article>):<Empty message="No program records are saved in this browser yet."/ >}</div>:
    section==='partners'?<div className="view-content-card"><h2>Saved Partners</h2>{Object.values(partnerLogos).some(v=>Array.isArray(v)&&v.length)?Object.entries(partnerLogos).map(([category,logos])=>(logos||[]).map((logo,i)=><article className="view-record" key={category+i}><strong>{logo.name||category}</strong>{logo.src&&<img className="view-partner-logo" src={logo.src} alt={logo.name||category}/>}</article>)): <Empty message="No partner logos are saved in this browser yet."/>}</div>:
    <div className="view-content-card"><h2>{heading}</h2><Empty message={section==='startups'?'Portfolio records are not connected to saved storage yet.':section==='applications'?'No saved cohort application records are available yet.':section==='schemes'?'No saved scheme records are available yet.':section==='mentors'?'No saved mentor records are available yet.':'No saved records are available yet.'}/></div>
   }
   <p className="view-readonly-note"><Eye size={15}/> This page is for viewing saved information only. Editing and registration are not available here.</p>
  </main>
 </div>;
}

function IntroSplash(){return <div className="intro-splash" role="status" aria-label="Loading PRAGYAN AI"><div className="intro-content intro-split-logo"><img className="intro-logo-top" src="/logo.webp" alt="PRAGYAN AI"/><img className="intro-logo-tagline" src="/logo.webp" alt="Grow with Gyan"/></div></div>;}


function AccountSettings({onNotify}){
 const [profile,setProfile]=useState({full_name:'',email:'',role:'',is_active:true});
 const [passwords,setPasswords]=useState({current_password:'',new_password:'',confirm_password:''});
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[changing,setChanging]=useState(false);
 const [showCurrent,setShowCurrent]=useState(false),[showNew,setShowNew]=useState(false);
 const token=sessionStorage.getItem('access_token');
 useEffect(()=>{fetch(API_BASE_URL+'/auth/me',{headers:{Authorization:'Bearer '+token}}).then(async r=>{if(!r.ok)throw new Error('Could not load account details. Please log in again.');return r.json()}).then(d=>setProfile({full_name:d.full_name||'',email:d.email||'',role:d.role||'incubator',is_active:d.is_active})).catch(e=>onNotify(e.message)).finally(()=>setLoading(false));},[]);
 const saveProfile=async e=>{e.preventDefault();setSaving(true);try{const r=await fetch(API_BASE_URL+'/auth/me',{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({full_name:profile.full_name,email:profile.email})});const d=await r.json();if(!r.ok)throw new Error(d.detail||'Could not update account details.');setProfile(p=>({...p,full_name:d.full_name,email:d.email}));onNotify('Account details updated successfully.')}catch(e){onNotify(e.message)}finally{setSaving(false)}};
 const changePassword=async e=>{e.preventDefault();if(passwords.new_password!==passwords.confirm_password){onNotify('New passwords do not match.');return}if(!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/.test(passwords.new_password)){onNotify('Use at least 8 characters with uppercase, lowercase and a number.');return}setChanging(true);try{const r=await fetch(API_BASE_URL+'/auth/change-password',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({current_password:passwords.current_password,new_password:passwords.new_password})});const d=await r.json();if(!r.ok)throw new Error(d.detail||'Could not change password.');setPasswords({current_password:'',new_password:'',confirm_password:''});onNotify('Password changed successfully.')}catch(e){onNotify(e.message)}finally{setChanging(false)}};
 return <div className='page-content account-settings-page'><div className='module-heading'><div><span className='eyebrow'>YOUR ACCOUNT</span><h1>Account settings</h1><p>Manage your administrator details and keep your account secure.</p></div></div>{loading?<div className='panel account-loading'>Loading account details...</div>:<div className='account-settings-grid'>
 <section className='panel account-settings-card'><div className='account-card-heading'><div className='account-large-avatar'>{(profile.full_name||'A').trim().split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()}</div><div><h2>Personal information</h2><p>Update the details linked to your administrator account.</p></div></div><form onSubmit={saveProfile}><div className='field'><label>Full name</label><input required minLength='2' maxLength='150' value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})} placeholder='Enter your full name'/></div><div className='field'><label>Email address</label><input required type='email' value={profile.email} onChange={e=>setProfile({...profile,email:e.target.value})} placeholder='Enter your email address'/></div><div className='field'><label>Account role</label><input value={profile.role||'Administrator'} disabled/></div><div className='account-form-actions'><span>Changes are saved to your account.</span><button className='btn primary' disabled={saving}>{saving?'Saving...':'Save changes'}</button></div></form></section>
 <section className='panel account-settings-card'><div className='account-card-heading'><div className='account-security-icon'><SlidersHorizontal size={20}/></div><div><h2>Change password</h2><p>Use a strong password you have not used elsewhere.</p></div></div><form onSubmit={changePassword}><div className='field'><label>Current password</label><div className='password-field'><input required type={showCurrent?'text':'password'} autoComplete='current-password' value={passwords.current_password} onChange={e=>setPasswords({...passwords,current_password:e.target.value})} placeholder='Enter current password'/><button type='button' onClick={()=>setShowCurrent(v=>!v)}>{showCurrent?'Hide':'Show'}</button></div></div><div className='field'><label>New password</label><div className='password-field'><input required minLength='8' type={showNew?'text':'password'} autoComplete='new-password' value={passwords.new_password} pattern='(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}' title='Use at least 8 characters, including one uppercase letter, one lowercase letter and one number.' onChange={e=>setPasswords({...passwords,new_password:e.target.value})} placeholder='At least 8 characters'/><button type='button' onClick={()=>setShowNew(v=>!v)}>{showNew?'Hide':'Show'}</button></div></div><div className='field'><label>Confirm new password</label><input required minLength='8' type='password' autoComplete='new-password' value={passwords.confirm_password} pattern='(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}' title='Use at least 8 characters, including one uppercase letter, one lowercase letter and one number.' onChange={e=>setPasswords({...passwords,confirm_password:e.target.value})} placeholder='Re-enter new password'/></div><div className='account-form-actions'><span>Current password is required.</span><button className='btn primary' disabled={changing}>{changing?'Updating...':'Update password'}</button></div></form></section>
 <section className='panel account-status-card'><div><h2>Account status</h2><p>Your administrator account access.</p></div><span className={profile.is_active?'account-status-active':'account-status-inactive'}>{profile.is_active?'Active':'Inactive'}</span></section></div>}</div>;
}

function DemoWorkspace({onExit}){
 const [active,setActive]=useState('overview');
 const [statuses,setStatuses]=useState({'Aarohan Mobility':'In review','NammaHarvest':'Selected','MedOrbit AI':'New','GridNest Energy':'In review','EduBridge Labs':'Selected','FarmSense AI':'Selected','CareLoop Health':'In review','Recyclytic':'New','AquaPulse':'Selected','SkillSpring':'In review','DroneField Robotics':'Selected','FinNest':'New','UrbanRoot':'Selected','NeuroTrack':'In review','SolarWeave':'Selected'});
 const [showCreate,setShowCreate]=useState(false);
 const nav=navGroups[0].items;
 const programs=[['Startup Launchpad 2026','General innovation','Applications open','Published'],['Rural Innovation Cohort','AgriTech','Applications open','Published'],['DeepTech Catalyst','DeepTech','Next cohort: Jan 2027','Draft'],['Women Founders Accelerator','Women-led ventures','Applications open','Published'],['Climate Action Fellowship','ClimateTech','Cohort in progress','Published'],['HealthTech Innovation Lab','HealthTech','Applications open','Published']];
 const applications=[['Aarohan Mobility','Clean Mobility','Startup Launchpad 2026'],['NammaHarvest','AgriTech','Rural Innovation Cohort'],['MedOrbit AI','HealthTech','Startup Launchpad 2026'],['GridNest Energy','ClimateTech','DeepTech Catalyst'],['EduBridge Labs','EdTech','Startup Launchpad 2026'],['FarmSense AI','AgriTech','Rural Innovation Cohort'],['CareLoop Health','HealthTech','HealthTech Innovation Lab'],['Recyclytic','Circular Economy','Climate Action Fellowship'],['AquaPulse','WaterTech','Climate Action Fellowship'],['SkillSpring','Future of Work','Women Founders Accelerator'],['DroneField Robotics','DeepTech','DeepTech Catalyst'],['FinNest','FinTech','Startup Launchpad 2026'],['UrbanRoot','UrbanTech','Climate Action Fellowship'],['NeuroTrack','MedTech','HealthTech Innovation Lab'],['SolarWeave','Clean Energy','Climate Action Fellowship']];
 const mentors=[['Dr. Ananya Rao','Product strategy','12 years experience'],['Raghav Menon','Fundraising & finance','10 years experience'],['Meera Kulkarni','Go-to-market','8 years experience'],['Karthik Iyer','Technology & AI','15 years experience'],['Priya Nair','Legal & compliance','11 years experience'],['Sanjay Deshmukh','Manufacturing','18 years experience'],['Farah Khan','Brand & marketing','9 years experience'],['Vikram Shetty','Investor relations','14 years experience'],['Nisha Reddy','People & culture','10 years experience'],['Arjun Bose','Climate innovation','13 years experience']];
 const items=active==='programs'?programs:active==='applications'?applications:active==='mentors'?mentors:active==='schemes'?[['NIDHI PRAYAS','Prototype support','Government scheme'],['MeitY TIDE 2.0','Technology startups','Government scheme'],['Startup India Seed Fund','Seed funding','Government scheme'],['BIRAC BIG','Biotechnology grants','Government scheme'],['DST NIDHI EIR','Entrepreneur fellowship','Government scheme'],['Karnataka Elevate','State startup funding','Government scheme']]:active==='partners'?[['PDA College of Engineering','Academic partner','Knowledge partner'],['K-Tech','Innovation ecosystem','Ecosystem partner'],['NASSCOM','Industry network','Industry partner'],['TiE Bangalore','Entrepreneur network','Startup ecosystem'],['IIM Bangalore NSRCEL','Incubation partner','Academic partner'],['C-CAMP','Life sciences network','Research partner'],['Deshpande Foundation','Rural innovation','Impact partner'],['Microsoft for Startups','Technology ecosystem','Technology partner']]:active==='startups'?[['NammaHarvest','AgriTech','Selected startup'],['Aarohan Mobility','Clean Mobility','Selected startup'],['MedOrbit AI','HealthTech','Portfolio startup'],['GridNest Energy','ClimateTech','Portfolio startup'],['EduBridge Labs','EdTech','Portfolio startup'],['FarmSense AI','AgriTech','Portfolio startup'],['AquaPulse','WaterTech','Portfolio startup'],['SolarWeave','Clean Energy','Portfolio startup']]:[];
 const portfolio=[{name:'NammaHarvest',domain:'AgriTech',stage:'Seed stage',cohort:'Rural Innovation Cohort',founder:'Aditi Kulkarni',location:'Mysuru, Karnataka',funding:'₹35 lakh',growth:'+28%',description:'Helping small farmers reach buyers with transparent pricing and better market access.'},{name:'Aarohan Mobility',domain:'Clean Mobility',stage:'Early revenue',cohort:'Startup Launchpad 2026',founder:'Rohan Desai',location:'Bengaluru, Karnataka',funding:'₹60 lakh',growth:'+34%',description:'Building affordable electric mobility and fleet solutions for last-mile transport.'},{name:'MedOrbit AI',domain:'HealthTech',stage:'MVP',cohort:'HealthTech Innovation Lab',founder:'Dr. Neha Rao',location:'Bengaluru, Karnataka',funding:'₹25 lakh',growth:'+19%',description:'AI-assisted clinical workflow tools that help care teams make faster decisions.'},{name:'GridNest Energy',domain:'ClimateTech',stage:'Pilot',cohort:'DeepTech Catalyst',founder:'Kunal Shah',location:'Hubballi, Karnataka',funding:'₹48 lakh',growth:'+22%',description:'Smart energy monitoring and optimisation for commercial buildings.'},{name:'EduBridge Labs',domain:'EdTech',stage:'Early revenue',cohort:'Startup Launchpad 2026',founder:'Sneha Patil',location:'Kalaburagi, Karnataka',funding:'₹18 lakh',growth:'+31%',description:'Practical digital learning and career-readiness tools for tier-2 and tier-3 students.'},{name:'FarmSense AI',domain:'AgriTech',stage:'Pilot',cohort:'Rural Innovation Cohort',founder:'Manoj Hegde',location:'Belagavi, Karnataka',funding:'₹22 lakh',growth:'+26%',description:'Crop insights and early alerts using field data and AI-powered analytics.'},{name:'AquaPulse',domain:'WaterTech',stage:'MVP',cohort:'Climate Action Fellowship',founder:'Ishita Menon',location:'Mangaluru, Karnataka',funding:'₹15 lakh',growth:'+17%',description:'Low-cost water quality monitoring for communities and local industries.'},{name:'SolarWeave',domain:'Clean Energy',stage:'Seed stage',cohort:'Climate Action Fellowship',founder:'Aditya Rao',location:'Dharwad, Karnataka',funding:'₹42 lakh',growth:'+29%',description:'Modular solar solutions designed for small businesses and rural enterprises.'}];
 const title=nav.find(n=>n.id===active)?.label||'Dashboard';
 return <div className="demo-workspace"><header className="demo-top"><div className="demo-brand"><img className="demo-brand-image" src="/logo.webp" alt="PRAGYAN AI - Grow with Gyan"/><span><b>Incubator Workspace</b><small>STARTUP SETUAI · INCUBATOR MANAGEMENT</small></span></div><div className="demo-top-right"><span className="demo-pill">SAMPLE DEMO DATA</span><button onClick={onExit}>Exit demo</button></div></header><nav className="demo-nav">{nav.map(n=>{const I=n.icon;return <button className={active===n.id?'selected':''} key={n.id} onClick={()=>setActive(n.id)}><I size={15}/>{n.label}</button>})}</nav><main className="demo-content"><div className="demo-heading"><div><span className="demo-kicker">INCUBATOR WORKSPACE · DEMO PREVIEW</span><h1>{active==='overview'?'Good morning, Incubator Admin':title}</h1><p>Explore a sample incubator workspace. All records below are illustrative and separate from your database.</p></div><button className="demo-primary" onClick={()=>setShowCreate(true)}>+ Create program</button></div>{active==='overview'?<><section className="demo-hero"><div><span>YOUR INNOVATION ECOSYSTEM</span><h2>Build. Support. Scale.</h2><p>One connected workspace to manage programs, founders and startup growth.</p></div><div className="demo-hero-icon">✦</div></section><section className="demo-stats">{[['Active programs','5','5 published'],['Applications received','15','Across all programs'],['Selected startups','8','In active cohorts'],['Mentors','10','Available experts']].map(x=><article><small>{x[0]}</small><strong>{x[1]}</strong><span>{x[2]}</span></article>)}</section><div className="demo-columns"><section className="demo-card"><div className="demo-card-head"><h2>Recent applications</h2><button onClick={()=>setActive('applications')}>View all</button></div>{applications.slice(0,5).map(a=><div className="demo-record"><span className="demo-avatar">{a[0].split(' ').map(x=>x[0]).join('')}</span><div><b>{a[0]}</b><small>{a[1]} · {a[2]}</small></div><em>{statuses[a[0]]}</em></div>)}</section><section className="demo-card"><div className="demo-card-head"><h2>Active programs</h2><button onClick={()=>setActive('programs')}>View all</button></div>{programs.slice(0,4).map(p=><div className="demo-record"><span className="demo-avatar orange">{p[0].slice(0,2)}</span><div><b>{p[0]}</b><small>{p[1]}</small></div><em>{p[3]}</em></div>)}</section></div></>:active==='profile'?<section className="demo-card"><div className="demo-profile"><div className="demo-profile-logo">S</div><div><h2>Startup Setu Innovation Hub</h2><p>Incubation and innovation support · Bengaluru, Karnataka</p><span className="demo-pill">DEMO PROFILE</span></div></div><div className="demo-detail-grid">{[['Organization','Startup Setu Innovation Foundation'],['Incubator type','Physical'],['Website','www.startupsetu.example'],['LinkedIn','linkedin.com/company/startupsetu'],['Mission','Empowering early-stage startups through innovation and mentorship'],['Vision','Building a strong and inclusive startup ecosystem'],['Focus domains','AI · Agritech · HealthTech · CleanTech'],['Programs','Startup Launchpad · Rural Innovation · DeepTech Catalyst']].map(x=><div><small>{x[0]}</small><b>{x[1]}</b></div>)}</div><p className="demo-note">Team & Leadership · Board of Advisors · Profiles in Detail are available in the full profile workflow.</p></section>:active==='startups'?<><section className="demo-portfolio-summary"><article><small>Portfolio startups</small><strong>8</strong><span>Across 5 focus domains</span></article><article><small>Total funding raised</small><strong>₹2.65 Cr</strong><span>Illustrative demo figures</span></article><article><small>Startups growing</small><strong>8 / 8</strong><span>Positive sample growth</span></article><article><small>Active cohorts</small><strong>5</strong><span>Programs represented</span></article></section><div className="demo-portfolio-grid">{portfolio.map((p,i)=><article className="demo-portfolio-card" key={p.name}><div className="demo-portfolio-card-top"><span className="demo-avatar">{p.name.split(' ').map(y=>y[0]).join('').slice(0,2)}</span><span className="demo-stage">{p.stage}</span></div><h2>{p.name}</h2><span className="demo-domain">{p.domain}</span><p>{p.description}</p><div className="demo-portfolio-meta"><div><small>Founder</small><b>{p.founder}</b></div><div><small>Location</small><b>{p.location}</b></div><div><small>Program</small><b>{p.cohort}</b></div></div><div className="demo-portfolio-bottom"><div><small>Funding raised</small><strong>{p.funding}</strong></div><div><small>Growth</small><strong className="demo-growth">{p.growth}</strong></div></div></article>)}</div></>:<section className="demo-card"><div className="demo-card-head"><h2>{title}</h2><span className="demo-pill">SAMPLE RECORDS</span></div>{items.length?items.map((x,i)=><div className="demo-record"><span className="demo-avatar">{x[0].split(' ').map(y=>y[0]).join('').slice(0,2)}</span><div><b>{x[0]}</b><small>{x[1]} · {x[2]}</small></div>{active==='applications'?<select value={statuses[x[0]]} onChange={e=>setStatuses({...statuses,[x[0]]:e.target.value})}><option>New</option><option>In review</option><option>Selected</option><option>Not selected</option></select>:<em>{x[3]||'Active'}</em>}</div>):<p className="demo-note">Sample {title.toLowerCase()} records can be shown here during the demonstration.</p>}</section>}{showCreate&&<div className="demo-modal"><div><button className="demo-close" onClick={()=>setShowCreate(false)}>×</button><span className="demo-kicker">DEMO INTERACTION</span><h2>Create incubation program</h2><p>This preview demonstrates the program creation entry point. No data will be saved.</p><label>Program name<input defaultValue="Founder Launchpad Demo"/></label><label>Focus domain<select defaultValue="AI & DeepTech"><option>AI & DeepTech</option><option>AgriTech</option><option>HealthTech</option></select></label><button className="demo-primary" onClick={()=>setShowCreate(false)}>Close preview</button></div></div>}</main><footer className="demo-footer">Startup SetuAI · Incubator workspace <span>Sample data only · Not stored in PostgreSQL</span></footer></div>
}

function PublicHome({onLogin,onRegister,onDemo}){
 const [publicSection,setPublicSection]=useState('home');
 const openSection=section=>{
  setPublicSection(section);
  window.scrollTo({top:0,behavior:'smooth'});
 };
 return (
  <div className="public-home">
   <header className="public-nav">
    <a className="public-brand" href="#home" onClick={e=>{e.preventDefault();openSection('home')}}>
     <img className="brand-logo-image public-logo-image" src="/logo.webp" alt="PRAGYAN AI - Grow with Gyan"/>
    </a>
    <nav>
     <button className={publicSection==='home'?'active':''} onClick={()=>openSection('home')}>Home</button>
     <button className={publicSection==='platform'?'active':''} onClick={()=>openSection('platform')}>Platform</button>
     <button className={publicSection==='ecosystem'?'active':''} onClick={()=>openSection('ecosystem')}>Ecosystem</button>
     <button className={publicSection==='impact'?'active':''} onClick={()=>openSection('impact')}>Impact</button>
    </nav>
    <div className="public-nav-actions">
     <button className="public-login" onClick={onLogin}>Log in</button>
     <button className="btn primary" onClick={onRegister}>Register incubator <ArrowUpRight size={15}/></button>
    </div>
   </header>
   <main id="home">
    {publicSection==='home' && (
     <>
      <section className="public-hero">
       <div className="public-hero-copy">
        <span className="public-eyebrow"><i/> THE INCUBATOR MANAGEMENT PLATFORM</span>
        <h1 className="public-hero-headline"><span className="headline-marquee"><span className="headline-marquee-track"><span>Turn startup potential into real-world impact.</span></span></span></h1>
        <p>One connected workspace to manage incubation programs, discover promising founders, support startups, and grow your innovation ecosystem.</p>
        <div className="public-trust">
         <span><CheckCircle2 size={15}/> Programs & cohorts</span>
         <span><CheckCircle2 size={15}/> Startup portfolio</span>
         <span><CheckCircle2 size={15}/> Mentor network</span>
        </div>
       </div>
       <a className="public-campus-visual" href="#incubator-overview" aria-label="Explore the incubator overview">
        <div className="campus-sunlight"/>
        <div className="campus-building">
         <div className="campus-roof"><span>STARTUP INCUBATOR</span></div>
         <div className="campus-glass"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
         <div className="campus-entry"><b>INNOVATION</b><small>IDEAS • PEOPLE • IMPACT</small></div>
        </div>
        <div className="campus-tree tree-left"/>
        <div className="campus-tree tree-right"/>
        <div className="campus-path"/>
        <div className="campus-float campus-float-one"><span>✦</span><div><b>Ideas grow here</b><small>From concept to venture</small></div></div>
        <div className="campus-float campus-float-two"><span>↗</span><div><b>Built for founders</b><small>Programs · Mentors · Growth</small></div></div>
       </a>
       <div className="hero-orb orb-one"/>
       <div className="hero-orb orb-two"/>
      </section>
      <section className="public-overview" id="incubator-overview">
       <div className="overview-heading">
        <span className="public-eyebrow"><i/> INCUBATOR OVERVIEW</span>
        <h2>Your ecosystem at a glance</h2>
        <p>A clear view of the work happening across your incubation journey.</p>
       </div>
       <div className="overview-metrics">
        <article className="metric-blue"><span>01</span><small>Active programs</small><strong>00</strong><em>Across key domains</em></article>
        <article className="metric-violet"><span>02</span><small>Startup applications</small><strong>00</strong><em>From emerging founders</em></article>
        <article className="metric-orange"><span>03</span><small>Portfolio startups</small><strong>00</strong><em>Selected for support</em></article>
        <article className="metric-green"><span>04</span><small>Mentor network</small><strong>00</strong><em>People supporting founders</em></article>
       </div>
      </section>
     </>
    )}
    {publicSection==='platform' && (
     <section className="public-features public-single-section">
      <div className="public-section-heading"><span className="public-eyebrow">BUILT FOR INCUBATORS</span><h2>Everything your incubator needs, in one place.</h2><p>Manage daily operations and support startups through every stage.</p></div>
      <div className="public-feature-grid">
       <article><span className="feature-icon violet"><Rocket size={21}/></span><h3>Programs & cohorts</h3><p>Create programs, publish opportunities and manage each cohort from one workspace.</p></article>
       <article><span className="feature-icon blue"><ClipboardList size={21}/></span><h3>Application management</h3><p>Review applications, evaluate founders and manage startup selection.</p></article>
       <article><span className="feature-icon green"><Users size={21}/></span><h3>Startup support</h3><p>Organise onboarding, mentor connections, sessions and startup progress.</p></article>
       <article><span className="feature-icon orange"><ChartNoAxesCombined size={21}/></span><h3>Insights & outcomes</h3><p>Track funding, traction, program performance and portfolio outcomes.</p></article>
      </div>
     </section>
    )}
    {publicSection==='ecosystem' && (
     <section className="public-ecosystem public-single-section">
      <div><span className="public-eyebrow">GROW TOGETHER</span><h2>Bring your startup ecosystem together.</h2><p>Build stronger connections between founders, mentors, investors and ecosystem partners with a shared incubator workspace.</p><button className="btn primary" onClick={onRegister}>Register your incubator <ArrowUpRight size={15}/></button></div>
      <div className="ecosystem-pills"><span><Rocket/> Startups</span><span><GraduationCap/> Mentors</span><span><Wallet/> Investors</span><span><Handshake/> Partners</span><span><CalendarDays/> Sessions</span></div>
     </section>
    )}
    {publicSection==='impact' && (
     <section className="public-metrics public-single-section">
      <div><strong>One workspace</strong><span>For the complete incubation journey</span></div>
      <div><strong>Connected ecosystem</strong><span>Founders, mentors and investors</span></div>
      <div><strong>Clear progress</strong><span>Track outcomes and startup growth</span></div>
     </section>
    )}
   </main>
   <footer className="public-footer"><span>Incubator management, connected.</span></footer>
  </div>
 );
}

function AuthPage({mode,setMode,onSuccess,onBack}){
 const [showPassword,setShowPassword]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[loading,setLoading]=useState(false);
 const [forgotStep,setForgotStep]=useState(0),[resetEmail,setResetEmail]=useState(''),[otp,setOtp]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmNewPassword,setConfirmNewPassword]=useState('');
 const [captchaAnswer,setCaptchaAnswer]=useState(''),[captchaType,setCaptchaType]=useState('math'),[captchaFirst,setCaptchaFirst]=useState(3),[captchaSecond,setCaptchaSecond]=useState(4),[captchaLetters,setCaptchaLetters]=useState('K7M2Q'),[captchaLetterAnswer,setCaptchaLetterAnswer]=useState('');
 const refreshCaptcha=()=>{const type=Math.random()<0.5?'math':'letters';setCaptchaType(type);if(type==='math'){setCaptchaFirst(Math.floor(Math.random()*9)+1);setCaptchaSecond(Math.floor(Math.random()*9)+1);}else{const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';setCaptchaLetters(Array.from({length:5},()=>chars[Math.floor(Math.random()*chars.length)]).join(''));}setCaptchaAnswer('');setCaptchaLetterAnswer('');setError('');};
 useEffect(()=>{refreshCaptcha();},[]);
 const register=mode==='register';
 const requestOtp=async e=>{e.preventDefault();setError('');setNotice('');setLoading(true);try{const r=await fetch(`${API_BASE_URL}/auth/forgot-password`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:resetEmail.trim()})});const d=await r.json();if(!r.ok)throw Error(d.detail||'Could not send the verification code.');setForgotStep(1);setNotice(d.message||'If this email is registered, a verification code has been sent.');}catch(err){setError(err.message||'Unable to connect to the server.');}finally{setLoading(false);}};
 const resetPassword=async e=>{e.preventDefault();setError('');if(newPassword!==confirmNewPassword){setError('Passwords do not match.');return;}if(newPassword.length<8||!/[A-Z]/.test(newPassword)||!/[a-z]/.test(newPassword)||!/[0-9]/.test(newPassword)){setError('Use at least 8 characters with uppercase, lowercase and a number.');return;}setLoading(true);try{const r=await fetch(`${API_BASE_URL}/auth/reset-password`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:resetEmail.trim(),otp:otp.trim(),new_password:newPassword})});const d=await r.json();if(!r.ok)throw Error(d.detail||'Could not reset your password.');setForgotStep(0);setMode('login');setNotice('Password reset successfully. You can now log in.');setOtp('');setNewPassword('');setConfirmNewPassword('');}catch(err){setError(err.message||'Unable to reset your password.');}finally{setLoading(false);}};
 const submit=async e=>{e.preventDefault();setError('');setNotice('');const form=new FormData(e.currentTarget);if(!register&&(captchaType==='math'?Number(captchaAnswer)!==captchaFirst+captchaSecond:captchaLetterAnswer.trim().toUpperCase()!==captchaLetters)){setError('Please solve the CAPTCHA correctly.');refreshCaptcha();return;}if(register&&form.get('password')!==form.get('confirm_password')){setError('Passwords do not match.');return;}setLoading(true);const payload=register?{email:form.get('email'),phone:form.get('phone'),password:form.get('password'),full_name:form.get('full_name')}:{identifier:form.get('login_identifier'),password:form.get('login_password')};try{const r=await fetch(`${API_BASE_URL}${register?'/auth/register':'/auth/login'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const d=await r.json();if(!r.ok)throw Error(d.detail||'Authentication failed.');let tokenData=d;if(register){const lr=await fetch(`${API_BASE_URL}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifier:payload.email,password:payload.password})});tokenData=await lr.json();if(!lr.ok)throw Error(tokenData.detail||'Registration succeeded. Please log in.');}sessionStorage.setItem('access_token',tokenData.access_token);const me=await fetch(`${API_BASE_URL}/auth/me`,{headers:{'Authorization':`Bearer ${tokenData.access_token}`}});onSuccess(me.ok?await me.json():null);}catch(err){setError(err.message||'Unable to connect to the server.');}finally{setLoading(false);}};
 return <div className="auth-shell"><div className="auth-left"><div className="auth-brand"><img className="brand-logo-image auth-logo-image" src="/logo.webp" alt="PRAGYAN AI - Grow with Gyan"/></div><div className="auth-story"><span className="auth-kicker">THE INCUBATOR WORKSPACE</span><h1>Build the next generation of <em>startups.</em></h1><p>One workspace to run your programs, support founders, connect mentors and track startup growth.</p><div className="auth-feature-list"><div><CheckCircle2 size={17}/> Manage incubation programs and cohorts</div><div><CheckCircle2 size={17}/> Review applications and select startups</div><div><CheckCircle2 size={17}/> Connect mentors, investors and partners</div></div></div><div className="auth-left-foot">A connected ecosystem for ambitious founders.</div></div><div className="auth-right"><div className="auth-card"><button className="auth-back" onClick={onBack}><ChevronLeft size={14}/> Back to overview</button><div className="auth-mobile-brand"><img className="brand-logo-image auth-mobile-logo-image" src="/logo.webp" alt="PRAGYAN AI - Grow with Gyan"/></div><div className="auth-heading"><span className="eyebrow"><i/> INCUBATOR PORTAL</span><h2>{forgotStep?'Reset your password':register?'Register your incubator':'Welcome back'}</h2><p>{forgotStep?'Verify your email and choose a new password.':register?'Create an account to set up your incubator workspace.':'Sign in to continue to your incubator workspace.'}</p></div>{!forgotStep&&<div className="auth-tabs"><button className={!register?'active':''} onClick={()=>setMode('login')}>Log in</button><button className={register?'active':''} onClick={()=>setMode('register')}>Register</button></div>}
 {forgotStep===2?<form className="auth-form" onSubmit={requestOtp}><div className="field"><label>Registered email address *</label><input type="email" required value={resetEmail} onChange={e=>setResetEmail(e.target.value)} placeholder="Enter your registered email"/></div>{error&&<p className="auth-error">{error}</p>}<button className="btn primary auth-submit" type="submit" disabled={loading}>{loading?'Sending...':'Send verification code'} <ArrowUpRight size={16}/></button><button type="button" className="auth-forgot-link" onClick={()=>{setForgotStep(0);setError('');}}>Back to login</button></form>:forgotStep===1?<form className="auth-form" onSubmit={resetPassword}><p className="auth-success">{notice||'Enter the 6-digit code sent to your email.'}</p><div className="field"><label>Verification code *</label><input required inputMode="numeric" maxLength="6" pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="Enter 6-digit email code"/></div><div className="field"><label>New password *</label><input required minLength="8" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="Create a new password"/></div><div className="field"><label>Confirm new password *</label><input required minLength="8" type="password" value={confirmNewPassword} onChange={e=>setConfirmNewPassword(e.target.value)} placeholder="Enter password again"/></div>{error&&<p className="auth-error">{error}</p>}<button className="btn primary auth-submit" type="submit" disabled={loading}>{loading?'Updating...':'Reset password'} <ArrowUpRight size={16}/></button><button type="button" className="auth-forgot-link" onClick={()=>{setForgotStep(2);setError('');}}>Change email / resend code</button></form>:<form key={register?'register-form':'login-form'} onSubmit={submit} className="auth-form" autoComplete="on">{register&&<><div className="field"><label>Incubator name *</label><input name="incubator_name" required placeholder="Enter registered incubator name"/></div><div className="field"><label>Contact person *</label><input name="full_name" required placeholder="Full name"/></div></>}{register?<div className="field"><label>Official email address *</label><input name="email" required type="email" autoComplete="email" autoCorrect="off" spellCheck="false" placeholder="name@incubator.org"/></div>:<div className="field"><label>Email address or phone number *</label><input name="login_identifier" required type="text" autoComplete="username" autoCorrect="off" spellCheck="false" readOnly onFocus={e=>{e.currentTarget.removeAttribute('readonly');e.currentTarget.form?.querySelector('[name="login_password"]')?.removeAttribute('readonly');}} placeholder="Enter email or phone number"/></div>}{register&&<div className="field"><label>Phone number *</label><input name="phone" required type="tel" pattern="[0-9+() -]{8,18}" placeholder="Enter contact number"/></div>}<div className="field"><label>Password *</label><div className="password-field"><input name={register?'password':'login_password'} required minLength="8" autoComplete={register?'new-password':'current-password'} readOnly={!register} onFocus={e=>{if(!register)e.currentTarget.removeAttribute('readonly');}} pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}" title="Use at least 8 characters, including one uppercase letter and one special character." type={showPassword?'text':'password'} placeholder="Enter password"/><button type="button" onClick={()=>setShowPassword(!showPassword)}>{showPassword?'Hide':'Show'}</button></div>{register&&<small className="password-policy">Minimum 8 characters, at least one uppercase letter (A-Z) and one special character. Lowercase letters and numbers are optional.</small>}</div>{register&&<div className="field"><label>Confirm password *</label><input name="confirm_password" required minLength="8" type="password" placeholder="Enter password again" autoComplete="new-password"/></div>}{register&&<label className="auth-terms"><input type="checkbox" required/> <span>I agree to the terms of use and privacy policy.</span></label>}{!register&&<><div className="field auth-captcha"><label>CAPTCHA verification *</label><div className="captcha-row"><div className="captcha-question">{captchaType==='math'?<>Solve: {captchaFirst} + {captchaSecond} = ?</>:<><strong className="captcha-code">{captchaLetters}</strong></>}</div><button type="button" className="captcha-refresh" onClick={refreshCaptcha} aria-label="Refresh CAPTCHA" title="Refresh CAPTCHA"><RefreshCw size={13}/> Refresh</button></div>{captchaType==='math'?<input type="number" inputMode="numeric" value={captchaAnswer} onChange={e=>setCaptchaAnswer(e.target.value)} placeholder="Enter the answer" required/>:<input type="text" autoComplete="off" value={captchaLetterAnswer} onChange={e=>setCaptchaLetterAnswer(e.target.value)} placeholder="Type the letters shown" required/>}</div><button type="button" className="auth-forgot-link" onClick={()=>{setForgotStep(2);setResetEmail('');setError('');setNotice('');}}>Forgot password?</button></>}{error&&<p className="auth-error">{error}</p>}{notice&&<p className="auth-success">{notice}</p>}<button className="btn primary auth-submit" type="submit" disabled={loading}>{loading?'Please wait...':register?'Create incubator account':'Log in to workspace'} <ArrowUpRight size={16}/></button></form>}
 <div className="auth-switch">{!forgotStep?(register?'Already have an account?':'New to Startup SetuAI?'):''} {!forgotStep&&<button onClick={()=>setMode(register?'login':'register')}>{register?'Log in':'Register your incubator'}</button>}</div><p className="auth-note">Secure access for incubator administrators</p></div></div></div>
}
function Dashboard({filtered,apps,setStatus,setActive,notify,openModal}){
 return <div className="page-content">
  <section className="welcome-row"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>Welcome to your incubator <span>✦</span></h1><p>Here’s what’s happening across your incubator today.</p></div><div className="welcome-actions"><button className="btn secondary" onClick={()=>notify('Report export will be available soon.')}><FileText size={16}/> Export report</button><button className="btn primary" onClick={openModal}><Plus size={17}/> Create program</button></div></section>
  <section className="stats-grid"><Stat title="Active programs" value="0" note="No records yet" icon={Rocket} tone="violet"/><Stat title="Applications received" value="0" note="No records yet" icon={ClipboardList} tone="blue"/><Stat title="Selected startups" value="0" note="No records yet" icon={BriefcaseBusiness} tone="green"/><Stat title="Mentors onboarded" value="0" note="No records yet" icon={Users} tone="orange"/></section>
  <section className="content-grid"><div className="panel"><div className="panel-heading"><div><h2>Program performance</h2><p>Application activity across your programs</p></div></div><div className="empty-dashboard-state">No performance data available yet.</div></div>
   <div className="panel"><div className="panel-heading"><div><h2>Active programs</h2><p>Your running cohorts will appear here</p></div><button className="text-link" onClick={()=>setActive('programs')}>View all <ArrowUpRight size={14}/></button></div><div className="empty-dashboard-state">No programs added yet.</div><button className="add-row" onClick={openModal}><Plus size={16}/> Create a program</button></div>
  </section>
  <section className="bottom-grid"><div className="panel"><div className="panel-heading"><div><h2>Things to take care of</h2><p>A few items need your attention</p></div></div><div className="empty-dashboard-state">No pending tasks yet.</div></div><div className="panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Shortcuts to common tasks</p></div></div><div className="quick-grid"><Quick icon={Rocket} title="New program" onClick={openModal}/><Quick icon={UserRoundCheck} title="Add mentor" onClick={()=>setActive('mentors')}/><Quick icon={CalendarDays} title="Schedule session" onClick={()=>setActive('sessions')}/><Quick icon={Target} title="Track funding" onClick={()=>setActive('funding')}/></div></div></section>
  <footer className="footer"><span>© 2026 Startup SetuAI</span><span>Incubator management workspace</span></footer>
 </div>
}
function Stat({title,value,note,icon:Icon,tone}){return <div className="stat-card"><div className="stat-top"><span>{title}</span><i className={tone}><Icon size={18}/></i></div><strong>{value}</strong><small>{note}</small></div>}
function Program({name,cohort,progress,color,end}){return <div className="program-row"><div className="program-top"><div><strong>{name}</strong><small>{cohort}</small></div><MoreHorizontal size={17}/></div><div className="progress"><i className={color} style={{width:progress+'%'}}/></div><div className="progress-meta"><span>{progress}% completed</span><span>Ends {end}</span></div></div>}
function Task({title,detail,action,onClick,tone}){return <div className="task-row"><i className={tone}><CircleAlert size={16}/></i><div><strong>{title}</strong><small>{detail}</small></div><button onClick={onClick}>{action} <ArrowUpRight size={13}/></button></div>}
function Quick({icon:Icon,title,onClick}){return <button className="quick-action" onClick={onClick}><Icon size={19}/><strong>{title}</strong><ArrowUpRight size={14}/></button>}

function ModulePage({active,title,onNotify,onCreate,onEdit,onDelete,programs=[],profileSection='basic',programSection='highlights',cohortSection='applications',portfolioSection='overview'}){
 const [tab,setTab]=useState('All');const [search,setSearch]=useState('');
 const descriptions={
 pitch:'Share your startup idea and submit a pitch for incubation support.',
 schemes:'Explore funding schemes and connect eligible startups with the right support.',
 profile:'Manage the incubator identity, history, focus domains and key people.',
 programs:'Create incubation programs, configure application forms and manage cohorts.',
 applications:'Review startup applications, evaluate candidates and update selection status.',
 startups:'Manage selected startups, cohorts and portfolio information.',
 onboarding:'Track onboarding guidelines, templates, signed files and pending documents.',
 mentors:'Build your mentor network and allocate experts to startups.',
 investors:'Maintain investor relationships, meetings and follow-ups.',
 partners:'Manage ecosystem partners, institutions and collaborators.',
 sessions:'Plan mentor sessions, investor connects and pitch events.',
 funding:'Record funding rounds, grants, revenue and startup traction.',
 reports:'Review program performance, startup progress and portfolio outcomes.',
 settings:'Manage incubator workspace preferences.'
 };
 const datasets={
 schemes:[],
 programs:[],
 applications:[],
 mentors:[]
 };
 if(active==='programs') return <ProgramsPage onNotify={onNotify} onCreate={onCreate} onEdit={onEdit} onDelete={onDelete} programs={programs} initialSection={programSection}/>;
 if(active==='applications') return <CohortApplicationPage onNotify={onNotify} initialTab={cohortSection}/>;
 const rows=datasets[active]||[];
 const tabs=['All',...(active==='programs'?['Published','Draft']:active==='applications'?['New','In review','Shortlisted']:active==='mentors'?['Active','Available']:[])];
 const visible=rows.filter(r=>`${r.name} ${r.category}`.toLowerCase().includes(search.toLowerCase())&&(tab==='All'||r.status===tab));
 const profile=active==='profile';
 if(active==='schemes') return <SchemeDirectory/>;
 if(active==='partners') return <PartnersPage/>;
 if(active==='pitch') return <PitchToUs onNotify={onNotify}/>;
 if(active==='startups') return <PortfolioPage initialSection={portfolioSection} programs={programs}/>;
 return <div className="page-content module-page"><section className="module-heading"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>{title}</h1><p>{descriptions[active]||descriptions.settings}</p></div>{['programs','mentors'].includes(active)&&<button className="btn primary" onClick={onCreate}><Plus size={16}/>{active==='programs'?'Create program':'Add mentor'}</button>}</section>
 {profile?<ProfilePanel onNotify={onNotify} initialSection={profileSection}/>:<div className="panel module-list"><div className="module-toolbar"><div className="tabs">{tabs.map(t=><button key={t} className={tab===t?'selected':''} onClick={()=>setTab(t)}>{t}</button>)}</div><label className="search-box module-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={'Search '+title.toLowerCase()+'...'}/></label></div>{rows.length?<div className="table-scroll"><table><thead><tr><th>NAME</th><th>DETAILS</th><th>ACTIVITY</th><th>STATUS</th><th/></tr></thead><tbody>{visible.map(r=><tr key={r.name}><td><div className="startup-cell"><div className={'startup-logo '+r.color}>{r.initials}</div><div><strong>{r.name}</strong><small>{r.category}</small></div></div></td><td>{r.detail}</td><td>{r.date}</td><td><span className={'status '+slug(r.status)}>{r.status}</span></td><td><button className="icon-btn small" onClick={()=>onNotify('Opening '+r.name+'.')}><Eye size={16}/></button></td></tr>)}</tbody></table>{!visible.length&&<div className="empty-state">No matching records.</div>}</div>:<div className="empty-module"><div className="empty-icon"><FolderKanban size={25}/></div><h3>Your {title.toLowerCase()} will appear here</h3><p>Start adding records to manage this part of your incubator journey.</p><button className="btn primary" onClick={onCreate}><Plus size={16}/> Get started</button></div>}</div>}
 </div>
}





function SchemeDirectory(){
 const schemes=[
  {id:'prayas',name:'NIDHI PRAYAS 2.0',department:'Department of Science & Technology (DST)',stage:'Idea to prototype',type:'Prototype grant',amount:'Up to ₹20 lakh (PRAYAS Centre) / ₹40 lakh (Advanced PRAYAS Centre)',status:'Apply through participating centres when calls are open',summary:'Supports innovators in turning technology-based ideas into working prototypes, with access to prototyping facilities and incubation support.',eligibility:['Individual innovators and eligible early-stage startups with technology-based ideas.','For a recognised startup: incorporated in India, not more than five years old, and annual turnover not above ₹1 crore, as described in the 2026 scheme playbook.','The proposal should focus on developing a tangible prototype.'],support:['Level 1 PRAYAS Centres: grant support up to ₹20 lakh per innovator/startup.','Level 2 Advanced PRAYAS Centres: grant support up to ₹40 lakh per innovator/startup.','Access to prototyping facilities and centre-led support.'],apply:['Identify a participating PRAYAS Centre or Advanced PRAYAS Centre relevant to your technology.','Check that centre’s current call, eligibility rules and submission dates.','Submit the proposal and supporting documents using the centre’s stated process.'],documents:['Founder/innovator identity and contact details','Startup incorporation and DPIIT recognition documents, if applicable','Problem statement, innovation description and prototype plan','Technical and commercial feasibility, milestones and budget'],url:'https://nidhi-prayas.org/',source:'DST NIDHI PRAYAS 2.0 / Startup India Government Schemes Playbook (2026)',note:'Funding is competitive and routed through participating centres. The centre’s current call and official guidelines control.'},
  {id:'ssp',name:'NIDHI Seed Support Program (NIDHI-SSP)',department:'Department of Science & Technology (DST)',stage:'Early stage to commercialisation',type:'Seed support through incubators',amount:'Up to ₹1 crore per eligible startup',status:'Apply to a supported incubator when it announces a call',summary:'Provides seed support through approved incubators to help promising startups bridge the gap between technology development and commercialisation.',eligibility:['Innovators and startups should approach a Startup Incubator or Technology Business Incubator supported under NIDHI-SSP.','The incubator assesses the startup and its proposal under the programme guidelines.','The support is intended for promising ideas, innovations and technologies with a path to market.'],support:['Up to ₹1 crore support may be provided to a deserving startup.','Funding is routed through the participating incubator and subject to its process, availability and approval.'],apply:['Review the official NIDHI-SSP information and list of supported incubators.','Contact a relevant incubator and check its open application calls.','Submit the proposal directly to the incubator following its instructions.'],documents:['Founder and company details','Incorporation and DPIIT recognition documents, if applicable','Business plan and technology/product description','Use-of-funds plan, milestones and financial projections'],url:'https://nidhi.dst.gov.in/nidhissp/',source:'Department of Science & Technology, NIDHI-SSP official page',note:'The ₹1 crore figure is a maximum programme support limit, not an assured grant. Incubator calls and evaluation determine actual support.'},
  {id:'sisfs',name:'Startup India Seed Fund Scheme (SISFS)',department:'DPIIT, Ministry of Commerce & Industry',stage:'Proof of concept to market entry',type:'Grant and debt/convertible instruments',amount:'Up to ₹20 lakh grant + up to ₹50 lakh investment',status:'Startup application deadline passed: 31 May 2026',summary:'Seed assistance for proof of concept, prototype development, product trials, market entry and commercialisation, disbursed through selected incubators.',eligibility:['DPIIT-recognised startup incorporated not more than two years before the application date.','Technology should be used in the core product/service, business model, distribution or methodology.','Business idea should show market fit, viable commercialisation and scalability.','Indian promoter shareholding should be at least 51%; other scheme conditions and prior government support limits apply.'],support:['Grant up to ₹20 lakh for proof-of-concept validation, prototype development or product trials.','Investment up to ₹50 lakh through debt, convertible debentures or debt-linked instruments for market entry, commercialisation or scaling.'],apply:['The official portal states that the startup application deadline was 31 May 2026.','The portal says disbursements are ongoing; this does not mean new startup applications are open.','Check official notices for any future extension or new application window.'],documents:['DPIIT recognition certificate and incorporation proof','Founder/shareholding details','Pitch deck and product/technology description','Prototype, validation and market evidence','Milestone-based use-of-funds plan and financial information'],url:'https://seedfund.startupindia.gov.in/',source:'Official Startup India Seed Fund portal, FAQ and 2026 scheme playbook',note:'Applications closed on 31 May 2026 according to the official portal. Do not display this as currently open unless a new official notice changes the status.'},
  {id:'cgss',name:'Credit Guarantee Scheme for Startups (CGSS)',department:'DPIIT, Ministry of Commerce & Industry',stage:'Debt finance / growth',type:'Credit guarantee, not a direct grant',amount:'Guarantee cover up to ₹20 crore per borrower',status:'Approach an eligible lending institution',summary:'Facilitates collateral-free debt funding to eligible startups by providing a government-backed guarantee to participating lenders. The loan is from the lender, not a grant paid directly by government.',eligibility:['DPIIT-recognised startups meeting the scheme and lender requirements.','The borrower must apply through a participating Member Institution or eligible lender.','The lender evaluates creditworthiness, repayment capacity and the proposed use of funds.'],support:['Credit guarantee cover for eligible loans, with the per-borrower ceiling expanded to ₹20 crore in FY 2025–26.','The guarantee reduces lender risk; it does not waive the startup’s repayment obligation.','Concessional guarantee fee provisions may apply to specified sectors under current rules.'],apply:['Contact a bank or financial institution participating in CGSS.','Ask the lender to assess the proposal under the Credit Guarantee Scheme for Startups.','Complete the lender’s due diligence and loan documentation.'],documents:['DPIIT recognition and incorporation documents','Business plan, financial statements and cash-flow projections','Bank statements and existing loan details','Promoter KYC and details of the proposed loan utilisation'],url:'https://www.startupindia.gov.in/',source:'Press Information Bureau, Government of India, 2026 update on CGSS',note:'This is a loan guarantee mechanism, not free funding. Final loan terms and eligibility are decided by the lending institution under the scheme.'},
  {id:'mudra',name:'Pradhan Mantri Mudra Yojana (PMMY)',department:'Department of Financial Services, Ministry of Finance',stage:'Micro and small business',type:'Collateral-free business loan',amount:'Up to ₹20 lakh under Tarun Plus',status:'Apply through participating banks, NBFCs or MFIs',summary:'Provides institutional credit to eligible micro and small non-corporate, non-farm businesses for income-generating activities.',eligibility:['Eligible micro and small business owners in manufacturing, trading, services and specified agriculture-allied activities.','Tarun Plus is for borrowers who have successfully repaid a previous Tarun loan.','The lender assesses the applicant, business activity and repayment capacity.'],support:['Shishu: loans up to ₹50,000.','Kishor: above ₹50,000 and up to ₹5 lakh.','Tarun: above ₹5 lakh and up to ₹10 lakh.','Tarun Plus: above ₹10 lakh and up to ₹20 lakh for eligible borrowers who have repaid a Tarun loan.'],apply:['Choose a participating bank, NBFC or microfinance institution.','Discuss the suitable MUDRA loan category for the business.','Submit the lender’s application and supporting documents for assessment.'],documents:['Applicant KYC and address proof','Business proof and business activity details','Bank statements and available financial records','Quotation or working-capital estimate, as requested by the lender'],url:'https://www.mudra.org.in/',source:'Government of India / Press Information Bureau, PMMY scheme details',note:'MUDRA is a repayable loan, not a grant. Loan approval, amount and terms depend on lender assessment.'}
 ];

 const extraDetails={
  prayas:{
   focus:['Technology-based ideas converted into working prototypes.','Indigenous product innovation and deep-tech prototypes.','PRAYAS 2.0 also targets real-world validation and technology solutions to public-sector problem statements.'],
   preferences:['PRAYAS Centres support technology-based innovations.','Advanced PRAYAS Centres focus on deep-tech and advanced prototypes.','Selection is competitive and depends on the centre call and technical evaluation.'],
   duration:['Project duration: up to 15 months from first tranche under the 2026 PRAYAS 2.0 guidelines.','Extension: up to 6 additional months may be considered through the prescribed review process.','Application window: depends on the participating centre call.'],
   partners:['Department of Science and Technology (DST), Government of India.','Society for Innovation and Entrepreneurship (SINE), IIT Bombay, serving as Programme Management Unit.','Participating PRAYAS Centres and Advanced PRAYAS Centres.'],
   stories:['The official NIDHI site links programme information and participating-centre ecosystem; scheme-level named beneficiary stories are not listed in the source used here.']
  },
  ssp:{
   focus:['Seed-stage support for promising innovations and technology-based startups.','Bridge support to help startups move toward market launch and growth.'],
   preferences:['Innovators, entrepreneurs, students, researchers and startups may approach supported incubators.','The incubator evaluates the proposal under NIDHI-SSP guidelines and its own announced call.'],
   duration:['No single standard startup project or repayment duration is stated on the official NIDHI-SSP overview page.','Incubator application calls are periodic; check the selected incubator for its current window.'],
   partners:['Department of Science and Technology (DST).','DST-supported Startup Incubators and Technology Business Incubators (TBIs).'],
   stories:['The official NIDHI-SSP page publishes a compendium titled “75 Promising Startups”; individual success outcomes should be checked in that compendium.']
  },
  sisfs:{
   focus:['Proof-of-concept validation, prototype development and product trials.','Market entry, commercialisation and scaling.'],
   preferences:['DPIIT-recognised startup incorporated not more than 2 years before application.','Technology should be central to the product, service, business model, distribution or methodology.','Preference sectors include social impact, waste and water management, financial inclusion, education, agriculture, food processing, biotechnology, healthcare, energy, mobility, defence, space, railways, oil and gas, and textiles.'],
   duration:['Startup application deadline shown on the official portal: 31 May 2026; the window is closed as of 26 December 2026 unless a new official notice is issued.','Grant support is released in milestone-based instalments.','Debt/convertible instrument tenure: set at sanction and not more than 60 months; moratorium up to 12 months may be provided.','Incubators are required to utilise the allocated fund within 3 years of receiving the first instalment.'],
   partners:['DPIIT, Ministry of Commerce and Industry.','Eligible government-supported and non-government-supported incubators selected under SISFS.'],
   stories:['The official SISFS portal provides programme information and beneficiary/incubator processes; a verified named success-story list was not available in the official pages consulted.']
  },
  cgss:{
   focus:['Facilitating debt finance for DPIIT-recognised startups.','Reducing lender risk through a government-backed credit guarantee; this is not a direct grant.'],
   preferences:['DPIIT-recognised startups meeting scheme conditions.','Applications are assessed by participating Member Institutions/lenders, including creditworthiness and repayment capacity.'],
   duration:['Loan tenure and repayment schedule are determined by the participating lender and the sanction terms.','No single universal repayment period is stated on the general Startup India scheme page.'],
   partners:['DPIIT, Ministry of Commerce and Industry.','Participating Member Institutions and eligible lending institutions.'],
   stories:['A consolidated official scheme-level success-story list was not found in the source consulted.']
  },
  mudra:{
   focus:['Income-generating micro and small business activities in manufacturing, trading and services.','Specified agriculture-allied activities eligible under PMMY.'],
   preferences:['Shishu, Kishor and Tarun categories are based on loan size.','Tarun Plus is for eligible borrowers who have successfully repaid a previous Tarun loan.','Final assessment depends on the participating lender and borrower repayment capacity.'],
   duration:['Repayment period is fixed by the bank, NBFC or MFI based on the loan, activity and cash flow.','There is no single universal PMMY repayment tenure applicable to every borrower.'],
   partners:['Department of Financial Services, Ministry of Finance.','Participating banks, Non-Banking Financial Companies (NBFCs) and Microfinance Institutions (MFIs).'],
   stories:['A verified named PMMY success-story list was not available in the official scheme source consulted.']
  }
 };
 const [query,setQuery]=useState('');
 const [selected,setSelected]=useState(null);
 const [filter,setFilter]=useState('All');
 const categories=['All','Grant','Loan','Seed support'];
 const filtered=schemes.filter(s=>(filter==='All'||(filter==='Grant'?s.type.toLowerCase().includes('grant'):filter==='Loan'?s.type.toLowerCase().includes('loan')||s.type.toLowerCase().includes('guarantee'):s.type.toLowerCase().includes('seed')))&&[s.name,s.department,s.stage,s.summary].join(' ').toLowerCase().includes(query.toLowerCase()));
 const item=schemes.find(s=>s.id===selected);
 return <div className="page-content module-page scheme-directory">
  <section className="module-heading"><div><div className="eyebrow"><i/> GOVERNMENT FUNDING DIRECTORY</div><h1>Startup Schemes</h1><p>Explore government grants, seed support and credit programmes. Check each scheme’s current application window before applying.</p></div></section>
  {item?<><button type="button" className="btn secondary small" onClick={()=>setSelected(null)} style={{marginBottom:16}}>← Back to all schemes</button><article className="panel" style={{padding:24}}>
   <div style={{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap',alignItems:'flex-start'}}><div><span className="eyebrow">{item.stage}</span><h2 style={{margin:'8px 0'}}>{item.name}</h2><p style={{color:'#667085'}}>{item.department}</p></div><span className="status" style={{padding:'8px 12px',borderRadius:20,background:'#eef4ff',color:'#2457a6'}}>{item.type}</span></div>
   <div style={{padding:16,background:'#f7f9fc',borderRadius:12,margin:'16px 0'}}><small style={{color:'#667085',fontWeight:700}}>MAXIMUM SUPPORT / FINANCING</small><h3 style={{margin:'6px 0'}}>{item.amount}</h3><p style={{margin:0,color:'#475467'}}>{item.summary}</p></div>
   <p><strong>Application status:</strong> {item.status}</p>
   {[[ 'Focus areas',extraDetails[item.id].focus],['Eligibility criteria',item.eligibility],['Eligibility preferences',extraDetails[item.id].preferences],['Benefits and assistance',item.support],['Duration and timelines',extraDetails[item.id].duration],['Success stories',extraDetails[item.id].stories],['Partners and implementing organisations',extraDetails[item.id].partners],['How to apply',item.apply],['Documents commonly requested',item.documents]].map(([heading,lines])=><section key={heading} style={{marginTop:22}}><h3>{heading}</h3><ul style={{paddingLeft:22,lineHeight:1.8,color:'#475467'}}>{lines.map(line=><li key={line}>{line}</li>)}</ul></section>)}

   <p style={{padding:14,background:'#fff8e8',borderRadius:10,color:'#805b16',lineHeight:1.6}}><strong>Important:</strong> {item.note}</p>
   <p style={{fontSize:12,color:'#667085'}}>Source: {item.source}</p><a className="btn primary" href={item.url} target="_blank" rel="noreferrer" style={{display:'inline-flex',textDecoration:'none',marginTop:8}}>Official scheme website <ArrowUpRight size={15}/></a>
  </article></>:<>
   <section className="panel" style={{padding:20,marginBottom:18}}><div style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap',justifyContent:'space-between'}}><div><h2 style={{margin:0}}>Find the right support</h2><p style={{margin:'6px 0 0',color:'#667085'}}>Five schemes with eligibility, support and application guidance.</p></div><strong>{schemes.length} schemes</strong></div><label className="search-box" style={{marginTop:16,maxWidth:520}}><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by scheme, department or stage..."/></label><div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:14}}>{categories.map(c=><button type="button" key={c} className={'btn small '+(filter===c?'primary':'secondary')} onClick={()=>setFilter(c)}>{c}</button>)}</div></section>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,300px),1fr))',gap:16}}>{filtered.map(s=><article className="panel" key={s.id} style={{padding:20,display:'flex',flexDirection:'column',gap:12}}><div><span className="eyebrow">{s.stage}</span><h3 style={{margin:'8px 0',lineHeight:1.35}}>{s.name}</h3><p style={{fontSize:13,color:'#667085',margin:0}}>{s.department}</p></div><p style={{color:'#475467',lineHeight:1.65,margin:0}}>{s.summary}</p><div style={{padding:12,background:'#f7f9fc',borderRadius:10}}><small style={{color:'#667085'}}>SUPPORT</small><strong style={{display:'block',marginTop:4}}>{s.amount}</strong></div><p style={{fontSize:12,color:'#667085',margin:0}}><strong>Status:</strong> {s.status}</p><button type="button" className="btn secondary" onClick={()=>setSelected(s.id)} style={{marginTop:'auto',alignSelf:'flex-start'}}><Eye size={15}/> View Details</button></article>)}</div>
   {!filtered.length&&<div className="panel" style={{padding:28,textAlign:'center',color:'#667085'}}>No schemes match your search.</div>}
  </>}
  <p style={{fontSize:12,color:'#667085',marginTop:18}}>Information is a guide, not an approval or funding promise. Scheme guidelines, calls, eligibility and deadlines can change. Always confirm on the official portal before applying. Documents listed are commonly requested, not a universal official checklist.</p>
 </div>;
}

function PartnersPage(){
 const categories=[
  {id:'government',title:'Government & Public Sector',note:'Public institutions and government initiatives',icon:Building2,tag:'PUBLIC IMPACT'},
  {id:'corporate',title:'Corporate & Industry',note:'Companies and industry collaborators',icon:BriefcaseBusiness,tag:'INDUSTRY'},
  {id:'healthcare',title:'Healthcare & Life Sciences',note:'Hospitals and healthcare organizations',icon:Target,tag:'HEALTH'},
  {id:'investment',title:'Investors & Funding',note:'Investment firms and funding networks',icon:Wallet,tag:'CAPITAL'},
  {id:'ecosystem',title:'Academic & Ecosystem',note:'Universities, incubators and innovation networks',icon:GraduationCap,tag:'KNOWLEDGE'},
  {id:'csr',title:'CSR & Community',note:'CSR programs and community organizations',icon:Users,tag:'COMMUNITY'}
 ];
 const [logos,setLogos]=useState(()=>{try{return JSON.parse(localStorage.getItem('startupsetu_partner_logos')||'{}')}catch{return {}}});
 const total=categories.reduce((sum,c)=>sum+(logos[c.id]||[]).length,0);
 const addLogos=(category,files)=>Array.from(files||[]).filter(file=>file.type.startsWith('image/')).forEach(file=>{
  const reader=new FileReader();
  reader.onload=()=>setLogos(current=>{const next={...current,[category]:[...(current[category]||[]),{name:file.name,src:reader.result}]};try{localStorage.setItem('startupsetu_partner_logos',JSON.stringify(next))}catch{}return next;});
  reader.readAsDataURL(file);
 });
 const removeLogo=(category,index)=>setLogos(current=>{const next={...current,[category]:(current[category]||[]).filter((_,i)=>i!==index)};try{localStorage.setItem('startupsetu_partner_logos',JSON.stringify(next))}catch{}return next;});
 return <div className="page-content module-page partners-page">
  <section className="partners-hero">
   <div className="partners-hero-copy"><span className="partners-kicker"><Sparkles size={13}/> ECOSYSTEM NETWORK</span><h1>Build stronger <em>partnerships.</em></h1><p>Bring the organizations behind your incubator together in one clear, organized space.</p><div className="partners-hero-meta"><span><Handshake size={15}/> Partner directory</span><span><CheckCircle2 size={15}/> Managed by your team</span></div></div>
   <div className="partners-hero-art"><div className="partners-orbit orbit-one"></div><div className="partners-orbit orbit-two"></div><div className="partners-art-core"><Handshake size={38}/></div><span className="orbit-node node-one"><Building2 size={18}/></span><span className="orbit-node node-two"><GraduationCap size={18}/></span><span className="orbit-node node-three"><Wallet size={18}/></span></div>
  </section>
  <div className="partners-section-heading"><div><span className="partners-kicker">DIRECTORY</span><h2>Explore partner categories</h2><p>Add logos to show the organizations supporting your incubator.</p></div></div>
  <div className="partner-category-list">{categories.map((category,index)=>{const Icon=category.icon;const items=logos[category.id]||[];return <section className={'partner-category partner-category-'+category.id} key={category.id}>
   <div className="partner-category-head"><div className="partner-category-title"><span className="partner-category-icon"><Icon size={20}/></span><div><span className="partner-category-tag">{category.tag}</span><h3>{category.title}</h3><p>{category.note}</p></div></div><div className="partner-category-actions"><span className="partner-item-count">{items.length} {items.length===1?'partner':'partners'}</span><label className="partner-upload"><Plus size={15}/> Upload logo<input type="file" accept="image/*" multiple onChange={e=>{addLogos(category.id,e.target.files);e.target.value=''}}/></label></div></div>
   <div className="partner-logo-grid">{items.map((logo,i)=><div className="partner-logo-card" key={logo.name+'-'+i}><div className="partner-logo-image"><img src={logo.src} alt={logo.name}/></div><div className="partner-logo-caption"><span title={logo.name}>{logo.name}</span><button type="button" onClick={()=>removeLogo(category.id,i)} aria-label={'Delete '+logo.name} title="Delete logo"><X size={15}/></button></div></div>)}
   {!items.length&&<label className="partner-empty-slot"><span className="partner-empty-icon"><Plus size={19}/></span><b>Add your first partner</b><small>Choose a logo image to display it here</small><input type="file" accept="image/*" multiple onChange={e=>{addLogos(category.id,e.target.files);e.target.value=''}}/></label>}</div>
  </section>})}</div>
 </div>
}


function CohortApplicationPage({onNotify,initialTab='create'}){
 const [tab,setTab]=useState(initialTab);
 useEffect(()=>setTab(initialTab),[initialTab]);
 const [cohorts,setCohorts]=useState([]),[cohortForm,setCohortForm]=useState({name:'',duration:'',vision:'',mission:''}),[selected,setSelected]=useState([]),[stageByName,setStageByName]=useState({}),[search,setSearch]=useState(''),[editing,setEditing]=useState(''),[profileNotes,setProfileNotes]=useState({});
 const [cohortsLoading,setCohortsLoading]=useState(true),[activeCohortId,setActiveCohortId]=useState(null);
 const token=sessionStorage.getItem('access_token');
 const stages=['Documentation','MOU Signing','Setup Process','Setup Checklist','Completed'],apps=initialApplications,selectedApps=apps.filter(a=>selected.includes(a.name)),stageOf=name=>stageByName[name]??0;
 const Empty=({title,detail})=><div className="cohort-empty"><FolderKanban size={24}/><strong>{title}</strong><p>{detail}</p></div>;
 const loadCohorts=async()=>{if(!token){setCohortsLoading(false);return;}try{const response=await fetch(`${API_BASE_URL}/cohorts`,{headers:{Authorization:`Bearer ${token}`}});const data=await response.json().catch(()=>[]);if(!response.ok)throw new Error(data.detail||'Could not load saved cohorts.');setCohorts(Array.isArray(data)?data:[]);}catch(error){onNotify(error.message||'Could not load saved cohorts.');}finally{setCohortsLoading(false);}};
 useEffect(()=>{loadCohorts();},[]);
 const createCohort=async e=>{e.preventDefault();if(!token){onNotify('Please log in again to create a cohort.');return;}try{const response=await fetch(`${API_BASE_URL}/cohorts`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(cohortForm)});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.detail||'Cohort could not be saved.');setCohorts(old=>[data,...old]);setCohortForm({name:'',duration:'',vision:'',mission:''});setActiveCohortId(data.id);onNotify('Cohort saved successfully.');setTab('view');}catch(error){onNotify(error.message||'Cohort could not be saved.');}};
 const tabs=[['applications','Applications',ClipboardList],['create','Create Cohort',Plus],['selected','Selected Startups',Users],['onboarding','Onboarding',Layers],['onboarded','Onboarded',CheckCircle2]];
 return <div className="page-content module-page cohort-workspace"><section className="module-heading"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>Cohort Application</h1><p>Review applications, create cohorts, select startups and track onboarding.</p></div><button type="button" className="btn secondary cohort-view-button" onClick={()=>{setTab('view');loadCohorts();}}><Eye size={16}/>View Cohorts</button></section>
 <div className="cohort-tabs" role="tablist">{tabs.map(([id,label,Icon])=><button key={id} role="tab" aria-selected={tab===id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</div>
 {tab==='applications'&&<section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Startup Applications</h2><p>Review applications and select startups for a cohort.</p></div><span className="cohort-count">{apps.length} applications</span></div><label className="search-box cohort-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search applications..."/></label><div className="table-scroll"><table><thead><tr><th>STARTUP</th><th>PROGRAM</th><th>RECEIVED</th><th>STATUS</th><th>SELECT</th></tr></thead><tbody>{apps.filter(a=>(a.name+' '+a.program).toLowerCase().includes(search.toLowerCase())).map(a=><tr key={a.name}><td><div className="startup-cell"><div className={'startup-logo '+a.color}>{a.initials}</div><div><strong>{a.name}</strong><small>{a.category}</small></div></div></td><td>{a.program}</td><td>{a.date}</td><td><span className={'status '+slug(a.status)}>{a.status}</span></td><td><button className={'btn small '+(selected.includes(a.name)?'secondary':'primary')} onClick={()=>setSelected(old=>old.includes(a.name)?old.filter(x=>x!==a.name):[...old,a.name])}>{selected.includes(a.name)?'Selected':'Select startup'}</button></td></tr>)}</tbody></table></div></section>}
  {tab==='view'&&<section className="panel cohort-panel">
   <div className="cohort-panel-head"><div><h2>Saved Cohorts</h2><p>Open a cohort to view its saved information.</p></div><button type="button" className="btn secondary small" onClick={loadCohorts}><RefreshCw size={14}/>Refresh</button></div>
   {cohortsLoading?<Empty title="Loading cohorts" detail="Retrieving your saved cohorts from the database."/>:cohorts.length===0?<Empty title="No saved cohorts yet" detail="Cohorts you create will be saved to your account and appear here."/>:<div className="saved-cohort-content">
    <div className="cohort-created-list">{cohorts.map(c=><div key={c.id} className="saved-cohort-row"><div><strong>{c.name}</strong><span>{c.duration}</span></div><button type="button" className="btn secondary small" onClick={()=>setActiveCohortId(c.id)}><Eye size={14}/>View</button></div>)}</div>
    {cohorts.filter(c=>c.id===activeCohortId).map(c=><article className="saved-cohort-details" key={c.id}><div className="cohort-panel-head"><div><h3>{c.name}</h3><p>Saved cohort details</p></div><button type="button" className="btn secondary small" onClick={()=>setActiveCohortId(null)}>Close details</button></div><div className="form-grid"><div className="field"><label>Duration</label><p>{c.duration}</p></div><div className="field full"><label>Vision</label><p>{c.vision}</p></div><div className="field full"><label>Mission</label><p>{c.mission}</p></div></div></article>)}
   </div>}
  </section>}
 {tab==='create'&&<section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Create New Cohort</h2><p>Enter the cohort information before assigning selected startups.</p></div></div><form className="cohort-form" onSubmit={createCohort}><div className="field"><label>Cohort Name *</label><input required value={cohortForm.name} onChange={e=>setCohortForm({...cohortForm,name:e.target.value})} placeholder="Enter cohort name"/></div><div className="field"><label>Duration *</label><input required value={cohortForm.duration} onChange={e=>setCohortForm({...cohortForm,duration:e.target.value})} placeholder="Example: 6 months"/></div><div className="field"><label>Vision *</label><textarea required value={cohortForm.vision} onChange={e=>setCohortForm({...cohortForm,vision:e.target.value})} placeholder="Describe the cohort vision"/></div><div className="field"><label>Mission *</label><textarea required value={cohortForm.mission} onChange={e=>setCohortForm({...cohortForm,mission:e.target.value})} placeholder="Describe the cohort mission"/></div><div className="cohort-form-actions"><button type="submit" className="btn primary"><Plus size={16}/>Create Cohort</button></div></form>{cohorts.length>0&&<div className="cohort-created-list"><h3>Created Cohorts</h3>{cohorts.map(c=><div key={c.id}><strong>{c.name}</strong><span>{c.duration}</span><button type="button" className="btn secondary small" onClick={()=>{setActiveCohortId(c.id);setTab('view');}}><Eye size={14}/>View</button></div>)}</div>}</section>}
 {tab==='selected'&&<section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Selected Startups</h2><p>View selected startup profiles and update their notes.</p></div><span className="cohort-count">{selectedApps.length} selected</span></div>{selectedApps.length?<div className="selected-startup-grid">{selectedApps.map(a=><article className="selected-startup-card" key={a.name}><div className="startup-cell"><div className={'startup-logo '+a.color}>{a.initials}</div><div><strong>{a.name}</strong><small>{a.category}</small></div></div><p>Applied to: {a.program}</p>{editing===a.name?<><textarea value={profileNotes[a.name]||''} onChange={e=>setProfileNotes({...profileNotes,[a.name]:e.target.value})} placeholder="Add profile notes or update details..."/><button className="btn primary small" onClick={()=>{setEditing('');onNotify('Startup profile notes updated.')}}>Save update</button></>:<div className="selected-card-actions"><button className="btn secondary small" onClick={()=>onNotify(a.name+' profile: '+a.category+'.')}><Eye size={14}/>View</button><button className="btn secondary small" onClick={()=>setEditing(a.name)}><Pencil size={14}/>Update</button></div>}</article>)}</div>:<Empty title="No startups selected" detail="Select startups in the Applications tab to view them here."/>}</section>}
 {tab==='onboarded'&&<section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Onboarded Startups</h2><p>Startups that have completed every onboarding stage.</p></div><span className="cohort-count">{selectedApps.filter(a=>stageOf(a.name)===4).length} onboarded</span></div>{selectedApps.filter(a=>stageOf(a.name)===4).length?<div className="selected-startup-grid">{selectedApps.filter(a=>stageOf(a.name)===4).map(a=><article className="selected-startup-card" key={a.name}><div className="startup-cell"><div className={'startup-logo '+a.color}>{a.initials}</div><div><strong>{a.name}</strong><small>{a.category}</small></div></div><p>Applied to: {a.program}</p><span className="cohort-stage-pill">Completed</span></article>)}</div>:<Empty title="No onboarded startups yet" detail="Move a selected startup to the Completed stage in Onboarding. It will appear here."/>}</section>}
 {tab==='onboarding'&&<div className="cohort-onboarding-layout"><section className="cohort-stat-grid">{[['Selected Startups',selectedApps.length],['Documentation',selectedApps.filter(a=>stageOf(a.name)===0).length],['MOU Pending',selectedApps.filter(a=>stageOf(a.name)===1).length],['Setup In Progress',selectedApps.filter(a=>stageOf(a.name)>=2&&stageOf(a.name)<4).length],['Completed',selectedApps.filter(a=>stageOf(a.name)===4).length]].map(([label,value])=><div className="cohort-stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</section><section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Onboarding Process</h2><p>Track the required onboarding stages.</p></div></div><div className="cohort-stage-list">{stages.map((stage,i)=><div className="cohort-stage" key={stage}><span className="cohort-stage-number">{i+1}</span><div><strong>{stage}</strong><small>{['Collect and verify required startup documents.','Complete the memorandum of understanding.','Coordinate infrastructure, tools and support.','Verify access, resources and setup tasks.','Confirm the startup is onboarded.'][i]}</small></div></div>)}</div></section><section className="panel cohort-panel"><div className="cohort-panel-head"><div><h2>Startup Onboarding Tracker</h2><p>Update the current stage for each selected startup.</p></div></div>{selectedApps.length?<div className="table-scroll"><table><thead><tr><th>STARTUP</th><th>CURRENT STAGE</th><th>UPDATE STAGE</th></tr></thead><tbody>{selectedApps.map(a=><tr key={a.name}><td><strong>{a.name}</strong></td><td><span className="cohort-stage-pill">{stages[stageOf(a.name)]}</span></td><td><select value={stageOf(a.name)} onChange={e=>setStageByName(old=>({...old,[a.name]:Number(e.target.value)}))}>{stages.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></td></tr>)}</tbody></table></div>:<Empty title="No startups ready for onboarding" detail="Select startups from Applications first."/>}</section></div>}
 </div>
}


function ProgramsPage({onNotify,onCreate,onEdit,onDelete,programs=[],initialSection='highlights'}){
 const [section,setSection]=useState(initialSection);
 useEffect(()=>setSection(initialSection),[initialSection]);
 const [selectedProgram,setSelectedProgram]=useState('');
 const [feedbackTab,setFeedbackTab]=useState('All feedback');
 const Empty=({title,detail})=><div className="program-empty"><FolderKanban size={24}/><strong>{title}</strong><p>{detail}</p></div>;
 return <div className="page-content module-page programs-workspace">
  <section className="module-heading"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>Programs</h1><p>Design, launch and manage incubation and acceleration programs for startups.</p></div><button className="btn primary" onClick={onCreate}><Plus size={16}/>Create Program</button></section>
  <div className="program-main-tabs" role="tablist" aria-label="Program sections">
   <button role="tab" aria-selected={section==='highlights'} className={section==='highlights'?'active':''} onClick={()=>setSection('highlights')}><TrendingUp size={17}/>Program Highlights</button>
   <button role="tab" aria-selected={section==='details'} className={section==='details'?'active':''} onClick={()=>setSection('details')}><FileText size={17}/>Program Details</button>
  </div>
  {section==='highlights'?<div className="program-highlights-view" style={{display:"flex",flexDirection:"column",alignItems:"stretch",gap:20,width:"100%",minWidth:0}}>
   <section className="panel program-highlights-panel"><div className="program-panel-heading"><div><span className="program-heading-icon"><Target size={20}/></span><div><h2>Program Highlights</h2><p>Overall impact and outcomes across your incubation and acceleration programs.</p></div></div><span className="program-scope-label">All Programs</span></div>
    <div className="program-highlight-grid">{[{label:'Startups Incubated',icon:Rocket},{label:'Total Valuation',icon:Wallet},{label:'Patents Filed',icon:FileText},{label:'Startups Mentored',icon:Users},{label:'Total Funding Raised',icon:Wallet},{label:'Companies Collaborated',icon:Handshake},{label:'Average Market Growth',icon:TrendingUp}].map((item,i)=>{const Icon=item.icon;return <div className={'program-highlight-card tone-'+i} key={item.label}><Icon size={23}/><div><strong>—</strong><span>{item.label}</span></div></div>})}</div>
   </section>
   <section className="panel program-records-panel" style={{width:"100%",maxWidth:"100%",minWidth:0,boxSizing:"border-box",overflow:"hidden"}}>
    <div className="program-panel-heading"><div><span className="program-heading-icon"><FolderKanban size={20}/></span><div><h2>Created Programs</h2><p>View the program details you have added.</p></div></div><span className="program-scope-label">{programs.length} {programs.length===1?'Program':'Programs'}</span></div>
    {programs.length?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,340px),1fr))",gap:16,marginTop:18}}>
     {programs.map(item=><article key={item.id} style={{minWidth:0,padding:20,border:"1px solid #e4e9f1",borderRadius:14,background:"#fff",display:"flex",flexDirection:"column",gap:14,boxShadow:"0 2px 8px rgba(16,24,40,.04)"}}>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
       <div style={{minWidth:0}}><span style={{fontSize:11,fontWeight:700,letterSpacing:".06em",color:"#667085"}}>PROGRAM</span><h3 style={{fontSize:17,lineHeight:1.35,margin:"6px 0 0",color:"#172b4d",overflowWrap:"anywhere"}}>{item.name}</h3></div>
       <span className="status draft" style={{flexShrink:0}}>{item.status||"Draft"}</span>
      </div>
      <div><span style={{fontSize:12,fontWeight:650,color:"#667085"}}>SHORT DESCRIPTION</span><p style={{fontSize:14,lineHeight:1.65,color:"#475467",margin:"6px 0 0",whiteSpace:"normal",overflowWrap:"anywhere"}}>{item.description?.trim()||"No description added yet."}</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:10,paddingTop:12,borderTop:"1px solid #edf0f4"}}>
       <div style={{minWidth:0}}><small style={{display:"block",color:"#667085",fontSize:11}}>TYPE</small><strong style={{fontSize:13,display:"block",marginTop:4,overflowWrap:"anywhere"}}>{item.type||"Not set"}</strong></div>
       <div style={{minWidth:0}}><small style={{display:"block",color:"#667085",fontSize:11}}>START DATE</small><strong style={{fontSize:12,display:"block",marginTop:4}}>{item.startDate||"Not set"}</strong></div>
       <div style={{minWidth:0}}><small style={{display:"block",color:"#667085",fontSize:11}}>END DATE</small><strong style={{fontSize:12,display:"block",marginTop:4}}>{item.endDate||"Not set"}</strong></div>
      </div>
      <div style={{display:"flex",justifyContent:"flex-end",paddingTop:4}}><button type="button" className="btn secondary small" onClick={()=>{setSelectedProgram(item.id);setSection("details")}}><Eye size={15}/> View Program</button></div>
     </article>)}
    </div>:<Empty title="No programs created yet" detail="Your saved programs will appear here. Select Create Program to add one."/>}
   </section>
   <section className="panel program-impact-panel"><div className="program-panel-heading"><div><span className="program-heading-icon"><ChartNoAxesCombined size={20}/></span><div><h2>Program Impact</h2><p>Participation and cohort outcomes.</p></div></div></div><div className="program-impact-grid">{['Past Cohorts','Total Applicants','Startups Selected','Conversion Rate'].map((label,i)=><div className="program-impact-row" key={label}><span>{label}</span><strong>—</strong></div>)}</div><Empty title="Impact metrics will appear here" detail="Metrics will be calculated after program and cohort records are added."/></section>
   <section className="panel program-cohorts-panel"><div className="program-panel-heading"><div><span className="program-heading-icon"><Users size={20}/></span><div><h2>Past Cohorts</h2><p>Review previous program batches and their outcomes.</p></div></div></div><Empty title="No past cohorts added" detail="Past cohort details and startup counts will appear here."/></section>
   <section className="panel program-feedback-panel"><div className="program-panel-heading"><div><span className="program-heading-icon"><MessageSquareQuote size={20}/></span><div><h2>Past Startup Feedback</h2><p>Feedback and experiences shared by participating startups.</p></div></div><button className="btn secondary small" onClick={()=>onNotify('Feedback records will be available after they are added.')}>View All Feedback <ArrowUpRight size={14}/></button></div><Empty title="No startup feedback yet" detail="Verified feedback from past cohorts will be displayed here."/></section>
  </div>:<div className="program-details-view">
   <section className="panel program-detail-selector"><div className="program-panel-heading"><div><span className="program-heading-icon"><Layers size={20}/></span><div><h2>Program Details</h2><p>View the activities, eligibility, funding and participation requirements for a program.</p></div></div></div><label htmlFor="program-detail-select">Select Program</label><select id="program-detail-select" value={selectedProgram} onChange={e=>setSelectedProgram(e.target.value)}><option value="">Choose a program</option>{programs.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>{selectedProgram?(()=>{const item=programs.find(p=>p.id===selectedProgram);return <div className="program-saved-summary"><div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:14,flexWrap:"wrap"}}><div style={{minWidth:0,flex:1}}><h3>{item?.name}</h3><p>{item?.description||"No description added."}</p><span>{item?.type} · {item?.startDate||"Start date not set"} to {item?.endDate||"End date not set"}</span></div><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" className="btn secondary small" onClick={()=>onEdit(item)}><Pencil size={15}/> Edit</button><button type="button" className="btn danger small" onClick={()=>onDelete(item)}><Trash2 size={15}/> Delete</button></div></div></div>})():<Empty title={programs.length?"No program selected":"No programs created yet"} detail="Create a program first. Its information will be shown in this section."/>}</section>
   {(()=>{const item=programs.find(p=>p.id===selectedProgram);const detailCard=(Icon,title,value,emptyTitle,emptyDetail)=><section className="panel program-detail-card"><h3><Icon size={17}/>{title}</h3>{value?.trim()?<p className="program-detail-value" style={{whiteSpace:"pre-wrap",lineHeight:1.7,color:"#475467",marginTop:14}}>{value}</p>:<Empty title={emptyTitle} detail={emptyDetail}/>}</section>;return <div className="program-detail-grid">{detailCard(Rocket,"Key Activities & Deliverables",item?.activities,"No activities added","Add activities and milestones when creating or editing the program.")}{detailCard(CheckCircle2,"Eligibility Criteria",item?.eligibility,"No eligibility criteria added","Add startup stage, team and other eligibility requirements.")}{detailCard(Wallet,"Grants & Funding Support",item?.funding,"No funding details added","Add grant amounts and funding support information.")}{detailCard(Building2,"Participation Mode",item?.participationMode,"No participation mode selected","Choose physical, virtual or hybrid participation mode.")}</div>})()}
  </div>}
 </div>
}


function PortfolioPage({initialSection='program-details',programs=[]}){
 const [activeSection,setActiveSection]=useState(initialSection);
 useEffect(()=>setActiveSection(initialSection),[initialSection]);
 const portfolioSections=[['program-details','Program Details'],['startup-profile','Startup Profile'],['business-growth','Business Growth'],['industry-market-connect','Industry Connect & Market Connect'],['success-portfolio','Success Portfolio'],['exit-portfolio','Exit Portfolio']];
 const [cohorts]=useState([]);
 const [startups]=useState([]);
 const [selectedProgram,setSelectedProgram]=useState('');
 const [selectedCohort,setSelectedCohort]=useState('');
 const [selectedStartup,setSelectedStartup]=useState('');
 const program=programs.find(item=>item.id===selectedProgram);
 const cohort=cohorts.find(item=>item.id===selectedCohort);
 const startup=startups.find(item=>item.id===selectedStartup);
 const successStartups=startups.filter(item=>item.successful);
 const EmptyState=({icon:Icon,title,description})=><div className="portfolio-empty"><Icon size={25}/><strong>{title}</strong><p>{description}</p></div>;
 return <div className="page-content module-page portfolio-page">
  <section className="module-heading"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>Portfolio</h1><p>Showcase your programs, cohorts, startups, growth, industry connections and exit outcomes.</p></div></section>
  <section className="portfolio-filters panel">
   <div className="field"><label htmlFor="portfolio-program">Select Program <span className="required-mark">*</span></label><select id="portfolio-program" value={selectedProgram} onChange={e=>{setSelectedProgram(e.target.value);setSelectedCohort('');setSelectedStartup('')}}><option value="">Select a program</option>{programs.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
   <div className="field"><label htmlFor="portfolio-cohort">Select Cohort <span className="required-mark">*</span></label><select id="portfolio-cohort" value={selectedCohort} disabled={!selectedProgram} onChange={e=>{setSelectedCohort(e.target.value);setSelectedStartup('')}}><option value="">Select a cohort</option>{cohorts.filter(item=>item.programId===selectedProgram).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
   <div className="field"><label htmlFor="portfolio-startup">Select Startup <span className="required-mark">*</span></label><select id="portfolio-startup" value={selectedStartup} disabled={!selectedCohort} onChange={e=>setSelectedStartup(e.target.value)}><option value="">Select a startup</option>{startups.filter(item=>item.cohortId===selectedCohort).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></div>
   <div className="cohort-duration"><CalendarDays size={22}/><div><span>Cohort Duration</span><strong>{cohort?(cohort.startDate||'Not set')+' – '+(cohort.endDate||'Not set'):'Select a cohort'}</strong></div></div>
  </section>
  <section className="portfolio-section-nav panel" aria-label="Portfolio sections" style={{display:'flex',flexWrap:'wrap',gap:10,padding:'16px',marginTop:16,borderRadius:16,background:'#fff',border:'1px solid #e7eaf0'}}>
   {portfolioSections.map(([key,label],index)=><button type="button" key={key} className={activeSection===key?'selected':''} onClick={()=>setActiveSection(key)} aria-pressed={activeSection===key} style={{display:'inline-flex',flex:'1 1 150px',alignItems:'center',justifyContent:'center',gap:8,minHeight:44,padding:'10px 14px',borderRadius:10,border:activeSection===key?'1px solid #2457a6':'1px solid #dce3ed',background:activeSection===key?'#2457a6':'#f7f9fc',color:activeSection===key?'#fff':'#344054',fontWeight:600,fontSize:13,cursor:'pointer',boxShadow:activeSection===key?'0 3px 9px rgba(36,87,166,.16)':'none',transition:'all .18s ease'}}>
    <span style={{opacity:activeSection===key?1:.65,fontSize:11}}></span>{label}
   </button>)}
  </section>
  <section className="panel portfolio-details" hidden={activeSection!=='program-details'&&activeSection!=='startup-profile'}>
   <div className="portfolio-section-title"><ChartNoAxesCombined size={20}/><h2>Program Details &amp; Startup Profile</h2></div>
   <div className="portfolio-detail-columns">
    <div className="portfolio-detail-column" hidden={activeSection!=='program-details'}><div className="portfolio-subtitle"><Rocket size={18}/><h3>Program Details</h3></div>
     {program?<><div className="portfolio-info-row"><span>Program Name</span><strong>{program.name}</strong></div><div className="portfolio-info-row description"><span>Description</span><p>{program.description||'No description added yet.'}</p></div><div className="portfolio-dates"><div><span>Cohort Start</span><strong>{cohort?.startDate||'Not set'}</strong></div><div><span>Cohort End</span><strong>{cohort?.endDate||'Not set'}</strong></div></div></>:<EmptyState icon={FolderKanban} title="No program selected" description="Select a program above to view its description and cohort dates."/>}
    </div>
    <div className="portfolio-detail-column startup-profile-column" hidden={activeSection!=='startup-profile'}><div className="portfolio-subtitle"><BriefcaseBusiness size={18}/><h3>Startup Profile</h3></div>
     {startup?<div className="portfolio-startup-profile">{startup.logo?<img src={startup.logo} alt={startup.name+' logo'}/>:<div className="portfolio-logo-placeholder"><Building2 size={28}/></div>}<div><h3>{startup.name}</h3><span>{startup.sector||'Sector not added'} · {cohort?.name||'Cohort not selected'}</span><p>{startup.description||'No description added yet.'}</p>{startup.website&&<a href={startup.website} target="_blank" rel="noreferrer">{startup.website} <ArrowUpRight size={13}/></a>}</div></div>:<EmptyState icon={BriefcaseBusiness} title="No startup selected" description="Select a cohort and startup to view its logo, website and profile."/>}
    </div>
   </div>
  </section>
  <section className="panel portfolio-growth" hidden={activeSection!=='business-growth'}>
   <div className="portfolio-section-title growth-title"><TrendingUp size={20}/><div><h2>Business Growth</h2><p>Track revenue performance and business growth of incubated startups.</p></div></div>
   {startup?<div className="growth-content"><div className="growth-metric-placeholder"><span>Revenue growth</span><strong>{startup.revenueGrowth||'Not added'}</strong><small>Growth percentage</small></div><div className="growth-metric-placeholder"><span>Current revenue</span><strong>{startup.currentRevenue||'Not added'}</strong><small>Latest reported revenue</small></div><div className="growth-metric-placeholder"><span>Previous revenue</span><strong>{startup.previousRevenue||'Not added'}</strong><small>Previous reporting period</small></div><div className="growth-chart-placeholder"><ChartNoAxesCombined size={25}/><strong>Revenue growth chart</strong><p>Revenue history will appear here when data is available.</p></div></div>:<EmptyState icon={TrendingUp} title="Business growth data will appear here" description="Select a startup to view revenue growth, current revenue, previous revenue and performance trends."/>}
  </section>
  <section className="panel portfolio-connections" hidden={activeSection!=='industry-market-connect'}>
   <div className="portfolio-section-title connections-title"><Handshake size={20}/><div><h2>Industry Connect &amp; Market Connect</h2><p>Showcase industry collaborations, market linkages and strategic connections.</p></div></div>
   {startup?<div className="connection-columns"><div><h3>Industry Connect</h3>{startup.industryConnections?.length?startup.industryConnections.map((name,i)=><div className="connection-row" key={i}><Building2 size={16}/>{name}</div>):<p className="connection-muted">No industry connections added yet.</p>}</div><div><h3>Market Connect</h3>{startup.marketConnections?.length?startup.marketConnections.map((name,i)=><div className="connection-row" key={i}><Handshake size={16}/>{name}</div>):<p className="connection-muted">No market connections added yet.</p>}</div><div><h3>Connected Organisations</h3>{startup.connectedOrganisations?.length?startup.connectedOrganisations.map((name,i)=><span className="organisation-chip" key={i}>{name}</span>):<p className="connection-muted">No connected organisations added yet.</p>}</div></div>:<EmptyState icon={Handshake} title="No connections to display" description="Select a startup to view its industry partners, market connections and connected organisations."/>}
  </section>
  <section className="panel success-portfolio" hidden={activeSection!=='success-portfolio'}>
   <div className="success-heading"><div><span className="success-icon"><TrendingUp size={20}/></span><div><h2>Success Portfolio</h2><p>Startups with funding achievements and investor support.</p></div></div></div>
   {successStartups.length?<div className="success-startup-grid">{successStartups.map(item=><article className="success-startup-card" key={item.id}><div className="success-startup-head">{item.logo?<img src={item.logo} alt={item.name+' logo'}/>:<div className="portfolio-logo-placeholder"><Building2 size={23}/></div>}<div><h3>{item.name}</h3><span>{item.sector||'Sector not added'}</span></div></div><div className="success-metrics"><div><Wallet size={17}/><span>Funds Raised</span><strong>{item.fundsRaised||'Not disclosed'}</strong></div><div><Users size={17}/><span>Investors</span><strong>{item.investors?.length?item.investors.join(', '):'Not added'}</strong></div></div></article>)}</div>:<EmptyState icon={TrendingUp} title="No success stories added yet" description="Funding achievements and investor details will appear here when startup records are available."/>}
  </section>
  <section className="panel exit-portfolio" hidden={activeSection!=='exit-portfolio'}>
   <div className="portfolio-section-title exit-title"><ArrowUpRight size={20}/><div><h2>Exit Portfolio</h2><p>Showcase startups that have successfully exited and their investment outcomes.</p></div></div>
   {startup?<div className="exit-metrics-grid"><div className="exit-startup-name">{startup.logo?<img src={startup.logo} alt={startup.name+' logo'}/>:<div className="portfolio-logo-placeholder"><Building2 size={25}/></div>}<strong>{startup.name}</strong>{startup.website&&<a href={startup.website} target="_blank" rel="noreferrer">Website <ArrowUpRight size={12}/></a>}</div><div className="exit-metric"><span>Investment Amount</span><strong>{startup.investmentAmount||'Not added'}</strong></div><div className="exit-metric"><span>Exit Amount</span><strong>{startup.exitAmount||'Not added'}</strong></div><div className="exit-metric"><span>ROI</span><strong>{startup.roi||'Not added'}</strong></div><div className="exit-metric"><span>Growth of Investment</span><strong>{startup.investmentGrowth||'Not added'}</strong></div><div className="exit-metric"><span>Exit Type</span><strong>{startup.exitType||'Not added'}</strong></div></div>:<EmptyState icon={Target} title="No exit records available" description="Select a startup to view its investment amount, exit amount, ROI, investment growth and exit type."/>}
  </section>
 </div>
}
function PitchToUs({onNotify}){
 const [submitted,setSubmitted]=useState(false);
 const submit=e=>{e.preventDefault();setSubmitted(true);onNotify('Pitch submission saved in this preview. Backend submission is not connected yet.')};
 return <div className="page-content module-page pitch-page">
  <section className="module-heading"><div><div className="eyebrow"><i/> STARTUP INTAKE</div><h1>Pitch to Us</h1><p>Tell us about your startup, the problem you are solving and the support you need.</p></div></section>
  <div className="pitch-intro"><div><span className="public-eyebrow">START YOUR INCUBATION JOURNEY</span><h2>Have an idea with the potential to make a difference?</h2><p>Share your details and pitch deck. Our incubation team can review your proposal and understand how the incubator may support your journey.</p></div><div className="pitch-steps"><span><b>01</b> Share your idea</span><span><b>02</b> Select support needs</span><span><b>03</b> Submit your pitch deck</span></div></div>
  <form className="panel pitch-form" onSubmit={submit}>
   <div className="pitch-section-head"><div><h2>Founder and startup details</h2><p>Fields marked * are required.</p></div><span className="status new">New pitch</span></div>
   <div className="form-grid">
    <div className="field"><label>Founder name *</label><input required placeholder="Your full name"/></div>
    <div className="field"><label>Email address *</label><input required type="email" placeholder="name@example.com"/></div>
    <div className="field"><label>Mobile number *</label><input required type="tel" pattern="[0-9+() -]{10,15}" placeholder="10-digit mobile number"/></div>
    <div className="field"><label>LinkedIn profile</label><input type="url" placeholder="https://linkedin.com/in/..."/></div>
    <div className="field"><label>Startup / entity name *</label><input required placeholder="Name of your startup"/></div>
    <div className="field"><label>Registered location / HQ *</label><input required placeholder="City, State"/></div>
    <div className="field"><label>Website</label><input type="url" placeholder="https://yourstartup.com"/></div>
    <div className="field"><label>Sector *</label><select required defaultValue=""><option value="" disabled>Select sector</option><option>AgriTech</option><option>Artificial Intelligence</option><option>Biotechnology</option><option>CleanTech</option><option>DeepTech</option><option>Education</option><option>HealthTech</option><option>Manufacturing</option><option>Mobility</option><option>Other</option></select></div>
   </div>
   <div className="pitch-section-head"><div><h2>About your innovation</h2><p>Help us understand the problem, solution and current stage.</p></div></div>
   <div className="field"><label>Problem statement and how it is addressed today *</label><textarea required placeholder="Describe the problem your target users face..."/></div>
   <div className="field"><label>Your innovation and how it solves the problem *</label><textarea required placeholder="Explain your product, technology or solution..."/></div>
   <div className="form-grid">
    <div className="field"><label>Stage of idea *</label><select required defaultValue=""><option value="" disabled>Select current stage</option><option>Idea</option><option>Research and validation</option><option>Prototype</option><option>Minimum viable product</option><option>Early revenue</option><option>Growth</option></select></div>
    <div className="field"><label>Program you are interested in *</label><select required defaultValue=""><option value="" disabled>Select a program</option><option>Pre-incubation</option><option>Incubation</option><option>Acceleration</option><option>Technology / deep-tech support</option><option>Not sure yet</option></select></div>
    <div className="field"><label>Funding scheme of interest</label><select defaultValue=""><option value="">Select a scheme</option><option>NIDHI EIR</option><option>NIDHI PRAYAS</option><option>MeitY TIDE 2.0</option><option>NIDHI Seed Support</option><option>Startup India Seed Fund</option><option>Need guidance</option></select></div>
    <div className="field"><label>Support you are looking for *</label><select required defaultValue=""><option value="" disabled>Select support</option><option>Mentorship</option><option>Prototype development</option><option>Funding guidance</option><option>Market access</option><option>Lab / infrastructure</option><option>Business development</option><option>Multiple support areas</option></select></div>
   </div>
   <div className="field"><label>Upload pitch deck (PDF or PPT/PPTX)</label><input type="file" accept=".pdf,.ppt,.pptx"/></div>
   <div className="pitch-consent"><label><input type="checkbox" required/> I confirm that the information shared is accurate and I agree to be contacted about this pitch.</label></div>
   <div className="pitch-submit"><span>Review your details before submitting.</span><button className="btn primary" type="submit">Submit pitch <ArrowUpRight size={15}/></button></div>
   {submitted&&<p className="pitch-success"><CheckCircle2 size={16}/> Your pitch details are ready in this preview. Connect a backend to receive and store submissions.</p>}
  </form>
 </div>
}

function ProfilePanel({onNotify,initialSection='basic'}){
 const [section,setSection]=useState(initialSection);
 useEffect(()=>setSection(initialSection),[initialSection]);
 const [saving,setSaving]=useState(false);
 const [savedProfile,setSavedProfile]=useState(null);
 const [savedPeople,setSavedPeople]=useState([]);
 const [peopleCounts,setPeopleCounts]=useState({leadership:0,managing_team:0,board_advisor:0});
 const [showSavedProfile,setShowSavedProfile]=useState(false);
 const formRef=useRef(null);
 useEffect(()=>{
  const token=sessionStorage.getItem('access_token');
  if(!token) return;
  fetch(`${API_BASE_URL}/incubator/profile`,{headers:{'Authorization':`Bearer ${token}`}})
   .then(async response=>{
    if(response.status===404) return null;
    if(!response.ok) throw new Error('Could not load the saved incubator profile.');
    return response.json();
   })
   .then(profile=>{
    if(!profile) return;
    setSavedProfile(profile);
    fetch(`${API_BASE_URL}/incubator/profile/people`,{headers:{Authorization:`Bearer ${token}`}})
     .then(async response=>{if(!response.ok)throw new Error('Could not load saved team and advisor details.');return response.json();})
     .then(people=>{setSavedPeople(people);setPeopleCounts({leadership:people.filter(person=>person.group_key==='leadership').length,managing_team:people.filter(person=>person.group_key==='managing_team').length,board_advisor:people.filter(person=>person.group_key==='board_advisor').length});})
     .catch(error=>onNotify(error.message));
    if(!formRef.current) return;
    const form=formRef.current;
    const set=(name,value)=>{const field=form.elements.namedItem(name);if(field&&value!=null)field.value=value;};
    set('incubatorName',profile.incubator_name);
    set('organisationName',profile.organization_name);
    const association=(profile.association||'').split(' | ');
    set('associationName',association[0]);set('accreditationDetails',association[1]);
    set('incubatorType',profile.incubator_type);
    const address=(profile.address||'').split(' | ');
    set('officeInformation',profile.office_information||address[0]);set('address',profile.current_address||address[1]||address[0]);set('pincode',profile.pincode);set('country',profile.country||'India');set('city',profile.city);set('state',profile.state);set('googleMaps',profile.google_maps_url||address[2]);
    set('website',profile.website);set('linkedin',profile.linkedin_url);set('instagram',profile.instagram_url);set('facebook',profile.facebook_url);set('youtube',profile.youtube_url);set('twitter',profile.twitter_url);set('mission',profile.mission);
    set('contactPerson',profile.contact_person);set('contactEmail',profile.contact_email);set('contactPhone',profile.contact_phone);
    set('supportEmail',profile.support_email);set('supportPhone',profile.support_phone);set('supportDetails',profile.support_details);
    const vision=(profile.vision||'').split(' | ');set('vision',vision[0]);set('purpose',vision[1]);
    const domains=(profile.domains||'').split(' | ');set('domain',domains[0]);set('programList',domains[1]);set('servicesList',domains[2]);
   })
   .catch(error=>onNotify(error.message));
 },[]);
 const saveProfile=async e=>{
  const form=e.currentTarget.closest('form');
  const fd=new FormData(form);
  const required=['incubatorName','organisationName','associationName','accreditationDetails','incubatorType','website','address','pincode','country','city','state','googleMaps','linkedin','mission','vision','purpose','domain','programList','servicesList','contactPerson','contactEmail','contactPhone','supportEmail','supportPhone','supportDetails'];
  const missing=required.find(name=>!String(fd.get(name)||'').trim())||(fd.get('country')==='Other'&&!String(fd.get('countryOther')||'').trim()?'countryOther':null);
  if(missing){setSection(['incubatorName','organisationName','associationName','accreditationDetails','incubatorType','website','address','googleMaps','linkedin'].includes(missing)?'basic':'details');onNotify('Please complete all required profile fields before saving.');return;}
  const token=sessionStorage.getItem('access_token');
  if(!token){onNotify('Please log in again before saving your profile.');return;}
  const value=name=>String(fd.get(name)||'').trim();
  const payload={
   incubator_name:value('incubatorName'),
   organization_name:value('organisationName'),
   association:[value('associationName'),value('accreditationDetails')].filter(Boolean).join(' | '),
   incubator_type:value('incubatorType'),
   website:value('website'),
   address:value('address'),office_information:value('officeInformation'),current_address:value('address'),pincode:value('pincode'),country:value('country')==='Other'?value('countryOther'):value('country'),city:value('city'),state:value('state'),google_maps_url:value('googleMaps'),
   mission:value('mission'),
   vision:[value('vision'),value('purpose')].filter(Boolean).join(' | '),
   domains:[value('domain'),value('programList'),value('servicesList')].filter(Boolean).join(' | '),
   linkedin_url:value('linkedin'),instagram_url:value('instagram'),facebook_url:value('facebook'),youtube_url:value('youtube'),twitter_url:value('twitter'),
   contact_person:value('contactPerson'),contact_email:value('contactEmail'),contact_phone:value('contactPhone'),
   support_email:value('supportEmail'),support_phone:value('supportPhone'),support_details:value('supportDetails')
  };
  setSaving(true);
  try{
   const headers={'Authorization':`Bearer ${token}`};
   const existing=await fetch(`${API_BASE_URL}/incubator/profile`,{headers});
   const method=existing.ok?'PUT':existing.status===404?'POST':null;
   if(!method){const err=await existing.json().catch(()=>({}));throw new Error(err.detail||'Could not check the existing profile.');}
   const response=await fetch(`${API_BASE_URL}/incubator/profile`,{method,headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result.detail||'Profile could not be saved.');
   setSavedProfile(result);
   setShowSavedProfile(true);
   const picture=form.elements.namedItem('companyPicture')?.files?.[0];
   if(picture){
    const imageData=new FormData();imageData.append('image',picture);
    const imageResponse=await fetch(`${API_BASE_URL}/incubator/profile/image`,{method:'POST',headers,body:imageData});
    const imageResult=await imageResponse.json().catch(()=>({}));
    if(!imageResponse.ok)throw new Error(imageResult.detail||'Profile saved, but image upload failed.');
    const refreshed=await fetch(`${API_BASE_URL}/incubator/profile`,{headers});
    if(refreshed.ok)setSavedProfile(await refreshed.json());
    onNotify('Incubator profile and company image saved successfully.');
   }else onNotify(method==='POST'?'Incubator profile created successfully.':'Incubator profile updated successfully.');
  }catch(error){onNotify(error.message||'Unable to save the profile.');}
  finally{setSaving(false);}
 };
 const splitSaved=(value)=>String(value||'').split(' | ').map(item=>item.trim()).filter(Boolean);
 const associationParts=splitSaved(savedProfile?.association);
 const addressParts=splitSaved(savedProfile?.address);
 const visionParts=splitSaved(savedProfile?.vision);
 const domainParts=splitSaved(savedProfile?.domains);
 const basicFields=savedProfile?[
  savedProfile.incubator_name,savedProfile.organization_name,associationParts[0],associationParts[1],
  savedProfile.incubator_type,savedProfile.office_information||addressParts[0],savedProfile.website,savedProfile.current_address||addressParts[1]||addressParts[0],savedProfile.pincode,savedProfile.country,savedProfile.city,savedProfile.state,savedProfile.google_maps_url||addressParts[2],
  savedProfile.linkedin_url
 ]:[];
 const detailFields=savedProfile?[savedProfile.mission,visionParts[0],visionParts[1],domainParts[0],domainParts[1],domainParts[2]]:[];
 const supportFields=savedProfile?[savedProfile.contact_person,savedProfile.contact_email,savedProfile.contact_phone,savedProfile.support_email,savedProfile.support_phone,savedProfile.support_details]:[];
 const hasAll=values=>values.length>0&&values.every(value=>String(value||'').trim());
 const completionSections=[
  {label:'Basic Information',complete:hasAll(basicFields)&&Boolean(savedProfile?.image_url)},
  {label:'Team and leadership',complete:peopleCounts.leadership>0&&peopleCounts.managing_team>0},
  {label:'Board of Advisors',complete:peopleCounts.board_advisor>0},
  {label:'Profile in detail',complete:hasAll([...detailFields,...supportFields])}
 ];
 const profileCompletion=Math.round(completionSections.filter(item=>item.complete).length/4*100);
 const editSavedProfile=()=>{setSection('basic');setShowSavedProfile(false);};
 useEffect(()=>{
  if(showSavedProfile||!savedProfile||!formRef.current)return;
  const form=formRef.current;
  const set=(name,value)=>{const field=form.elements.namedItem(name);if(field&&value!=null)field.value=value;};
  set('incubatorName',savedProfile.incubator_name);
  set('organisationName',savedProfile.organization_name);
  const association=(savedProfile.association||'').split(' | ');
  set('associationName',association[0]);set('accreditationDetails',association[1]);
  set('incubatorType',savedProfile.incubator_type);
  const address=(savedProfile.address||'').split(' | ');
  set('officeInformation',savedProfile.office_information||address[0]);set('address',savedProfile.current_address||address[1]||address[0]);set('pincode',savedProfile.pincode);set('country',savedProfile.country||'India');set('city',savedProfile.city);set('state',savedProfile.state);set('googleMaps',savedProfile.google_maps_url||address[2]);
  set('website',savedProfile.website);set('linkedin',savedProfile.linkedin_url);set('instagram',savedProfile.instagram_url);set('facebook',savedProfile.facebook_url);set('youtube',savedProfile.youtube_url);set('twitter',savedProfile.twitter_url);
  set('mission',savedProfile.mission);
  const vision=(savedProfile.vision||'').split(' | ');
  set('vision',vision[0]);set('purpose',vision[1]);
  const domains=(savedProfile.domains||'').split(' | ');
  set('domain',domains[0]);set('programList',domains[1]);set('servicesList',domains[2]);
  set('contactPerson',savedProfile.contact_person);set('contactEmail',savedProfile.contact_email);set('contactPhone',savedProfile.contact_phone);
  set('supportEmail',savedProfile.support_email);set('supportPhone',savedProfile.support_phone);set('supportDetails',savedProfile.support_details);
 },[showSavedProfile,savedProfile]);
 const deleteProfile=async()=>{if(!savedProfile?.id)return;if(!window.confirm('Delete your incubator profile? This action cannot be undone.'))return;const token=sessionStorage.getItem('access_token');try{const response=await fetch(`${API_BASE_URL}/incubator/profile`,{method:'DELETE',headers:{Authorization:`Bearer ${token}`}});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.detail||'Could not delete the profile.');setSavedProfile(null);setShowSavedProfile(false);if(formRef.current)formRef.current.reset();onNotify('Incubator profile deleted successfully.');}catch(error){onNotify(error.message||'Unable to delete the profile.');}};
 if(showSavedProfile){
  return <div className="page-content module-page saved-profile-page">
   <div className="module-heading"><div><div className="eyebrow"><i/> INCUBATOR WORKSPACE</div><h1>Incubator Profile</h1><p>Saved information for your incubator.</p></div><button type="button" className="btn secondary" onClick={()=>{setShowSavedProfile(false);setSection('basic')}}><ChevronLeft size={16}/> Return to Incubator Profile</button></div>
   <div className="panel saved-profile-page-panel">
    <SavedIncubatorProfile profile={savedProfile} people={savedPeople}/>
    <div className="saved-profile-actions"><button type="button" className="btn secondary" onClick={editSavedProfile}><Pencil size={15}/> Edit profile</button><button type="button" className="btn danger" onClick={deleteProfile}><X size={15}/> Delete profile</button></div>
   </div>
  </div>;
 }
 return <div className="profile-layout"><div className="panel profile-main">
  <div className="profile-banner"><div className="profile-brand">I</div><div className="profile-banner-copy"><h2>Incubator profile</h2><p>Manage your incubator information, leadership and support details.</p></div><button type="button" className="btn secondary profile-view-button" onClick={()=>setShowSavedProfile(true)}><Eye size={16}/> View Profile</button></div>
  <div className="profile-section-tabs" role="tablist" aria-label="Incubator profile sections">
   {[{id:'basic',label:'Basic Information',icon:Building2},{id:'team',label:'Team & Leadership',icon:Users},{id:'board',label:'Board of Advisors',icon:GraduationCap},{id:'details',label:'Profiles in Detail',icon:IdCard}].map(item=>{const Icon=item.icon;return <button type="button" role="tab" aria-selected={!showSavedProfile&&section===item.id} key={item.id} className={!showSavedProfile&&section===item.id?'selected':''} onClick={()=>{setShowSavedProfile(false);setSection(item.id)}}><Icon size={16}/>{item.label}</button>})}
  </div>
  <form ref={formRef} className="profile-fields incubator-profile-form" onSubmit={e=>e.preventDefault()}>
   <section data-profile-section="basic" hidden={section!=='basic'}><h3>Basic information</h3><div className="form-grid">
    <div className="field"><label>Incubator name <span className="required-mark">*</span></label><input required name="incubatorName" placeholder="Enter incubator name"/></div>
    <div className="field"><label>Organisation name <span className="required-mark">*</span></label><input required name="organisationName" placeholder="Enter registered organisation name"/></div>
    <div className="field"><label>Association name <span className="required-mark">*</span></label><input required name="associationName" placeholder="Enter associated organisation or institution"/></div>
    <div className="field"><label>Accreditation details <span className="required-mark">*</span></label><input required name="accreditationDetails" placeholder="Enter accreditation or recognition details"/></div>
    <div className="field"><label>Incubator type <span className="required-mark">*</span></label><select required name="incubatorType" defaultValue=""><option value="" disabled>Select incubator type</option><option>Virtual</option><option>Physical</option><option>Office</option></select></div>
   </div>
   <h3>Office information</h3><p className="profile-section-help">Add your incubator's office, website and location details.</p><div className="form-grid office-info-group">
    <div className="field full"><label>Office information <span className="required-mark">*</span></label><textarea required name="officeInformation" placeholder="Describe your office facilities, workspace and infrastructure."/></div>
    <div className="field"><label>Company picture / Logo <span className="muted">(PNG, JPG or WebP (max 5 MB))</span></label><input name="companyPicture" type="file" accept="image/*"/></div>
    <div className="field"><label>Website <span className="required-mark">*</span></label><input required name="website" type="url" placeholder="https://yourorganisation.org"/></div>
    <div className="field full"><label>Current Address <span className="required-mark">*</span></label><input required name="address" placeholder="Enter current address"/></div>
    <div className="field"><label>Pincode <span className="required-mark">*</span></label><input required name="pincode" inputMode="numeric" pattern="[0-9]{6}" maxLength="6" placeholder="Enter 6-digit pincode"/></div>
    <div className="field"><label>Country <span className="required-mark">*</span></label><select required name="country" defaultValue="India" onChange={e=>{const field=e.currentTarget.form?.elements.namedItem("countryOther");if(field){field.style.display=e.target.value==="Other"?"block":"none";field.required=e.target.value==="Other";if(e.target.value!=="Other")field.value="";}}}><option value="India">India</option><option>Australia</option><option>Canada</option><option>Singapore</option><option>United Arab Emirates</option><option>United Kingdom</option><option>United States</option><option>Other</option></select><input name="countryOther" placeholder="Enter country name" style={{display:"none",marginTop:8}}/></div>
    <div className="field"><label>City <span className="required-mark">*</span></label><input required name="city" placeholder="Enter city"/></div>
    <div className="field"><label>State <span className="required-mark">*</span></label><select required name="state" defaultValue=""><option value="" disabled>Select state</option>{['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'].map(state=><option key={state}>{state}</option>)}</select></div>
    <div className="field full"><label>Google Maps link <span className="required-mark">*</span></label><input required name="googleMaps" type="url" placeholder="Paste your Google Maps location link."/></div>
   </div>
   <h3>Social media links</h3><p className="profile-section-help">LinkedIn is required. Other social media links are optional.</p><div className="form-grid">
    <div className="field"><label>LinkedIn <span className="required-mark">*</span></label><input required type="url" name="linkedin" placeholder="https://www.linkedin.com/company/..."/></div>
    <div className="field"><label>Instagram</label><input type="url" name="instagram" placeholder="https://www.instagram.com/..."/></div>
    <div className="field"><label>Facebook</label><input type="url" name="facebook" placeholder="https://www.facebook.com/..."/></div>
    <div className="field"><label>YouTube</label><input type="url" name="youtube" placeholder="https://www.youtube.com/..."/></div>
    <div className="field"><label>X (Twitter)</label><input type="url" name="twitter" placeholder="https://x.com/..."/></div>
   </div></section>
   <section data-profile-section="team" hidden={section!=='team'}><h3>Team &amp; Leadership</h3><p className="profile-section-help">Introduce the people who lead and manage your incubator.</p><TeamGroup groupKey="leadership" onCountChange={count=>setPeopleCounts(current=>({...current,leadership:count}))} title="Incubator Leadership" description="Add your CEO, director, manager or head of incubator." roles={["CEO","Director","Manager","Head of Incubator","Other"]}/><TeamGroup groupKey="managing_team" onCountChange={count=>setPeopleCounts(current=>({...current,managing_team:count}))} title="Managing Team" description="Add the people responsible for daily operations and programmes." roles={["Program Manager","Operations Manager","Community Manager","Finance Manager","Other"]}/></section>
   <section data-profile-section="board" hidden={section!=='board'}><h3>Board of Advisors</h3><p className="profile-section-help">Add experienced professionals who provide strategic guidance to your incubator.</p><TeamGroup groupKey="board_advisor" title="Board of Advisors" description="Add chairpersons, industry experts and academic advisors." roles={["Chairperson","Advisor","Industry Expert","Academic Advisor","Other"]}/></section>
   <section data-profile-section="details" hidden={section!=='details'}>
    <h3>Profiles in Detail</h3>
    <p className="profile-section-help">Tell startups about your incubator, its focus areas, programmes and the support you provide.</p>
    <h3>Mission, Vision & Purpose</h3>
    <div className="form-grid">
     <div className="field full"><label>Mission <span className="required-mark">*</span></label><textarea required name="mission" placeholder="Describe your incubator's mission."/></div>
     <div className="field full"><label>Vision <span className="required-mark">*</span></label><textarea required name="vision" placeholder="Describe the long-term vision of your incubator."/></div>
     <div className="field full"><label>Purpose <span className="required-mark">*</span></label><textarea required name="purpose" placeholder="Explain why your incubator was established and the value it aims to create."/></div>
    </div>
    <h3>Domain & Focus Areas</h3>
    <div className="form-grid">
     <div className="field full"><label>Domain <span className="required-mark">*</span></label><textarea required name="domain" placeholder="List your focus domains, such as technology, healthcare, agriculture or clean energy."/></div>
    </div>
    <h3>Programs & Services</h3>
    <div className="form-grid">
     <div className="field full"><label>Program list <span className="required-mark">*</span></label><textarea required name="programList" placeholder="List your incubation, acceleration, pre-incubation or other programmes."/></div>
     <div className="field full"><label>Services list <span className="required-mark">*</span></label><textarea required name="servicesList" placeholder="List the services you provide, such as mentoring, workspace, funding guidance or networking."/></div>
    </div>
    <h3>Contact Information</h3>
    <div className="form-grid">
     <div className="field"><label>Contact person <span className="required-mark">*</span></label><input required name="contactPerson" placeholder="Enter contact person's name"/></div>
     <div className="field"><label>Contact email <span className="required-mark">*</span></label><input required type="email" name="contactEmail" placeholder="contact@example.org"/></div>
     <div className="field"><label>Contact phone <span className="required-mark">*</span></label><input required type="tel" name="contactPhone" placeholder="Enter contact phone number"/></div>
    </div>
    <h3>Support Information</h3>
    <div className="form-grid">
     <div className="field"><label>Support email <span className="required-mark">*</span></label><input required type="email" name="supportEmail" placeholder="support@example.org"/></div>
     <div className="field"><label>Support phone <span className="required-mark">*</span></label><input required type="tel" name="supportPhone" placeholder="Enter support phone number"/></div>
     <div className="field full"><label>Support details <span className="required-mark">*</span></label><textarea required name="supportDetails" placeholder="Describe the assistance available to startups and how they can request support."/></div>
    </div>
   </section>
   <div className="profile-save"><span>{section==='basic'?'* Required fields must be completed. Social media links other than LinkedIn are optional.':'* Complete all required fields in Basic Information and Profiles in Detail before saving. Team and advisor storage will be connected separately.'}</span><button className="btn primary" type="button" onClick={saveProfile} disabled={saving}>{saving?'Saving...':'Save incubator profile'}</button></div>
  </form>
 </div>
 <div className="profile-side"><div className="panel"><div className="panel-heading"><h2>Profile completion</h2><strong>{profileCompletion}%</strong></div><div className="progress"><i className="blue" style={{width:profileCompletion+'%'}}/></div><p className="muted">{profileCompletion===100?'Your saved incubator profile is complete.':'Completion is calculated from the information saved to your incubator profile.'}</p>{completionSections.map(item=><p className={'completion '+(item.complete?'done':'pending')} key={item.label}>{item.complete?'✓':'○'} {item.label}</p>)}</div><div className="panel tip"><Sparkles size={19}/><strong>Make your profile stand out</strong><p>Add accurate organisation, office and support details so startups can discover and understand your incubator.</p></div></div></div>
}

function SavedIncubatorProfile({profile,people=[]}){
 if(!profile)return <div className="profile-fields"><div className="team-empty"><Building2 size={20}/><span>No saved profile found yet. Complete the form and select Save incubator profile.</span></div></div>;
 const parts=value=>(value||'').split(' | ').filter(Boolean);
 const association=parts(profile.association), address=parts(profile.address), vision=parts(profile.vision), domains=parts(profile.domains);
 const rows=[
  ['Incubator name',profile.incubator_name],['Organisation name',profile.organization_name],
  ['Association',association[0]],['Accreditation',association[1]],['Incubator type',profile.incubator_type],
  ['Office information',profile.office_information||address[0]],['Current Address',profile.current_address||address[1]||address[0]],['Pincode',profile.pincode],['Country',profile.country],['City',profile.city],['State',profile.state],['Google Maps',profile.google_maps_url||address[2]],
  ['Website',profile.website],['LinkedIn',profile.linkedin_url],['Instagram',profile.instagram_url],['Facebook',profile.facebook_url],['YouTube',profile.youtube_url],['X (Twitter)',profile.twitter_url],
  ['Mission',profile.mission],['Vision',vision[0]],['Purpose',vision[1]],
  ['Domain',domains[0]],['Programs',domains[1]],['Services',domains[2]],
  ['Contact person',profile.contact_person],['Contact email',profile.contact_email],['Contact phone',profile.contact_phone],
  ['Support email',profile.support_email],['Support phone',profile.support_phone],['Support details',profile.support_details]
 ];
 const groups=[
  {key:'leadership',title:'Incubator Leadership'},
  {key:'managing_team',title:'Managing Team'},
  {key:'board_advisor',title:'Board of Advisors'}
 ];
 const imageSrc=photo=>photo?(photo.startsWith('http')||photo.startsWith('data:')?photo:API_BASE_URL+photo):'';
 return <div className="profile-fields saved-incubator-profile">
  <div className="saved-profile-heading"><div><span className="eyebrow">SAVED INFORMATION</span><h3>{profile.incubator_name}</h3><p>{profile.organization_name}</p></div>{profile.image_url&&<img src={profile.image_url.startsWith('http')?profile.image_url:API_BASE_URL+profile.image_url} alt="Incubator logo"/>}</div>
  {['Basic information','Office and contact','Mission and focus','Support'].map((group,index)=>{
   const slices=[[0,5],[5,18],[18,24],[24,30]][index];
   return <section className="saved-profile-section" key={group}><h3>{group}</h3><div className="saved-profile-grid">{rows.slice(...slices).map(([label,value])=><div className="saved-profile-item" key={label}><small>{label}</small><p>{value||'Not provided'}</p></div>)}</div></section>;
  })}
  <section className="saved-profile-section saved-people-section">
   <h3>Team &amp; Leadership</h3>
   {groups.slice(0,2).map(group=>{const members=people.filter(person=>person.group_key===group.key);return <div className="saved-people-group" key={group.key}>
    <h4>{group.title} <span>({members.length})</span></h4>
    {members.length?<div className="saved-people-grid">{members.map(person=><article className="saved-person-card" key={person.id}>
     {imageSrc(person.photo)?<img src={imageSrc(person.photo)} alt={person.name||'Team member'}/>:<div className="saved-person-placeholder"><Users size={24}/></div>}
     <div className="saved-person-copy"><h5>{person.name||'Unnamed member'}</h5><strong>{[person.designation,person.role].filter(Boolean).join(' · ')}</strong>
      {[['Email',person.email],['Phone',person.phone],['Gender',person.gender],['LinkedIn',person.linkedin]].filter(([,value])=>value).map(([label,value])=><p key={label}><small>{label}:</small> {label==='LinkedIn'?<a href={value} target="_blank" rel="noreferrer">View profile</a>:value}</p>)}
      {person.experience&&<p className="saved-person-experience">{person.experience}</p>}
     </div>
    </article>)}</div>:<p className="saved-profile-empty">No saved {group.title.toLowerCase()} members.</p>}
   </div>})}
  </section>
  <section className="saved-profile-section saved-people-section">
   <h3>Board of Advisors</h3>
   {(()=>{const members=people.filter(person=>person.group_key==='board_advisor');return members.length?<div className="saved-people-grid">{members.map(person=><article className="saved-person-card" key={person.id}>
    {imageSrc(person.photo)?<img src={imageSrc(person.photo)} alt={person.name||'Advisor'}/>:<div className="saved-person-placeholder"><GraduationCap size={24}/></div>}
    <div className="saved-person-copy"><h5>{person.name||'Unnamed advisor'}</h5><strong>{[person.designation,person.role].filter(Boolean).join(' · ')}</strong>
     {[['Email',person.email],['Phone',person.phone],['Gender',person.gender],['LinkedIn',person.linkedin]].filter(([,value])=>value).map(([label,value])=><p key={label}><small>{label}:</small> {label==='LinkedIn'?<a href={value} target="_blank" rel="noreferrer">View profile</a>:value}</p>)}
     {person.experience&&<p className="saved-person-experience">{person.experience}</p>}
    </div>
   </article>)}</div>:<p className="saved-profile-empty">No board advisors have been saved yet.</p>})()}
  </section>
 </div>;
}
function TeamGroup({title,description,roles,groupKey,onCountChange}){
 const empty={name:"",email:"",phone:"",designation:"",role:roles[0]||"",customRole:"",gender:"",customGender:"",experience:"",linkedin:"",photo:""};
 const [draft,setDraft]=useState(empty),[members,setMembers]=useState([]),[showForm,setShowForm]=useState(false),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
 const token=sessionStorage.getItem('access_token');
 useEffect(()=>{let active=true;fetch(`${API_BASE_URL}/incubator/profile/people`,{headers:{Authorization:`Bearer ${token}`}}).then(async r=>{if(!r.ok)throw new Error('Could not load saved team details.');return r.json()}).then(data=>{if(active){const list=data.filter(p=>p.group_key===groupKey);setMembers(list);onCountChange(list.length)}}).catch(()=>{if(active)onCountChange(0)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[groupKey]);
 const update=(key,value)=>setDraft(current=>({...current,[key]:value}));
 const updateRole=value=>setDraft(current=>({...current,role:value,customRole:""}));
 const updatePhoto=e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>5*1024*1024){alert('Please choose an image under 5 MB.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>update("photo",reader.result);reader.readAsDataURL(file)};
 const ready=[draft.name,draft.email,draft.phone,draft.designation,draft.role,draft.experience,draft.linkedin,draft.photo].every(v=>String(v).trim())&&(draft.role!=="Other"||draft.customRole.trim())&&(draft.gender!=="Other"||draft.customGender.trim());
 const add=async()=>{if(!ready)return;setSaving(true);try{const payload={group_key:groupKey,name:draft.name.trim(),email:draft.email.trim(),phone:draft.phone.trim(),designation:draft.designation.trim(),role:draft.role==="Other"?draft.customRole.trim():draft.role,gender:draft.gender==="Other"?draft.customGender.trim():(draft.gender||null),experience:draft.experience.trim(),linkedin:draft.linkedin.trim(),photo:draft.photo};const r=await fetch(`${API_BASE_URL}/incubator/profile/people`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.detail||'Could not save this person.');setMembers(current=>{const next=[...current,data];onCountChange(next.length);return next});setDraft(empty);setShowForm(false)}catch(error){alert(error.message||'Could not save this person.')}finally{setSaving(false)}};
 const remove=async id=>{if(!window.confirm('Remove this person from the profile?'))return;try{const r=await fetch(`${API_BASE_URL}/incubator/profile/people/${id}`,{method:'DELETE',headers:{Authorization:`Bearer ${token}`}});if(!r.ok){const data=await r.json().catch(()=>({}));throw new Error(data.detail||'Could not remove this person.')}setMembers(current=>{const next=current.filter(p=>p.id!==id);onCountChange(next.length);return next})}catch(error){alert(error.message||'Could not remove this person.')}};
 return <section className="team-group"><div className="team-group-head"><div><h4>{title} <span className="required-mark">*</span></h4><p>{description} Add at least one person. All fields are compulsory.</p></div><button type="button" className="btn secondary team-add-btn" onClick={()=>setShowForm(v=>!v)}><Plus size={15}/>{showForm?"Close":"Add Member"}</button></div>
 {showForm&&<div className="team-member-editor"><div className="form-grid">
 <div className="field"><label>Member photo *</label><input type="file" accept="image/*" required onChange={updatePhoto}/>{draft.photo&&<img className="team-photo-preview" src={draft.photo} alt="Member photo preview"/>}</div>
 <div className="field"><label>Full name *</label><input required value={draft.name} onChange={e=>update("name",e.target.value)} placeholder="Full name"/></div>
 <div className="field"><label>Email address *</label><input required type="email" value={draft.email} onChange={e=>update("email",e.target.value)} placeholder="name@example.com"/></div>
 <div className="field"><label>Phone number *</label><input required type="tel" value={draft.phone} onChange={e=>update("phone",e.target.value)} placeholder="Phone number"/></div>
 <div className="field"><label>Designation *</label><input required value={draft.designation} onChange={e=>update("designation",e.target.value)} placeholder="Designation"/></div>
 <div className="field"><label>Role *</label><select required value={draft.role} onChange={e=>updateRole(e.target.value)}>{roles.map(role=><option key={role}>{role}</option>)}</select></div>
 <div className="field"><label>Gender <span className="muted">(Optional)</span></label><select value={draft.gender} onChange={e=>update("gender",e.target.value)}><option value="">Prefer not to say</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></div>
 {draft.gender==="Other"&&<div className="field"><label>Enter gender *</label><input required value={draft.customGender} onChange={e=>update("customGender",e.target.value)} placeholder="Enter gender"/></div>}
 {draft.role==="Other"&&<div className="field"><label>Enter role *</label><input required value={draft.customRole} onChange={e=>update("customRole",e.target.value)} placeholder="Member role"/></div>}
 <div className="field"><label>LinkedIn profile *</label><input required type="url" value={draft.linkedin} onChange={e=>update("linkedin",e.target.value)} placeholder="https://www.linkedin.com/in/..."/></div>
 <div className="field full"><label>Brief experience *</label><textarea required value={draft.experience} onChange={e=>update("experience",e.target.value)} placeholder="Experience and expertise"/></div>
 </div><div className="team-editor-actions"><span>* Every field and photo is compulsory. Image limit: 5 MB.</span><button type="button" className="btn primary" onClick={add} disabled={!ready||saving}>{saving?'Saving...':'Save Member'}</button></div></div>}
 {loading?<div className="team-empty">Loading saved people...</div>:members.length===0?<div className="team-empty"><Users size={18}/><span>No people added yet. Add at least one to continue.</span></div>:<div className="team-member-list">{members.map(member=><div className="team-member-row" key={member.id}><img className="team-member-photo" src={member.photo} alt={member.name}/><div className="team-member-info"><strong>{member.name}</strong><span>{member.designation} · {member.role}</span>{member.gender&&<span>Gender: {member.gender}</span>}<span>{member.email} · {member.phone}</span><span><a href={member.linkedin} target="_blank" rel="noreferrer">View LinkedIn profile</a></span><p>{member.experience}</p></div><button type="button" className="team-remove" onClick={()=>remove(member.id)}>Remove</button></div>)}</div>}</section>
}
function Field({label,placeholder}){return <div className="field"><label>{label}</label><input placeholder={placeholder}/></div>}
function ProgramModal({onClose,onCreate,initialProgram=null}){
 const [name,setName]=useState(initialProgram?.name||'');const [type,setType]=useState(initialProgram?.type||'Incubation');const [startDate,setStartDate]=useState(initialProgram?.startDate||'');const [endDate,setEndDate]=useState(initialProgram?.endDate||'');const [description,setDescription]=useState(initialProgram?.description||'');const [activities,setActivities]=useState(initialProgram?.activities||'');const [eligibility,setEligibility]=useState(initialProgram?.eligibility||'');const [funding,setFunding]=useState(initialProgram?.funding||'');const [participationMode,setParticipationMode]=useState(initialProgram?.participationMode||'Virtual');
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal" style={{width:"min(760px,calc(100vw - 32px))",maxHeight:"90vh",overflowY:"auto"}}><div className="modal-head"><div><span className="eyebrow">PROGRAM MANAGEMENT</span><h2>{initialProgram?'Edit program':'Create a new program'}</h2><p>{initialProgram?'Update the program information below.':'Add the program information that will appear in Program Details.'}</p></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div><form onSubmit={e=>{e.preventDefault();onCreate({name:name.trim(),type,startDate,endDate,description:description.trim(),activities:activities.trim(),eligibility:eligibility.trim(),funding:funding.trim(),participationMode})}}><div style={{display:"flex",justifyContent:"flex-end",marginBottom:12}}><button type="button" className="btn secondary small" onClick={()=>{setName("Karnataka Startup Innovation & Growth Program");setType("Incubation");setStartDate("2027-01-15");setEndDate("2027-07-15");setDescription("A six-month incubation program helping early-stage startups validate ideas, build minimum viable products, strengthen business models and prepare for market entry.");setActivities("1. Startup orientation and needs assessment.\n2. Weekly one-to-one mentoring with industry experts.\n3. Product development and MVP review workshops.\n4. Business model, legal and intellectual property guidance.\n5. Market validation and customer discovery sessions.\n6. Investor readiness, pitch practice and demo day.\nDeliverables: validated business model, working MVP or prototype, progress reports and final investor pitch.");setEligibility("• Karnataka-based or India-based early-stage startups.\n• At least one committed founder working on the venture.\n• Problem-solution clarity and a scalable business idea.\n• Willingness to participate in mentoring and review sessions.\n• Preference for innovation-led ventures in AI, AgriTech, HealthTech, ClimateTech and DeepTech.");setFunding("Illustrative support, subject to approval and program rules:\n• Prototype or product development grant: up to ₹5,00,000.\n• Mentorship and technical support.\n• Investor and grant application guidance.\n• Introductions to funding partners.\n• Funding is not guaranteed and is subject to due diligence.");setParticipationMode("Hybrid");}}><Sparkles size={14}/> Fill Sample Data</button></div><div className="field"><label>Program name *</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Startup Launchpad 2027"/></div><div className="field"><label>Program type *</label><select required value={type} onChange={e=>setType(e.target.value)}><option>Incubation</option><option>Acceleration</option><option>Pre-incubation</option><option>Special cohort</option></select></div><div className="form-grid"><div className="field"><label>Start date *</label><input required type="date" value={startDate} onChange={e=>setStartDate(e.target.value)}/></div><div className="field"><label>End date *</label><input required type="date" min={startDate||undefined} value={endDate} onChange={e=>setEndDate(e.target.value)}/></div></div><div className="field"><label>Short description *</label><textarea required value={description} onChange={e=>setDescription(e.target.value)} placeholder="What will startups gain from this program?"/></div><div style={{borderTop:"1px solid #e8edf3",paddingTop:16,marginTop:18}}><h3 style={{margin:"0 0 14px",fontSize:16}}>Program requirements & support</h3><div className="field"><label>Key Activities & Deliverables *</label><textarea required rows={3} value={activities} onChange={e=>setActivities(e.target.value)} placeholder="Example: Weekly mentoring, product workshops, MVP development and investor pitch sessions."/></div><div className="field"><label>Eligibility Criteria *</label><textarea required rows={3} value={eligibility} onChange={e=>setEligibility(e.target.value)} placeholder="Example: Early-stage startups, committed founding team and a validated problem."/></div><div className="field"><label>Grants & Funding Support *</label><textarea required rows={3} value={funding} onChange={e=>setFunding(e.target.value)} placeholder="Example: Grant support up to ₹5 lakh, investor introductions and funding guidance."/></div><div className="field"><label>Participation Mode *</label><select required value={participationMode} onChange={e=>setParticipationMode(e.target.value)}><option>Virtual</option><option>Physical</option><option>Hybrid</option></select></div></div><div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" type="submit"><Plus size={16}/> {initialProgram?'Update Program':'Save Program'}</button></div></form></div></div>
}
