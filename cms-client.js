(async function(){
 const cfg=window.AJ_SITE||{};
 if(!cfg.supabaseUrl||cfg.supabaseUrl.includes("YOUR-PROJECT")||!cfg.supabaseAnonKey||cfg.supabaseAnonKey.includes("YOUR_SUPABASE"))return;
 const {createClient}=supabase;const db=createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
 const {data,error}=await db.from("site_content").select("data").eq("id","main").maybeSingle();
 if(error||!data?.data)return;
 const d=data.data;
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const projects=d.projects||[],portfolio=d.portfolio||[],reviews=d.testimonials||[],faqs=d.faqs||[],settings=d.settings||{};
 const cards=(items,kind)=>items.map(x=>{
   if(kind==="project")return `<article class="project-card"><div class="project-visual" style="${x.image?`background-image:linear-gradient(#07162f55,#07162f99),url('${esc(x.image)}');background-size:cover;background-position:center`:''}"><span>AJ SOLUTIONS</span><b>${esc(x.status)}</b></div><div class="project-info"><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p>${x.status==="Ongoing"?`<div class="progress" style="margin-top:15px"><i style="width:${Math.min(100,Math.max(0,Number(x.progress)||0))}%"></i></div>`:""}</div></article>`;
   if(kind==="portfolio")return `<article class="portfolio-tile" style="${x.image?`background-image:linear-gradient(#07162f66,#07162fcc),url('${esc(x.image)}');background-size:cover;background-position:center`:''}"><span>${esc(x.category||"PORTFOLIO")}</span><h2>${esc(x.title)}</h2><p>${esc(x.description)}</p></article>`;
   return `<article class="quote-card"><div class="stars">${"★".repeat(Math.min(5,Math.max(1,Number(x.rating)||5)))}</div><blockquote>“${esc(x.quote)}”</blockquote><p class="quote-name">${esc(x.name)}<small>${esc(x.service||"AJ Solutions client")}</small></p></article>`;
 }).join("");
 const projectTarget=document.querySelector("#cms-projects");
 if(projectTarget){const complete=projects.filter(x=>x.status==="Complete"),ongoing=projects.filter(x=>x.status==="Ongoing"),pending=projects.filter(x=>x.status==="Pending");projectTarget.innerHTML=`<h2>Complete projects</h2><div class="project-grid">${cards(complete,"project")||"<p>Completed projects will be added soon.</p>"}</div><h2 class="cms-subhead">Ongoing projects</h2><div class="project-grid">${cards(ongoing,"project")||"<p>No ongoing projects currently listed.</p>"}</div><h2 class="cms-subhead">Pending projects</h2><div class="project-grid">${cards(pending,"project")||"<p>No pending projects currently listed.</p>"}</div>`;}
 const portfolioTarget=document.querySelector("#cms-portfolio");if(portfolioTarget)portfolioTarget.innerHTML=portfolio.length?cards(portfolio,"portfolio"):"<p>Portfolio examples will be added soon.</p>";
 const reviewTarget=document.querySelector("#cms-reviews");if(reviewTarget)reviewTarget.innerHTML=reviews.length?cards(reviews,"review"):"<p>Client reviews will be added soon.</p>";
 const faqTarget=document.querySelector("#cms-faqs");if(faqTarget)faqTarget.innerHTML=faqs.map(x=>`<details><summary>${esc(x.question)}</summary><p>${esc(x.answer)}</p></details>`).join("")||"<p>FAQs will be added soon.</p>";
 document.querySelectorAll("[data-company-tagline]").forEach(el=>el.textContent=settings.tagline||el.textContent);
 document.querySelectorAll("[data-company-intro]").forEach(el=>el.textContent=settings.intro||el.textContent);
 const wa=document.querySelectorAll("[data-cms-whatsapp]");wa.forEach(el=>{if(settings.whatsapp){el.href="https://wa.me/"+settings.whatsapp.replace(/\D/g,"");el.textContent=el.dataset.label||"WhatsApp AJ Solutions";}});
 const em=document.querySelectorAll("[data-cms-email]");em.forEach(el=>{if(settings.email){el.href="mailto:"+settings.email;el.textContent=el.dataset.label||settings.email;}});
})();