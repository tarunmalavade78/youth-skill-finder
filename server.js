'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { URL } = require('node:url');
const {Pool} = require('pg');
const ROOT = __dirname;
// Read simple KEY=value settings without requiring a dotenv package.
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !Object.prototype.hasOwnProperty.call(process.env, match[1])) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PORT = Number(process.env.PORT || 3000);
const NODE_ENV = process.env.NODE_ENV || 'development';
const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'DemoAdmin!2026';
const SESSION_SECRET = process.env.SESSION_SECRET || 'local-demo-only-change-this-secret';
if (NODE_ENV === 'production' && (!DATABASE_URL || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16 || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('Production requires DATABASE_URL, a configured admin email, an admin password of at least 16 characters, and a session secret of at least 32 characters.');
}
const pool = DATABASE_URL ? new Pool({
 connectionString:DATABASE_URL,
 ssl:NODE_ENV==='production'?{rejectUnauthorized:false}:undefined
}) : null;
const sessions = new Map();
const demo = {
 users: [], profiles: [], issues: [],
 opportunities: [
  {id:'c_web',type:'course',title:'Web Development Foundations',provider:'OpenLearn Studio',category:'Technology',mode:'Online',level:'Beginner',cost:'Free',certificate:'Certificate of completion',duration:'6 weeks',skills:['HTML','CSS','JavaScript'],description:'Build accessible websites and publish your first portfolio project.',url:'https://developer.mozilla.org/en-US/docs/Learn'},
  {id:'c_data',type:'course',title:'Data Skills with Spreadsheets',provider:'SkillSpring Academy',category:'Data',mode:'Online',level:'Beginner',cost:'Paid · ₹799',certificate:'Digital skills certificate',duration:'4 weeks',skills:['Data','Business'],description:'Learn data cleaning, charts and practical spreadsheet analysis.',url:'https://www.khanacademy.org/college-careers-more/career-content'},
  {id:'c_design',type:'course',title:'Visual Design Essentials',provider:'CreateLab',category:'Design',mode:'Online',level:'Beginner',cost:'Free',certificate:'Participation certificate',duration:'3 weeks',skills:['Design','Communication'],description:'Explore visual hierarchy, color and prototyping through small projects.',url:'https://www.canva.com/designschool/'},
  {id:'i_web',type:'internship',title:'Junior Web Project Intern',provider:'BrightPath Collective',category:'Technology',mode:'Remote',level:'Beginner',cost:'Paid stipend · ₹5,000/month',certificate:'Internship completion certificate',duration:'8 weeks',skills:['HTML','CSS','JavaScript'],description:'Work on a supervised community website project with weekly mentoring.',url:'https://internshala.com/'},
  {id:'i_data',type:'internship',title:'Data Research Intern',provider:'Civic Data Lab',category:'Data',mode:'Hybrid',level:'Beginner',cost:'Unpaid · learning opportunity',certificate:'Experience letter on completion',duration:'6 weeks',skills:['Data','Research'],description:'Help organize publicly available information for a small research project.',url:'https://internshala.com/'},
  {id:'i_design',type:'internship',title:'Design Assistant Intern',provider:'PixelSeed Studio',category:'Design',mode:'Remote',level:'Beginner',cost:'Paid stipend · ₹3,000/month',certificate:'Internship completion certificate',duration:'6 weeks',skills:['Design','Communication'],description:'Support a mentor with wireframes and social impact campaign visuals.',url:'https://internshala.com/'}
 ]
};
if (!pool) {
 fs.mkdirSync(DATA_DIR, {recursive:true});
 if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(demo,null,2));
}
function db(){return JSON.parse(fs.readFileSync(DB_FILE,'utf8'));}
function save(d){fs.writeFileSync(DB_FILE,JSON.stringify(d,null,2));}
async function initDatabase(){
 await pool.query(`
  CREATE TABLE IF NOT EXISTS ysf_users (email text PRIMARY KEY, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS ysf_profiles (email text PRIMARY KEY, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS ysf_issues (id text PRIMARY KEY, created_at timestamptz NOT NULL, data jsonb NOT NULL);
  CREATE TABLE IF NOT EXISTS ysf_opportunities (position bigserial PRIMARY KEY, id text UNIQUE NOT NULL, data jsonb NOT NULL);
  CREATE INDEX IF NOT EXISTS ysf_issues_created_at_idx ON ysf_issues (created_at DESC);
 `);
 const result=await pool.query('SELECT COUNT(*)::int AS count FROM ysf_opportunities');
 if(result.rows[0].count===0){
  for(const opportunity of [...demo.opportunities].reverse()){
   await pool.query('INSERT INTO ysf_opportunities (id,data) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING',[opportunity.id,opportunity]);
  }
 }
}
async function getOpportunities(){
 if(!pool)return db().opportunities;
 const {rows}=await pool.query('SELECT data FROM ysf_opportunities ORDER BY position DESC');
 return rows.map(row=>row.data);
}
async function findUser(email){
 if(!pool)return db().users.find(user=>user.email===email)||null;
 const {rows}=await pool.query('SELECT data FROM ysf_users WHERE email=$1',[email]);
 return rows[0]?.data||null;
}
async function createUser(user){
 if(!pool){
  const data=db();
  if(data.users.some(existing=>existing.email===user.email))return false;
  data.users.push(user);
  save(data);
  return true;
 }
 try{
  await pool.query('INSERT INTO ysf_users (email,data) VALUES ($1,$2)',[user.email,user]);
  return true;
 }catch(error){
  if(error.code==='23505')return false;
  throw error;
 }
}
async function getProfile(email){
 if(!pool)return db().profiles.find(profile=>profile.email===email)||null;
 const {rows}=await pool.query('SELECT data FROM ysf_profiles WHERE email=$1',[email]);
 return rows[0]?.data||null;
}
async function saveProfile(profile){
 if(!pool){
  const data=db(),index=data.profiles.findIndex(item=>item.email===profile.email);
  if(index>=0)data.profiles[index]=profile;
  else data.profiles.push(profile);
  save(data);
  return;
 }
 await pool.query('INSERT INTO ysf_profiles (email,data) VALUES ($1,$2) ON CONFLICT (email) DO UPDATE SET data=EXCLUDED.data',[profile.email,profile]);
}
async function createIssue(issue){
 if(!pool){
  const data=db();
  data.issues.unshift(issue);
  save(data);
  return;
 }
 await pool.query('INSERT INTO ysf_issues (id,created_at,data) VALUES ($1,$2,$3)',[issue.id,issue.createdAt,issue]);
}
async function getAdminData(){
 if(!pool){
  const data=db();
  return {
   users:data.users.map(({password,...user})=>({...user,profile:data.profiles.find(profile=>profile.email===user.email)||null})),
   issues:data.issues,
   opportunities:data.opportunities
  };
 }
 const [users,profiles,issues,opportunities]=await Promise.all([
  pool.query("SELECT data FROM ysf_users ORDER BY data->>'createdAt'"),
  pool.query('SELECT data FROM ysf_profiles'),
  pool.query('SELECT data FROM ysf_issues ORDER BY created_at DESC'),
  pool.query('SELECT data FROM ysf_opportunities ORDER BY position DESC')
 ]);
 const profileByEmail=new Map(profiles.rows.map(row=>[row.data.email,row.data]));
 return {
  users:users.rows.map(({data})=>{
   const {password,...user}=data;
   return {...user,profile:profileByEmail.get(user.email)||null};
  }),
  issues:issues.rows.map(row=>row.data),
  opportunities:opportunities.rows.map(row=>row.data)
 };
}
async function addOpportunity(opportunity){
 if(!pool){
  const data=db();
  data.opportunities.unshift(opportunity);
  save(data);
  return;
 }
 await pool.query('INSERT INTO ysf_opportunities (id,data) VALUES ($1,$2)',[opportunity.id,opportunity]);
}
async function removeOpportunity(id){
 if(!pool){
  const data=db(),before=data.opportunities.length;
  data.opportunities=data.opportunities.filter(opportunity=>opportunity.id!==id);
  if(before===data.opportunities.length)return false;
  save(data);
  return true;
 }
 const result=await pool.query('DELETE FROM ysf_opportunities WHERE id=$1',[id]);
 return result.rowCount>0;
}
async function setIssueStatus(id,status){
 if(!pool){
  const data=db(),issue=data.issues.find(item=>item.id===id);
  if(!issue)return false;
  issue.status=status;
  save(data);
  return true;
 }
 const result=await pool.query("UPDATE ysf_issues SET data=jsonb_set(data,'{status}',to_jsonb($2::text),true) WHERE id=$1",[id,status]);
 return result.rowCount>0;
}
function send(res,status,payload,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store',...headers});res.end(JSON.stringify(payload));}
function cookie(req,name){const raw=req.headers.cookie||'';const x=raw.split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='));return x?decodeURIComponent(x.slice(name.length+1)):'';}
function sign(value){return crypto.createHmac('sha256',SESSION_SECRET).update(value).digest('hex');}
function setSession(res,session){const value=Buffer.from(JSON.stringify(session)).toString('base64url'); const token=value+'.'+sign(value);const secure=NODE_ENV==='production'?'; Secure':'';res.setHeader('Set-Cookie',`ysf_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200${secure}`);}
function getSession(req){try{const token=cookie(req,'ysf_session');const [value,mac]=token.split('.');if(!value||!crypto.timingSafeEqual(Buffer.from(mac||''),Buffer.from(sign(value))))return null;const s=JSON.parse(Buffer.from(value,'base64url').toString());return s.exp>Date.now()?s:null;}catch{return null;}}
function auth(req,role){const s=getSession(req);return s&&(!role||s.role===role)?s:null;}
function parseBody(req){return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>20000){reject(new Error('Request too large'));req.destroy();}});req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'));}catch{reject(new Error('Invalid JSON'));}});});}
function clean(v,max=200){return typeof v==='string'?v.trim().slice(0,max):'';}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&v.length<255;}
function hashPassword(password,salt=crypto.randomBytes(16).toString('hex')){return new Promise((resolve,reject)=>crypto.scrypt(password,salt,64,(e,key)=>e?reject(e):resolve({salt,hash:key.toString('hex')})));}
async function passwordOk(password,rec){const h=await hashPassword(password,rec.salt);return crypto.timingSafeEqual(Buffer.from(h.hash,'hex'),Buffer.from(rec.hash,'hex'));}
function searchTerms(value){return String(value||'').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];}
function recommend(opportunities,profile){
 const listings=opportunities.map((opportunity,index)=>{
  const listingText=[opportunity.title,opportunity.provider,opportunity.category,opportunity.mode,opportunity.level,opportunity.cost,opportunity.certificate,opportunity.duration,opportunity.description,...(opportunity.skills||[])].join(' ');
  const listingTerms=new Set(searchTerms(listingText));
  const listingSkills=new Set((opportunity.skills||[]).map(skill=>searchTerms(skill).join(' ')));
  const category=searchTerms(opportunity.category).join(' ');
  let score=0;
  for(const skill of profile.skills){if(listingSkills.has(searchTerms(skill).join(' ')))score+=5;}
  for(const interest of profile.interests){const term=searchTerms(interest).join(' ');if(term&&(category.includes(term)||listingSkills.has(term)))score+=4;}
  if(profile.mode&&searchTerms(profile.mode).join(' ')===searchTerms(opportunity.mode).join(' '))score+=2;
  const details=[profile.education,profile.study,profile.location,profile.mode,profile.experience,...profile.interests,...profile.skills];
  for(const term of new Set(details.flatMap(searchTerms))){if(term.length>1&&listingTerms.has(term))score+=1;}
  return{opportunity,index,score};
 });
 return listings.filter(item=>item.score>0).sort((a,b)=>b.score-a.score||a.index-b.index).map(item=>item.opportunity);
}
function requireAuth(req,res,role){const s=auth(req,role);if(!s)send(res,401,{error:'Please sign in again.'});return s;}
async function api(req,res,url){const p=url.pathname;
 if(req.method==='GET'&&p==='/api/session'){const s=getSession(req);return send(res,200,{user:s?{role:s.role,email:s.email,name:s.name}:null});}
 if(req.method==='POST'&&p==='/api/register'){const b=await parseBody(req),name=clean(b.name,80),email=clean(b.email,254).toLowerCase(),password=String(b.password||'');if(name.length<2||!validEmail(email)||password.length<10)return send(res,400,{error:'Enter your name, a valid email, and a password with at least 10 characters.'});if(await findUser(email))return send(res,409,{error:'An account with that email already exists.'});const pw=await hashPassword(password),user={id:crypto.randomUUID(),name,email,password:pw,createdAt:new Date().toISOString()};if(!await createUser(user))return send(res,409,{error:'An account with that email already exists.'});setSession(res,{role:'student',email,name,exp:Date.now()+43200000});return send(res,201,{ok:true});}
 if(req.method==='POST'&&p==='/api/login'){const b=await parseBody(req),email=clean(b.email,254).toLowerCase(),password=String(b.password||''),u=await findUser(email);if(!u||!(await passwordOk(password,u.password)))return send(res,401,{error:'Email or password is incorrect.'});setSession(res,{role:'student',email:u.email,name:u.name,exp:Date.now()+43200000});return send(res,200,{ok:true});}
 if(req.method==='POST'&&p==='/api/admin/login'){const b=await parseBody(req);if(clean(b.email,254).toLowerCase()!==ADMIN_EMAIL.toLowerCase()||String(b.password||'')!==ADMIN_PASSWORD)return send(res,401,{error:'Admin email or password is incorrect.'});setSession(res,{role:'admin',email:ADMIN_EMAIL,name:'Administrator',exp:Date.now()+43200000});return send(res,200,{ok:true});}
 if(req.method==='POST'&&p==='/api/logout'){const secure=NODE_ENV==='production'?'; Secure':'';res.setHeader('Set-Cookie',`ysf_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);return send(res,200,{ok:true});}
 if(req.method==='GET'&&p==='/api/opportunities')return send(res,200,{opportunities:await getOpportunities()});
 if(req.method==='POST'&&p==='/api/profile'){const s=requireAuth(req,res,'student');if(!s)return;const b=await parseBody(req);const fields={education:clean(b.education,120),study:clean(b.study,120),interests:Array.isArray(b.interests)?b.interests.map(x=>clean(x,40)).slice(0,8):[],skills:Array.isArray(b.skills)?b.skills.map(x=>clean(x,40)).slice(0,10):[],location:clean(b.location,100),mode:clean(b.mode,50),experience:clean(b.experience,500)};if(!fields.education||!fields.study||!fields.interests.length||!fields.skills.length)return send(res,400,{error:'Complete education, study area, interests, and skills.'});const row={email:s.email,...fields,updatedAt:new Date().toISOString()};await saveProfile(row);return send(res,200,{ok:true,recommendations:recommend(await getOpportunities(),fields)});}
 if(req.method==='GET'&&p==='/api/profile'){const s=requireAuth(req,res,'student');if(!s)return;return send(res,200,{profile:await getProfile(s.email)});}
 if(req.method==='POST'&&p==='/api/issues'){const s=requireAuth(req,res,'student');if(!s)return;const b=await parseBody(req),subject=clean(b.subject,120),message=clean(b.message,2000),category=clean(b.category,60);if(subject.length<4||message.length<10)return send(res,400,{error:'Add a short subject and a message of at least 10 characters.'});await createIssue({id:crypto.randomUUID(),email:s.email,subject,message,category,status:'Open',createdAt:new Date().toISOString()});return send(res,201,{ok:true});}
 if(req.method==='GET'&&p==='/api/admin/data'){if(!requireAuth(req,res,'admin'))return;return send(res,200,await getAdminData());}
 if(req.method==='POST'&&p==='/api/admin/opportunities'){if(!requireAuth(req,res,'admin'))return;const b=await parseBody(req),type=['course','internship'].includes(b.type)?b.type:'',title=clean(b.title,120),provider=clean(b.provider,100),category=clean(b.category,60),cost=clean(b.cost,80),certificate=clean(b.certificate,120),description=clean(b.description,500),url=clean(b.url,300);if(!type||title.length<3||!provider||!category||!cost||!certificate||description.length<10)return send(res,400,{error:'Complete all required opportunity fields.'});if(url&&!/^https:\/\//i.test(url))return send(res,400,{error:'Opportunity links must use https://'});const o={id:crypto.randomUUID(),type,title,provider,category,mode:clean(b.mode,40)||'Online',level:clean(b.level,40)||'Beginner',cost,certificate,duration:clean(b.duration,40)||'Flexible',skills:Array.isArray(b.skills)?b.skills.map(x=>clean(x,40)).filter(Boolean).slice(0,10):[],description,url};await addOpportunity(o);return send(res,201,{opportunity:o});}
 const del=p.match(/^\/api\/admin\/opportunities\/([\w-]+)$/);if(req.method==='DELETE'&&del){if(!requireAuth(req,res,'admin'))return;if(!await removeOpportunity(del[1]))return send(res,404,{error:'Opportunity not found.'});return send(res,200,{ok:true});}
 const issue=p.match(/^\/api\/admin\/issues\/([\w-]+)$/);if(req.method==='PATCH'&&issue){if(!requireAuth(req,res,'admin'))return;const b=await parseBody(req),status=b.status==='Resolved'?'Resolved':'Open';if(!await setIssueStatus(issue[1],status))return send(res,404,{error:'Issue not found.'});return send(res,200,{ok:true});}
 return send(res,404,{error:'Not found'});
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(req.method==='GET'&&url.pathname==='/healthz')return send(res,200,{ok:true});if(url.pathname.startsWith('/api/'))return await api(req,res,url);let rel=decodeURIComponent(url.pathname);if(rel==='/'||rel==='/student')rel='/student.html';if(rel==='/admin')rel='/admin.html';const file=path.resolve(ROOT,'public','.'+rel);if(!file.startsWith(path.resolve(ROOT,'public')+path.sep))return send(res,403,{error:'Forbidden'});fs.readFile(file,(e,data)=>{if(e)return send(res,404,{error:'Page not found'});res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"});res.end(data);});}catch(e){console.error('Request failed:',e);send(res,500,{error:e.message==='Request too large'?'Request too large.':'Something went wrong.'});}});
async function start(){
 if(pool)await initDatabase();
 server.listen(PORT,'0.0.0.0',()=>console.log(`Youth Skill Finder is running on port ${PORT}`));
}
start().catch(error=>{console.error('Failed to start Youth Skill Finder:',error);process.exit(1);});
