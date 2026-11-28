const starterPosts = [
 {id:1,category:"Style",title:"A simple guide to finding your personal style",excerpt:"Build a wardrobe that feels like you with a few practical questions and easy starting points.",read:"5 min read",symbol:"✳",art:"art-style"},
 {id:2,category:"Grooming",title:"The no-fuss basics of a daily grooming routine",excerpt:"A straightforward routine is often the one you can actually stick with. Start with the essentials.",read:"4 min read",symbol:"✦",art:"art-groom"},
 {id:3,category:"Lifestyle",title:"Small habits that make ordinary days feel better",excerpt:"A few realistic ways to bring more intention, calm and enjoyment into your everyday routine.",read:"6 min read",symbol:"☼",art:"art-life"},
 {id:4,category:"Style",title:"How to make more outfits from fewer pieces",excerpt:"Try versatile combinations, thoughtful layering and a little planning before you shop.",read:"5 min read",symbol:"◇",art:"art-tips"},
 {id:5,category:"Grooming",title:"A beginner-friendly guide to skin care labels",excerpt:"Learn what common product labels mean and how to choose based on your own needs.",read:"7 min read",symbol:"❋",art:"art-care"},
 {id:6,category:"Lifestyle",title:"Create a space that helps you reset",excerpt:"Simple desk and room ideas for a space that feels more comfortable and more you.",read:"4 min read",symbol:"⌂",art:"art-mood"}
];
let posts = [...starterPosts];
try { const saved = JSON.parse(localStorage.getItem("dailyAestheticPosts") || "null"); if(saved) posts = saved; } catch(e) {}
let activeFilter = "All";
const grid = document.getElementById("articleGrid");
const empty = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
function renderPosts(){
 const term = (searchInput?.value || "").trim().toLowerCase();
 const visible = posts.filter(p => (activeFilter==="All" || p.category===activeFilter) && (p.title+" "+p.excerpt+" "+p.category).toLowerCase().includes(term));
 grid.innerHTML = visible.map((p,i)=>`<article class="article-card"><div class="article-art ${p.art || "art-style"}"><small>${p.category.toUpperCase()}</small><span>${p.symbol || "✳"}</span></div><div class="article-meta"><span>${p.category.toUpperCase()}</span><span>${p.read || "4 min read"}</span></div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.excerpt)}</p><a class="read-link" href="#edit-picks">Explore this topic ↗</a></article>`).join("");
 empty.hidden = visible.length !== 0;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
renderPosts();
document.querySelectorAll(".filter-chip").forEach(btn=>btn.addEventListener("click",()=>{activeFilter=btn.dataset.filter;document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b===btn));renderPosts();}));
document.querySelectorAll(".category-tile").forEach(btn=>btn.addEventListener("click",()=>{activeFilter=btn.dataset.category;document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter===activeFilter));document.getElementById("latest").scrollIntoView({behavior:"smooth"});renderPosts();}));
searchInput.addEventListener("input",renderPosts);
const searchPanel=document.getElementById("searchPanel");
document.getElementById("searchOpen").addEventListener("click",()=>{searchPanel.classList.add("visible");searchInput.focus();document.getElementById("latest").scrollIntoView({behavior:"smooth"});});
document.getElementById("searchClose").addEventListener("click",()=>{searchPanel.classList.remove("visible");searchInput.value="";renderPosts();});
document.getElementById("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("dailyAestheticTheme",document.body.classList.contains("dark")?"dark":"light");});
if(localStorage.getItem("dailyAestheticTheme")==="dark") document.body.classList.add("dark");
document.getElementById("themeToggle").textContent=document.body.classList.contains("dark")?"☀":"☾";
document.getElementById("themeToggle").addEventListener("click",e=>e.currentTarget.textContent=document.body.classList.contains("dark")?"☀":"☾");
document.getElementById("menuToggle").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".main-nav").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMessage").textContent="Thanks! This demo isn't connected to an email service yet.";});
const dialog=document.getElementById("adminDialog");
document.getElementById("adminOpen").addEventListener("click",()=>{renderAdmin();dialog.showModal();});
document.getElementById("articleForm").addEventListener("submit",e=>{e.preventDefault();const category=document.getElementById("postCategory").value;const palettes={Style:["art-style","✳"],Grooming:["art-groom","✦"],Lifestyle:["art-life","☼"]};posts.unshift({id:Date.now(),category,title:document.getElementById("postTitle").value.trim(),excerpt:document.getElementById("postExcerpt").value.trim(),read:document.getElementById("postRead").value.trim()||"4 min read",art:palettes[category][0],symbol:palettes[category][1]});savePosts();e.target.reset();document.getElementById("postRead").value="4 min read";renderPosts();renderAdmin();});
function savePosts(){localStorage.setItem("dailyAestheticPosts",JSON.stringify(posts));}
function renderAdmin(){document.getElementById("adminPosts").innerHTML=posts.map(p=>`<div class="admin-post-row"><span><b>${escapeHTML(p.title)}</b><br><small>${p.category}</small></span><button data-delete="${p.id}">Delete</button></div>`).join("");document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{posts=posts.filter(p=>p.id!==Number(b.dataset.delete));savePosts();renderAdmin();renderPosts();}));}
