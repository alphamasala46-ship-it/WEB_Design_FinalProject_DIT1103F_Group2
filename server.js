const express=require('express'), {DatabaseSync}=require('node:sqlite'), crypto=require('node:crypto'), fs=require('node:fs'), path=require('node:path');
const app=express(); fs.mkdirSync('data',{recursive:true}); const db=new DatabaseSync('data/portal.db'); db.exec(`PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name TEXT,email TEXT UNIQUE,password TEXT,role TEXT); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user INTEGER REFERENCES users(id),expires INTEGER); CREATE TABLE IF NOT EXISTS crops(id INTEGER PRIMARY KEY,farmer INTEGER REFERENCES users(id),name TEXT,category TEXT,description TEXT,quantity INTEGER,unit TEXT,price REAL,location TEXT,image TEXT,status TEXT DEFAULT 'available'); CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY,buyer INTEGER REFERENCES users(id),crop INTEGER REFERENCES crops(id),quantity INTEGER,total REAL,status TEXT DEFAULT 'pending'); CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),requestType TEXT,subject TEXT,description TEXT,status TEXT DEFAULT 'submitted');`);
const hash=(p,s=crypto.randomBytes(16).toString('hex'))=>s+':'+crypto.scryptSync(p,s,64).toString('hex'); const verify=(p,h)=>{const a=Buffer.from(hash(p,h.split(':')[0])),b=Buffer.from(h);return a.length===b.length&&crypto.timingSafeEqual(a,b)}; const run=(s,...p)=>db.prepare(s).run(...p), all=(s,...p)=>db.prepare(s).all(...p), one=(s,...p)=>db.prepare(s).get(...p); const clean=u=>u&&({id:u.id,name:u.name,email:u.email,role:u.role});
// Older requests have no coordinates. Add nullable columns without changing those records.
db.exec('PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE');
try {
  const columns = new Set(all('PRAGMA table_info(requests)').map(column => column.name));
  if (!columns.has('latitude')) db.exec('ALTER TABLE requests ADD COLUMN latitude REAL');
  if (!columns.has('longitude')) db.exec('ALTER TABLE requests ADD COLUMN longitude REAL');
  db.exec('COMMIT');
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
}
if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD?.length>=12&&!one('SELECT id FROM users WHERE email=?',process.env.ADMIN_EMAIL.toLowerCase()))run('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)','Administrator',process.env.ADMIN_EMAIL.toLowerCase(),hash(process.env.ADMIN_PASSWORD),'admin');
// Set PUBLIC_ORIGIN to the external URL when HTTPS terminates at a reverse proxy.
const publicOrigin = process.env.PUBLIC_ORIGIN ? new URL(process.env.PUBLIC_ORIGIN).origin : null;
const voiceConfigured = Boolean(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID);
const groqApiKey = process.env.GROQ_API_KEY?.trim();
const openAiApiKey = process.env.OPENAI_API_KEY?.trim();
const tutorApiKey = groqApiKey || (openAiApiKey?.startsWith('gsk_') ? '' : openAiApiKey);
const tutorProvider = groqApiKey ? 'Groq' : 'OpenAI';
const tutorEndpoint = groqApiKey
  ? 'https://api.groq.com/openai/v1/chat/completions'
  : 'https://api.openai.com/v1/chat/completions';
const tutorModel = groqApiKey
  ? process.env.GROQ_MODEL?.trim() || 'llama-3.1-8b-instant'
  : process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  const origin = req.get('origin');
  if (req.method === 'POST' && origin &&
      origin !== publicOrigin && origin !== `${req.protocol}://${req.get('host')}`) {
    return fail(res, 'Request origin is not allowed', 403);
  }
  const token = (req.headers.cookie || '').match(/(?:^|;\s*)sid=([a-f0-9]+)/)?.[1];
  req.token = token;
  req.user = token && one('SELECT users.* FROM users JOIN sessions ON users.id=sessions.user WHERE token=? AND expires>?', token, Date.now());
  next();
});
app.use(express.json({ limit: '8mb' }));
const fail=(res,message,status=400)=>res.status(status).json({message}); const auth=(req,res,next)=>req.user?next():fail(res,'Sign in first',401); const text=(v)=>typeof v==='string'&&v.trim().length>0&&v.length<=4000; const categories=['Grains','Vegetables','Fruits','Roots & Tubers','Legumes'];
const sessionCookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' };

