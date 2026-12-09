// ====== 1) データ ======
const SITE = window.SITE || null;

// ====== 2) 共通UI ======
function $(sel){ return document.querySelector(sel); }
function el(tag, props={}, children=[]){
  const e = document.createElement(tag);
  Object.entries(props).forEach(([k,v])=>{
    if(k === "class") e.className = v;
    else if(k === "html") e.innerHTML = v;
    else e.setAttribute(k, v);
  });
  children.forEach(c => e.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
  return e;
}

function currentLang(){
  return document.documentElement.lang === "en" ? "en" : "ja";
}

function localize(item, key){
  if(!item) return "";
  const localizedKey = `${key}_${currentLang()}`;
  return item[localizedKey] || item[key] || "";
}

function localizeHref(item){
  if(!item) return { link: null, openNewTab: null };
  const lang = currentLang();
  const href = item[`href_${lang}`] || item.href || null;
  const url = item[`url_${lang}`] || item.url || null;
  if(href) return { link: href, openNewTab: false };
  if(url) return { link: url, openNewTab: true };
  return { link: null, openNewTab: null };
}

function setActiveNav(){
  const path = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav .nav-links a").forEach(a=>{
    const href = (a.getAttribute("href") || "").split("/").pop();
    if(href === path) a.classList.add("active");
  });
}

function setupMobileNav(){
  const btn = $("#navToggle");
  const nav = $("nav");
  if(!btn || !nav) return;

  btn.addEventListener("click", ()=>{
    nav.classList.toggle("open");
    const expanded = nav.classList.contains("open");
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
  });

  // 外側クリックで閉じる（モバイル）
  document.addEventListener("click", (e)=>{
    if(window.matchMedia("(max-width: 720px)").matches){
      const isClickInside = nav.contains(e.target) || btn.contains(e.target);
      if(!isClickInside) nav.classList.remove("open");
    }
  });
}

function showToast(message){
  const t = $("#toast");
  if(!t) return;
  t.textContent = message;
  t.style.display = "block";
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(()=>{ t.style.display="none"; }, 1800);
}

function createSmartLink(item, children, extraProps = {}){
  let { link, openNewTab } = localizeHref(item);

  // newTab があれば最優先（true/false）
  if(item && typeof item.newTab === "boolean"){
    openNewTab = item.newTab;
  }

  // リンクなし
  if(!link){
    return el("span", extraProps, children);
  }

  const props = { ...extraProps, href: link };
  if(openNewTab){
    props.target = "_blank";
    props.rel = "noopener";
  }
  return el("a", props, children);
}

// ====== 3) ページ別レンダリング ======
function newsItemNode(n){
  const tags = (n.tags || []);
  const tagsNode = tags.length
    ? el("div", { class:"news-tags" }, tags.map(t => el("span", { class:"tag" }, [t])))
    : el("div", { class:"news-tags" });

  // const titleNode = n.url
  //   ? el("a", { href:n.url, target:"_blank", rel:"noopener" }, [n.text])
  //   : el("div", {}, [n.text]);
  const titleNode = createSmartLink(
    n,
    [localize(n, "text")],
    { class: "news-link" } // CSS用クラス名
  );

  return el("li", {}, [
    // 1行目：日付 + タグ
    el("div", { class:"news-head" }, [
      el("div", { class:"news-date" }, [n.date]),
      tagsNode,
    ]),
    // 2行目：タイトル
    el("div", { class:"news-title" }, [titleNode]),
  ]);
}

function renderNewsTimeline(limit = 5){
  const ul = $("#newsTimeline");
  if(!ul || !SITE) return;
  ul.innerHTML = "";

  // 日付の新しい順に並べ替え（YYYY-MM-DD想定）
  const sorted = [...(SITE.news || [])].sort((a,b)=> new Date(b.date) - new Date(a.date));
  sorted.slice(0,limit).forEach(n => ul.appendChild(newsItemNode(n)));
}

function renderNewsAll(){
  const ul = $("#newsAllList");
  if(!ul || !SITE) return;
  ul.innerHTML = "";

  // 日付の新しい順に並べ替え（YYYY-MM-DD想定）
  const sorted = [...(SITE.news || [])].sort((a,b)=> new Date(b.date) - new Date(a.date));
  sorted.forEach(n => ul.appendChild(newsItemNode(n)));
}

function renderNews(){
  const ul = $("#newsList");
  if(!ul || !SITE) return;
  ul.innerHTML = "";

  // 日付の新しい順に並べ替え（YYYY-MM-DD想定）
  const sorted = [...(SITE.news || [])].sort((a,b)=> new Date(b.date) - new Date(a.date));
  sorted.slice(0,5).forEach(n => ul.appendChild(newsItemNode(n)));
}

