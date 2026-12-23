const cfg = window.AJ_SITE || {};
const { createClient } = supabase;
const client = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
let content = null;
const $ = id => document.getElementById(id);
const emptyContent = () => ({projects:[],portfolio:[],testimonials:[],faqs:[],settings:{tagline:"Your trusted partner for success.",intro:"AJ Solutions is focused on thoughtful, dependable solutions.",whatsapp:"",email:"",phone:"",address:""}});
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function status(msg, bad=false){$("save-status").textContent=msg;$("save-status").style.background=bad?"#fff0ef":"#e9f4ee";$("save-status").style.color=bad?"#a33":"#32714c";}
async function loadContent(){
 const {data,error}=await client.from("site_content").select("data").eq("id","main").maybeSingle();
 if(error) throw error;
 content=data?.data || emptyContent();
 ["projects","portfolio","testimonials","faqs"].forEach(renderList); fillSettings();
}
async function saveContent(){
 status("Saving changes…");
 const {error}=await client.from("site_content").upsert({id:"main",data:content,updated_at:new Date().toISOString()});
 if(error){status("Could not save: "+error.message,true);return false;}
 status("Saved successfully. Website content is now updated.");return true;
}
function renderList(type){
 const root=$(type+"-list"), items=content[type]||[];
 if(!items.length){root.innerHTML='<div class="admin-empty">Nothing here yet. Use the button above to add your first item.</div>';return;}
 root.innerHTML=items.map(item=>`<div class="admin-item"><div><strong>${safe(item.title||item.name||item.question)}</strong><small>${safe(item.status||item.service||item.category||"")}</small></div><div class="admin-actions"><button data-edit="${safe(item.id)}" data-type="${type}">Edit</button><button class="delete" data-delete="${safe(item.id)}" data-type="${type}">Delete</button></div></div>`).join("");
 root.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editItem(type,b.dataset.edit)));
 root.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Delete this item?")){content[type]=items.filter(x=>x.id!==b.dataset.delete);await saveContent();renderList(type);}}));
}
function showForm(type){$(type+"-form").hidden=false;}
function hideForms(){["project","portfolio","testimonial","faq"].forEach(t=>$(t+"-form").hidden=true);}
function id(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random();}
function editItem(type,itemId){
 const item=content[type].find(x=>x.id===itemId);if(!item)return;
 if(type==="projects"){ $("project-id").value=item.id;$("project-title").value=item.title;$("project-status").value=item.status;$("project-description").value=item.description||"";$("project-image").value=item.image||"";$("project-progress").value=item.progress||0;$("project-form-title").textContent="Edit project";}
 if(type==="portfolio"){ $("portfolio-id").value=item.id;$("portfolio-title").value=item.title;$("portfolio-category").value=item.category||"";$("portfolio-description").value=item.description||"";$("portfolio-image").value=item.image||"";$("portfolio-form-title").textContent="Edit portfolio item";}
 if(type==="testimonials"){ $("testimonial-id").value=item.id;$("testimonial-name").value=item.name;$("testimonial-service").value=item.service||"";$("testimonial-quote").value=item.quote;$("testimonial-rating").value=item.rating||5;$("testimonial-form-title").textContent="Edit review";}
 if(type==="faqs"){ $("faq-id").value=item.id;$("faq-question").value=item.question;$("faq-answer").value=item.answer;$("faq-form-title").textContent="Edit FAQ";}
 hideForms();showForm(type);
}
function fillSettings(){const s=content.settings||{};$("setting-tagline").value=s.tagline||"";$("setting-intro").value=s.intro||"";$("setting-whatsapp").value=s.whatsapp||"";$("setting-email").value=s.email||"";$("setting-phone").value=s.phone||"";$("setting-address").value=s.address||"";}
function add(type){hideForms();const form=$(type+"-form");form.reset();$(type+"-id").value="";$(type+"-form-title").textContent="Add "+({project:"project",portfolio:"portfolio item",testimonial:"review",faq:"FAQ"}[type]);showForm(type);}
function upsert(type,item){const arr=content[type]||[];const idx=arr.findIndex(x=>x.id===item.id);if(idx>=0)arr[idx]=item;else arr.unshift(item);content[type]=arr;}
$("login-form").addEventListener("submit",async e=>{e.preventDefault();$("login-message").textContent="Signing in…";const {error}=await client.auth.signInWithPassword({email:$("login-email").value,password:$("login-password").value});if(error){$("login-message").textContent=error.message;return;}await boot();});
$("logout").addEventListener("click",async()=>{await client.auth.signOut();location.reload();});
async function boot(){
 const {data:{user}}=await client.auth.getUser();
 if(!user){$("login-panel").hidden=false;$("dashboard").hidden=true;return;}
 $("login-panel").hidden=true;$("dashboard").hidden=false;
 try{await loadContent();}catch(e){status("Connection error: "+e.message,true);}
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");["projects","portfolio","testimonials","faqs","settings"].forEach(t=>$("tab-"+t).hidden=t!==b.dataset.tab);}));
["project","portfolio","testimonial","faq"].forEach(t=>{ $("add-"+t).addEventListener("click",()=>add(t));$(t+"-form").querySelector(".cancel-editor").addEventListener("click",()=>$(t+"-form").hidden=true);});
$("project-form").addEventListener("submit",async e=>{e.preventDefault();upsert("projects",{id:$("project-id").value||id(),title:$("project-title").value,status:$("project-status").value,description:$("project-description").value,image:$("project-image").value,progress:Number($("project-progress").value||0)});if(await saveContent()){renderList("projects");$("project-form").hidden=true;}});
$("portfolio-form").addEventListener("submit",async e=>{e.preventDefault();upsert("portfolio",{id:$("portfolio-id").value||id(),title:$("portfolio-title").value,category:$("portfolio-category").value,description:$("portfolio-description").value,image:$("portfolio-image").value});if(await saveContent()){renderList("portfolio");$("portfolio-form").hidden=true;}});
$("testimonial-form").addEventListener("submit",async e=>{e.preventDefault();upsert("testimonials",{id:$("testimonial-id").value||id(),name:$("testimonial-name").value,service:$("testimonial-service").value,quote:$("testimonial-quote").value,rating:Number($("testimonial-rating").value)});if(await saveContent()){renderList("testimonials");$("testimonial-form").hidden=true;}});
$("faq-form").addEventListener("submit",async e=>{e.preventDefault();upsert("faqs",{id:$("faq-id").value||id(),question:$("faq-question").value,answer:$("faq-answer").value});if(await saveContent()){renderList("faqs");$("faq-form").hidden=true;}});
$("settings-form").addEventListener("submit",async e=>{e.preventDefault();content.settings={tagline:$("setting-tagline").value,intro:$("setting-intro").value,whatsapp:$("setting-whatsapp").value,email:$("setting-email").value,phone:$("setting-phone").value,address:$("setting-address").value};await saveContent();});
boot();