app.post('/api/auth',(req,res)=>{let {action,name,email,password,role}=req.body ?? {};if(action==='logout'){if(req.token)run('DELETE FROM sessions WHERE token=?',req.token);res.clearCookie('sid', sessionCookie);return res.json({ok:true})} if(typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<8||password.length>128)return fail(res,'Invalid email or password');email=email.trim().toLowerCase();let u=one('SELECT * FROM users WHERE email=?',email);if(action==='register'){if(u||!text(name)||!['citizen','farmer','student','teacher','trader','job seeker','business owner'].includes(role))return fail(res,'Invalid registration or email already used');run('INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)',name,email,hash(password),role);u=one('SELECT * FROM users WHERE email=?',email)}else if(action!=='login'||!u||!verify(password,u.password))return fail(res,'Invalid credentials',401);const token=crypto.randomBytes(32).toString('hex');run('INSERT INTO sessions VALUES(?,?,?)',token,u.id,Date.now()+86400000);res.cookie('sid',token,{...sessionCookie,maxAge:86400000});res.json({user:clean(u)})});
app.get('/api/portal',(req,res)=>{const u=req.user;res.set('Cache-Control', 'no-store').json({user:clean(u)||null,voiceConfigured,tutorConfigured:Boolean(u&&tutorApiKey),tutorProvider:u?tutorProvider:null,crops:all('SELECT crops.*,users.name AS farmerName FROM crops JOIN users ON users.id=crops.farmer WHERE status=\'available\' OR farmer=?',u?.id||0),orders:u?all('SELECT orders.*,crops.name FROM orders JOIN crops ON crops.id=orders.crop WHERE buyer=?',u.id):[],requests:u?all('SELECT * FROM requests WHERE owner=?',u.id):[]})});
app.post('/api/crops',auth,(req,res)=>{if(req.user.role!=='farmer')return fail(res,'Farmer account required',403);const {name,category,description,quantity,unit,price,location,image}=req.body;if(![name,description,location].every(text)||!categories.includes(category)||!['kg','bag','basket','bundle','crate'].includes(unit)||!Number.isSafeInteger(quantity)||quantity<1||!Number.isFinite(price)||price<1|| (image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)))return fail(res,'Invalid crop details');run('INSERT INTO crops(farmer,name,category,description,quantity,unit,price,location,image) VALUES(?,?,?,?,?,?,?,?,?)',req.user.id,name,category,description,quantity,unit,price,location,image||null);res.json({ok:true})});
app.post('/api/orders',auth,(req,res)=>{const {cropId,quantity}=req.body;if(!Number.isSafeInteger(quantity)||quantity<1)return fail(res,'Invalid quantity');const c=one('SELECT * FROM crops WHERE id=?',cropId);if(!c||c.status!=='available'||c.quantity<quantity||c.farmer===req.user.id)return fail(res,'Crop unavailable or invalid order');db.exec('BEGIN IMMEDIATE');try{run('UPDATE crops SET quantity=quantity-?,status=CASE WHEN quantity=? THEN \'sold-out\' ELSE status END WHERE id=?',quantity,quantity,c.id);run('INSERT INTO orders(buyer,crop,quantity,total) VALUES(?,?,?,?)',req.user.id,c.id,quantity,Math.round(c.price*quantity*100)/100);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}res.json({ok:true})});
const validCoordinates = (latitude, longitude) =>
  Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
  Number.isFinite(longitude) && Math.abs(longitude) <= 180;

