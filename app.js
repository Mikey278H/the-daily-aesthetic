const GITHUB_OWNER = "Mikey278H";
const GITHUB_REPO = "the-daily-aesthetic";
const POSTS_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/content/posts?ref=main`;

const starterPosts = [
 {id:"starter-1",category:"Style",title:"A simple guide to finding your personal style",excerpt:"Build a wardrobe that feels like you with a few practical questions and easy starting points.",read:"5 min read",symbol:"✳",art:"art-style",body:"A personal style is something you discover over time. Start with clothes you feel comfortable wearing, notice the colours and shapes you naturally reach for, and build from there."},
 {id:"starter-2",category:"Grooming",title:"The no-fuss basics of a daily grooming routine",excerpt:"A straightforward routine is often the one you can actually stick with. Start with the essentials.",read:"4 min read",symbol:"✦",art:"art-groom",body:"A simple routine can be easier to maintain than a complicated one. Focus on basic care, consistency and products that suit your needs."},
 {id:"starter-3",category:"Lifestyle",title:"Small habits that make ordinary days feel better",excerpt:"A few realistic ways to bring more intention, calm and enjoyment into your everyday routine.",read:"6 min read",symbol:"☼",art:"art-life",body:"Small, realistic habits can make everyday routines feel more intentional. Choose one manageable change and give it time to become familiar."}
];

let posts = [...starterPosts];
let activeFilter = "All";
const grid = document.getElementById("articleGrid");
const empty = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const articleDialog = document.getElementById("articleDialog");
const articleContent = document.getElementById("articleContent");

function escapeHTML(value) {
 return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function parseFrontMatter(markdown) {
 const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)([\s\S]*)$/);
 if (!match) return {meta:{}, body:markdown};
 const meta = {};
 let currentKey = null;
 for (const line of match[1].split(/\r?\n/)) {
   const pair = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
   if (pair) {
     currentKey = pair[1];
     let val = pair[2].trim();
     if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1,-1);
     meta[currentKey] = val;
   }
 }
 return {meta, body:match[2].trim()};
}
function markdownToHTML(markdown) {
 const lines = String(markdown || "").replace(/\r/g,"").split("\n");
 const out = [];
 let inList = false;
 const inline = s => escapeHTML(s)
   .replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
   .replace(/\*(.+?)\*/g,"<em>$1</em>")
   .replace(/`([^`]+)`/g,"<code>$1</code>");
 for (const raw of lines) {
   const line = raw.trim();
   if (/^[-*]\s+/.test(line)) {
     if (!inList) { out.push("<ul>"); inList = true; }
     out.push(`<li>${inline(line.replace(/^[-*]\s+/,""))}</li>`);
   } else {
     if (inList) { out.push("</ul>"); inList = false; }
     if (!line) continue;
     const heading = line.match(/^(#{1,3})\s+(.+)$/);
     if (heading) out.push(`<h${heading[1].length+1}>${inline(heading[2])}</h${heading[1].length+1}>`);
     else out.push(`<p>${inline(line)}</p>`);
   }
 }
 if (inList) out.push("</ul>");
 return out.join("\n");
}
function estimateReadTime(body) {
 const words = String(body || "").trim().split(/\s+/).filter(Boolean).length;
 return `${Math.max(1,Math.ceil(words/200))} min read`;
}
function normalizeCmsPost(fileName, markdown) {
 const {meta,body} = parseFrontMatter(markdown);
 const category = ["Style","Grooming","Lifestyle"].includes(meta.category) ? meta.category : "Lifestyle";
 const palette = {Style:["art-style","✳"],Grooming:["art-groom","✦"],Lifestyle:["art-life","☼"]}[category];
 return {
   id:fileName,
   title:meta.title || fileName.replace(/\.md$/,"").replace(/[-_]/g," "),
   category,
   excerpt:meta.description || "",
   image:meta.thumbnail || "",
   date:meta.date || "",
   body,
   read:estimateReadTime(body),
   art:palette[0],
   symbol:palette[1],
   cms:true
 };
}
async function loadCmsPosts() {
 try {
   const response = await fetch(POSTS_API, {headers:{"Accept":"application/vnd.github+json"}});
   if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
   const files = await response.json();
   const markdownFiles = files.filter(f => f.type === "file" && f.name.endsWith(".md"));
   const cmsPosts = await Promise.all(markdownFiles.map(async file => {
     const r = await fetch(file.download_url);
     if (!r.ok) return null;
     return normalizeCmsPost(file.name, await r.text());
   }));
   const valid = cmsPosts.filter(p => p && p.title);
   posts = [...valid.sort((a,b) => String(b.date).localeCompare(String(a.date))), ...starterPosts];
   renderPosts();
 } catch (error) {
   console.warn("Could not load CMS posts; showing starter stories.", error);
   posts = [...starterPosts];
   renderPosts();
 }
}
function renderPosts() {
 const term = (searchInput?.value || "").trim().toLowerCase();
 const visible = posts.filter(p =>
   (activeFilter === "All" || p.category === activeFilter) &&
   (p.title+" "+p.excerpt+" "+p.category).toLowerCase().includes(term)
 );
 grid.innerHTML = visible.map(p => {
   const art = p.image
     ? `<div class="article-art article-image"><img src="${escapeHTML(p.image)}" alt="" loading="lazy"><small>${escapeHTML(p.category.toUpperCase())}</small></div>`
     : `<div class="article-art ${escapeHTML(p.art || "art-style")}"><small>${escapeHTML(p.category.toUpperCase())}</small><span>${escapeHTML(p.symbol || "✳")}</span></div>`;
   return `<article class="article-card">${art}<div class="article-meta"><span>${escapeHTML(p.category.toUpperCase())}</span><span>${escapeHTML(p.read || "4 min read")}</span></div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.excerpt)}</p><button class="read-link article-read" type="button" data-article="${escapeHTML(p.id)}">Read story ↗</button></article>`;
 }).join("");
 empty.hidden = visible.length !== 0;
 document.querySelectorAll("[data-article]").forEach(button => button.addEventListener("click", () => openArticle(button.dataset.article)));
}
function openArticle(id) {
 const post = posts.find(p => p.id === id);
 if (!post) return;
 articleContent.innerHTML = `
   <p class="eyebrow">${escapeHTML(post.category)}${post.date ? " • "+escapeHTML(post.date.slice(0,10)) : ""}</p>
   <h1>${escapeHTML(post.title)}</h1>
   ${post.image ? `<img class="article-featured-image" src="${escapeHTML(post.image)}" alt="">` : ""}
   <p class="article-intro">${escapeHTML(post.excerpt)}</p>
   <div class="article-body">${markdownToHTML(post.body || "")}</div>`;
 articleDialog.showModal();
}
renderPosts();
loadCmsPosts();

document.querySelectorAll(".filter-chip").forEach(btn => btn.addEventListener("click", () => {
 activeFilter=btn.dataset.filter;
 document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b===btn));
 renderPosts();
}));
document.querySelectorAll(".category-tile").forEach(btn=>btn.addEventListener("click",()=>{
 activeFilter=btn.dataset.category;
 document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter===activeFilter));
 document.getElementById("latest").scrollIntoView({behavior:"smooth"});
 renderPosts();
}));
searchInput.addEventListener("input",renderPosts);
const searchPanel=document.getElementById("searchPanel");
document.getElementById("searchOpen").addEventListener("click",()=>{
 searchPanel.classList.add("visible");searchInput.focus();
 document.getElementById("latest").scrollIntoView({behavior:"smooth"});
});
document.getElementById("searchClose").addEventListener("click",()=>{
 searchPanel.classList.remove("visible");searchInput.value="";renderPosts();
});
document.getElementById("themeToggle").addEventListener("click",()=>{
 document.body.classList.toggle("dark");
 localStorage.setItem("dailyAestheticTheme",document.body.classList.contains("dark")?"dark":"light");
 document.getElementById("themeToggle").textContent=document.body.classList.contains("dark")?"☀":"☾";
});
if(localStorage.getItem("dailyAestheticTheme")==="dark") document.body.classList.add("dark");
document.getElementById("themeToggle").textContent=document.body.classList.contains("dark")?"☀":"☾";
document.getElementById("menuToggle").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".main-nav").classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("newsletterForm").addEventListener("submit",e=>{
 e.preventDefault();
 document.getElementById("newsletterMessage").textContent="Thanks! This demo isn't connected to an email service yet.";
});