function renderLinks(){
  const box = $("#linkButtons");
  if(!box || !SITE) return;
  box.innerHTML = "";
  // SITE.links.forEach(l=>{
  //   box.appendChild(el("a", { class:"btn", href:l.url, target:"_blank", rel:"noopener" }, [l.label]));
  // });
  SITE.links.forEach(l=>{
    box.appendChild(createSmartLink(l, [localize(l, "label")], { class:"btn" }));
  });
}

function renderFeatured(){
  const pub = $("#featuredPubs");
  const prj = $("#featuredProjects");
  if(!SITE) return;

  if(pub){
    pub.innerHTML = "";
    SITE.publications.slice(0,3).forEach(p=>{
      pub.appendChild(el("li", {}, [
        el("div", { class:"kicker" }, [`${p.year} • ${p.venue}`]),
        createSmartLink(p, [p.title || ""]),
        el("div", { class:"small" }, [localize(p, "authors")]),
      ]));
    });
  }

  if(prj){
    prj.innerHTML = "";
    SITE.projects.slice(0,3).forEach(p=>{
      prj.appendChild(el("li", {}, [
        el("div", { class:"kicker" }, [`${p.year}`]),
        createSmartLink(p, [localize(p, "title")]),
        el("div", { class:"small" }, [localize(p, "desc")]),
      ]));
    });
  }
}

function renderPublicationsAndProjects(){
  const pub = $("#pubList");
  const prj = $("#projectList");
  if(!SITE) return;
  if(pub){
    pub.innerHTML = "";
    SITE.publications
      .sort((a,b)=>b.year-a.year)
      .forEach(p=>{
        pub.appendChild(el("li", {}, [
          el("div", { class:"row" }, [
            el("div", {}, [
              el("div", { class:"kicker" }, [`${p.year} • ${p.venue}`]),
              p.url ? el("a", { href:p.url, target:"_blank", rel:"noopener" }, [p.title]) : el("div", {}, [p.title]),
              el("div", { class:"small" }, [p.authors]),
            ]),
          ]),
        ]));
      });
  }
  if(prj){
    prj.innerHTML = "";
    SITE.projects
      .sort((a,b)=>b.year-a.year)
      .forEach(p=>{
        prj.appendChild(el("li", {}, [
          el("div", { class:"kicker" }, [`${p.year}`]),
          p.url ? el("a", { href:p.url, target:"_blank", rel:"noopener" }, [p.title]) : el("div", {}, [p.title]),
          el("div", { class:"small" }, [p.desc]),
        ]));
      });
  }
}

function setupEmailCopy(){
  const btn = $("#copyEmail");
  const span = $("#emailText");
  if(!btn || !span || !SITE) return;
  span.textContent = SITE.email;

  btn.addEventListener("click", async ()=>{
    try{
      await navigator.clipboard.writeText(SITE.email);
      showToast(currentLang() === "en" ? "Email address copied" : "メールアドレスをコピーしました");
    }catch{
      showToast(currentLang() === "en" ? "Copy failed. Please check browser permissions." : "コピーできませんでした（ブラウザ権限をご確認ください）");
    }
  });
}

function awardItemNode(a){
  // const titleNode = a.url
  //   ? el("a", { href:a.url, target:"_blank", rel:"noopener" }, [a.title])
  //   : el("div", {}, [a.title]);
  const titleNode = createSmartLink(a, [localize(a, "title")]);

  return el("li", {}, [
    el("div", { class:"kicker" }, [String(a.year)]),
    titleNode,
    el("div", { class:"small" }, [localize(a, "event") || ""])
  ]);
}

function renderAwards(){
  const ul = document.getElementById("awardList");
  if(!ul || !SITE || !SITE.awards) return;

  ul.innerHTML = "";

  const items = [...SITE.awards].sort((a,b) => b.year - a.year);

  items.forEach(a => ul.appendChild(awardItemNode(a)));
}

// type をもとに、"journal" / "thesis" / "conf" に正規化する
function getPubKind(p){
  const t = (p.type || "").toLowerCase();

  if(t === "journal") return "journal";
  if(t === "thesis")  return "thesis";

  // それ以外（IntConf, DomConf など）はひとまず全部 conference 扱い
  return "conf";
}