app.post('/api/requests', auth, (req, res) => {
  const { requestType, subject, description, latitude, longitude } = req.body ?? {};
  if (!['complaint', 'birth'].includes(requestType) || ![subject, description].every(text)) {
    return fail(res, 'Invalid request');
  }
  const isComplaint = requestType === 'complaint';
  if (isComplaint && (latitude != null || longitude != null) && !validCoordinates(latitude, longitude)) {
    return fail(res, 'Invalid location coordinates.');
  }
  run('INSERT INTO requests(owner,requestType,subject,description,latitude,longitude) VALUES(?,?,?,?,?,?)',
    req.user.id, requestType, subject, description,
    isComplaint ? latitude ?? null : null, isComplaint ? longitude ?? null : null);
  res.json({ ok: true });
});
app.post('/api/requests/:id/location', auth, (req, res) => {
  const id = Number(req.params.id);
  const { latitude, longitude } = req.body ?? {};
  if (!Number.isSafeInteger(id) || id < 1 || !validCoordinates(latitude, longitude)) {
    return fail(res, 'Invalid complaint or location coordinates.');
  }
  const owner = req.user.id;
  const location = one(`
    UPDATE requests SET latitude = ?, longitude = ?
    WHERE id = ? AND owner = ? AND requestType = 'complaint'
      AND (latitude IS NULL OR longitude IS NULL)
    RETURNING latitude, longitude
  `, latitude, longitude, id, owner) ?? one(`
    SELECT latitude, longitude FROM requests
    WHERE id = ? AND owner = ? AND requestType = 'complaint'
  `, id, owner);
  if (!location) return fail(res, 'Complaint not found.', 404);
  res.set('Cache-Control', 'no-store').json(location);
});
app.get('/api/admin',auth,(req,res)=>req.user.role!=='admin'?fail(res,'Forbidden',403):res.set('Cache-Control', 'no-store').json({users:all('SELECT id,name,email,role FROM users'),crops:all('SELECT id,name,status,quantity FROM crops'),orders:all('SELECT * FROM orders'),requests:all('SELECT * FROM requests')}));
app.post('/api/admin',auth,(req,res)=>{if(req.user.role!=='admin')return fail(res,'Forbidden',403);const {table,id,status}=req.body;const allowed={orders:['pending','confirmed','ready','completed','cancelled'],requests:['submitted','under-review','ready','resolved'],crops:['available','sold-out']};if(!Object.hasOwn(allowed,table)||!allowed[table].includes(status)||!Number.isSafeInteger(id))return fail(res,'Invalid update');run(`UPDATE ${table} SET status=? WHERE id=?`,status,id);res.json({ok:true})});
db.exec('CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,name TEXT,email TEXT,message TEXT)');
app.post('/api/contact',(req,res)=>{const {name,email,message}=req.body;if(![name,email,message].every(text)||!/^\S+@\S+\.\S+$/.test(email))return fail(res,'Invalid contact details');run('INSERT INTO messages(name,email,message) VALUES(?,?,?)',name,email,message);res.json({ok:true})});
db.exec(`CREATE TABLE IF NOT EXISTS resources(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),title TEXT,subject TEXT,kind TEXT,year TEXT,content BLOB); CREATE TABLE IF NOT EXISTS questions(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),body TEXT); CREATE TABLE IF NOT EXISTS answers(id INTEGER PRIMARY KEY,question INTEGER REFERENCES questions(id),owner INTEGER REFERENCES users(id),body TEXT); CREATE TABLE IF NOT EXISTS bookmarks(owner INTEGER REFERENCES users(id),resource INTEGER REFERENCES resources(id),PRIMARY KEY(owner,resource));`);
app.get('/api/learning',auth,(req,res)=>res.json({tutorConfigured:Boolean(tutorApiKey),tutorProvider,resources:all('SELECT id,title,subject,kind,year FROM resources'),questions:all('SELECT questions.*,users.name FROM questions JOIN users ON users.id=questions.owner'),answers:all('SELECT answers.*,users.name FROM answers JOIN users ON users.id=answers.owner'),bookmarks:all('SELECT resource FROM bookmarks WHERE owner=?',req.user.id)}));
app.post('/api/learning',auth,(req,res)=>{const {action,title,subject,kind,year,content,body,id}=req.body;if(action==='upload'){if(![title,subject].every(text)||!['Book','WAEC paper','Notes'].includes(kind)||typeof year!=='string'||year.length>4||typeof content!=='string'||content.length>7000000||req.body.permission!==true)return fail(res,'Invalid resource or missing permission');const b=Buffer.from(content,'base64');if(b.length>5*1024*1024||b.subarray(0,5).toString()!=='%PDF-')return fail(res,'PDF only, maximum 5 MB');run('INSERT INTO resources(owner,title,subject,kind,year,content) VALUES(?,?,?,?,?,?)',req.user.id,title,subject,kind,year,b)}else if(action==='question'&&text(body)){run('INSERT INTO questions(owner,body) VALUES(?,?)',req.user.id,body)}else if(action==='answer'&&text(body)&&Number.isSafeInteger(id)&&one('SELECT id FROM questions WHERE id=?',id)){run('INSERT INTO answers(question,owner,body) VALUES(?,?,?)',id,req.user.id,body)}else if(action==='bookmark'&&Number.isSafeInteger(id)&&one('SELECT id FROM resources WHERE id=?',id)){if(one('SELECT resource FROM bookmarks WHERE owner=? AND resource=?',req.user.id,id))run('DELETE FROM bookmarks WHERE owner=? AND resource=?',req.user.id,id);else run('INSERT INTO bookmarks VALUES(?,?)',req.user.id,id)}else return fail(res,'Invalid action');res.json({ok:true})});
app.get('/api/resource/:id',auth,(req,res)=>{const r=one('SELECT content FROM resources WHERE id=?',Number(req.params.id));if(!r)return fail(res,'Not found',404);res.set('Content-Disposition','attachment; filename="learning-resource.pdf"');res.type('application/pdf').send(Buffer.from(r.content))});
app.post('/api/tutor', auth, async (req, res) => {
  const question = req.body?.question;
  if (!text(question)) return fail(res, 'Enter a question of up to 4,000 characters.');
  const history = req.body.history ?? [];
  if (!Array.isArray(history) || history.length > 6 ||
      history.some(turn => !text(turn?.question) || !text(turn?.answer))) {
    return fail(res, 'The AI tutor received invalid conversation history.');
  }
  if (!tutorApiKey) return fail(res, 'The AI tutor has not been set up yet. Try Community Q&A.', 503);

  try {
    const response = await fetch(tutorEndpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + tutorApiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: tutorModel,
        messages: [
          {
            role: 'system',
            content: 'You are a patient educational tutor for students in Sierra Leone. Explain concepts simply. Break down difficult ideas, give a short example when helpful, and encourage independent learning. Use short paragraphs or numbered steps in plain text, without Markdown styling.'
          },
          ...history.flatMap(turn => [
            { role: 'user', content: turn.question },
            { role: 'assistant', content: turn.answer }
          ]),
          { role: 'user', content: question.trim() }
        ]
      }),
      signal: AbortSignal.timeout(30000)
    });

    if ([401, 403, 404].includes(response.status)) {
      return fail(res, `The AI tutor could not connect. Ask the site administrator to check the ${tutorProvider} API key and model access.`, 502);
    }
    if (response.status === 429) {
      return fail(res, `The AI tutor reached its ${tutorProvider} usage limit. Try again later or ask the site administrator to check API usage.`, 503);
    }
    if (!response.ok) return fail(res, 'The AI tutor is unavailable right now. Try again shortly.', 502);

    const result = await response.json();
    const answer = result.choices?.[0]?.message?.content?.trim();
    if (!answer) return fail(res, 'The AI tutor returned no answer. Try rephrasing your question.', 502);
    res.json({ answer });
  } catch (error) {
    if (error.name === 'TimeoutError') return fail(res, 'The AI tutor took too long to respond. Try again.', 504);
    return fail(res, 'The AI tutor is unavailable right now. Try again shortly.', 502);
  }
});
db.exec('CREATE TABLE IF NOT EXISTS career_documents(id INTEGER PRIMARY KEY,owner INTEGER REFERENCES users(id),title TEXT,kind TEXT,content BLOB)');
const careerAuth=(req,res,next)=>req.user.role==='job seeker'?next():fail(res,'Job seeker account required',403);
app.get('/api/career',auth,careerAuth,(req,res)=>res.json(all('SELECT id,title,kind FROM career_documents WHERE owner=?',req.user.id)));
app.post('/api/career',auth,careerAuth,(req,res)=>{const {title,kind,content}=req.body;if(!text(title)||!['Resume','Certificate','Bachelor degree','Diploma','Other'].includes(kind)||typeof content!=='string'||content.length>7000000)return fail(res,'Invalid document');const b=Buffer.from(content,'base64');if(b.length>5242880||b.subarray(0,5).toString()!=='%PDF-')return fail(res,'PDF only, maximum 5 MB');run('INSERT INTO career_documents(owner,title,kind,content) VALUES(?,?,?,?)',req.user.id,title,kind,b);res.json({ok:true})});
app.get('/api/career/:id',auth,careerAuth,(req,res)=>{const d=one('SELECT content FROM career_documents WHERE id=? AND owner=?',Number(req.params.id),req.user.id);if(!d)return fail(res,'Not found',404);res.set('Content-Disposition','attachment; filename="career-document.pdf"');res.set('Cache-Control','no-store');res.type('application/pdf').send(Buffer.from(d.content))});
const voiceLimits=new Map();
app.post('/api/voice',async(req,res)=>{const phrase=req.body?.text;if(typeof phrase!=='string'||!phrase.trim()||phrase.length>1200)return fail(res,'Enter up to 1200 characters');if(!voiceConfigured)return fail(res,'Custom voice is not configured',503);const now=Date.now(),key=req.user?.id?'user:'+req.user.id:'ip:'+req.ip;for(const [k,v] of voiceLimits)if(now-v.start>60000)voiceLimits.delete(k);const limit=voiceLimits.get(key)||{start:now,count:0};if(limit.count>=6)return fail(res,'Please wait before requesting more audio',429);limit.count++;voiceLimits.set(key,limit);try{const response=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(process.env.ELEVENLABS_VOICE_ID),{method:'POST',headers:{'xi-api-key':process.env.ELEVENLABS_API_KEY,'Content-Type':'application/json',Accept:'audio/mpeg'},body:JSON.stringify({text:phrase,model_id:process.env.ELEVENLABS_MODEL||'eleven_multilingual_v2',voice_settings:{stability:0.55,similarity_boost:0.75}}),signal:AbortSignal.timeout(30000)});if(!response.ok)return fail(res,'Custom voice provider unavailable',502);res.set('Cache-Control','no-store');res.type('audio/mpeg').send(Buffer.from(await response.arrayBuffer()))}catch{return fail(res,'Custom voice unavailable',502)}});
app.use(express.static(path.join(__dirname,'public')));app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return fail(res, 'Invalid JSON');
  if (err.type === 'entity.too.large') return fail(res, 'Request is too large', 413);
  console.error(err.message);
  fail(res, 'Server error', 500);
});

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, '0.0.0.0', error => {
  if (error) {
    console.error(`CivicTrack SL could not start: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`CivicTrack SL is listening on port ${server.address().port}`);
});