// IEEE風フォーマットを「ノード列」で作る（venueだけ斜体にする）
function buildPublicationInline(p){
  const nodes = [];
  const kind    = getPubKind(p);
  const authors = localize(p, "authors");
  const title   = p.title   || "";
  const venue   = localize(p, "venue");
  const year    = p.year    || "";
  const pages   = p.pages;

  const vol   = p.volume;
  const no    = p.number;

  const hasPages = pages && pages !== "TBD";

  const addText = (s) => {
    if(!s) return;
    nodes.push(document.createTextNode(s));
  };

  const addVenue = () => {
    if(!venue) return;
    nodes.push(el("span", { class:"pub-venue" }, [venue]));
  };

  // ---------- Journal ----------
  if(kind === "journal"){
    addText(`${authors}, "${title}," `);
    if(venue){
      addVenue();
      addText(", ");
    }
    if(vol != null) addText(`vol. ${vol}, `);
    if(no  != null) addText(`no. ${no}, `);
    if(hasPages)    addText(`pp. ${pages}, `);
    if(year)        addText(`${year}.`);
    return nodes;
  }

  // ---------- Thesis ----------
  if(kind === "thesis"){
    addText(`${authors}, "${title}," `);
    if(venue){
      addVenue();
      addText(", ");
    }
    if(year) addText(`${year}.`);
    return nodes;
  }

  // ---------- Conference (IntConf / DomConf / その他) ----------
  addText(`${authors}, "${title}," `);
  if(venue){
    addVenue();
    addText(", ");
  }
  if(hasPages) addText(`pp. ${pages}, `);
  if(year)     addText(`${year}.`);

  return nodes;
}

function pubItemNode(p, index){
  const authors = p.authors || "";
  const title   = p.title   || "";
  const venue   = p.venue   || "";
  const year    = p.year    || "";
  const note    = (p.note   || "").trim();
  const boldNote = (p.note_bold || "").trim();

  // 1行目: 著者
  const authorsEl = el("div", { class:"pub-authors" }, [authors]);

  // 2行目: タイトル（クリック可能なら a に）
  // const titleInner = p.url
  //   ? el("a", { href:p.url, target:"_blank", rel:"noopener" }, [`"${title},"`])
  //   : document.createTextNode(`"${title},"`);
  const titleInner = (p.href || p.url)
  ? createSmartLink(p, [`"${title},"`])
  : document.createTextNode(`"${title},"`);

  const titleEl = el("div", { class:"pub-title" }, [titleInner]);

  // 3行目: 会議名（斜体）、年、補足情報
  const metaChildren = [];
  if(venue){
    metaChildren.push(el("span", { class:"pub-venue" }, [venue]));
  }
  if(year){
    const prefix = venue ? ", " : "";
    metaChildren.push(document.createTextNode(`${prefix}${year}.`));
  }
  if(note){
    const prefix = metaChildren.length ? " " : "";
    metaChildren.push(`${prefix}${note}`);
  }
  if(boldNote){
    const separator = note ? ", " : " ";
    if(metaChildren.length) metaChildren.push(separator);
    metaChildren.push(el("strong", { class:"pub-note-bold" }, [boldNote]));
  }
  const metaEl = el("div", { class:"pub-meta" }, metaChildren);

  const body = el("div", { class:"pub-body" }, [
    authorsEl,
    titleEl,
    metaEl,
  ]);

  return el("li", { class:"pub-item" }, [
    el("div", { class:"pub-row" }, [
      el("span", { class:"pub-index" }, [`[${index}]`]),
      body,
    ])
  ]);
}

function renderPublicationsByType(type, listId){
  const ul = document.getElementById(listId);
  if(!ul || !SITE) return;

  ul.innerHTML = "";

  const items = (SITE.publications || [])
    .filter(p => p.type === type)
    .sort((a,b) => b.year - a.year);  // 年が新しい順（ここはそのまま）

  const n = items.length;

  items.forEach((p, idx) => {
    const displayIndex = n - idx;        // ← 一番上が [n]、最後が [1]
    ul.appendChild(pubItemNode(p, displayIndex));
  });
}


// ====== 4) 初期化 ======
document.addEventListener("DOMContentLoaded", ()=>{
  setActiveNav();
  setupMobileNav();

  // 共通
  const headerName = document.querySelector("header #siteName");
  if(headerName) headerName.textContent = SITE ? SITE.name : "Yudai FURUTA Website";

  // index
  renderLinks();
  renderNews();
  renderFeatured();

  // profile
  renderAwards();

  // pubs
  renderPublicationsAndProjects();
  renderPublicationsByType("IntConf", "pubListIntConf");
  renderPublicationsByType("DomConf", "pubListDomConf");
  renderPublicationsByType("Journal", "pubListJournal");

  // contact
  setupEmailCopy();

  // news
  renderNewsTimeline(3);
  renderNewsAll();

  // footer year
  const y = $("#year");
  if(y) y.textContent = String(new Date().getFullYear());
});
  
