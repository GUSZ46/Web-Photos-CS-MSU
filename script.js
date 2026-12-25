const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS-EKdWuG74N4WTBwhyEcLVe4_UN8rfgDfhuY7daoeT0_OZ1x6YB03FMlP4rNxP9b5wNVkEhicMlaVr/pub?gid=601590116&single=true&output=csv";
// รายการสำรอง (ใช้เมื่อไม่ได้ตั้งค่า SHEET_CSV_URL) รูปแบบ: { title: "ชื่องาน", url: "ลิงก์ไฟล์ Drive" }
// วาง URL ของ Apps Script (ลงท้าย /exec) เพื่ออ่านรูปจากโฟลเดอร์จริง
const API_URL = ""; // เว้นว่างเพื่ออ่านจากชีต
const ITEMS = [];
const FOLDER_URL = "https://drive.google.com/drive/folders/1MVRRLYZYx7AWYRvEpxrs9F4JQhAJWtrc";

const EXTRA_WORKS = [];

const $ = id => document.getElementById(id);
const icon = name => `<svg class="icon"><use href="#i-${name}"/></svg>`;
let works = [];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function externalLink(href, className) {
  const a = el("a", className);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function toImageSrc(url) {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=view&)?id=)([\w-]+)/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000` : url;
}
function parseCSV(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
function groupRows(rows) {
  const map = new Map();
  rows.forEach(r => {
    const title = (r[1] || "").trim(), url = (r[2] || "").trim();
    const folder = (r[3] || "").trim();
    if (!title || !url) return;
    if (!map.has(title)) map.set(title, { title, cover: url, folder: FOLDER_URL, photos: [] });
    const work = map.get(title);
    work.photos.push(url);
    if (folder) work.folder = folder;
  });
  return [...map.values()].reverse();
}
async function loadWorks() {
  if (API_URL) {
    const api = await fetch(API_URL);
    if (!api.ok) throw new Error(api.status);
    return api.json();
  }
  if (!SHEET_CSV_URL) return ITEMS.map(i => ({ title: i.title, cover: i.url, photos: [i.url] }));
  const res = await fetch(SHEET_CSV_URL);
  if (!res.ok) throw new Error(res.status);
  return groupRows(parseCSV(await res.text()).slice(1));
}
function makeCopyButton(url) {
  const btn = el("button", "btn");
  btn.type = "button";
  btn.innerHTML = icon("link") + "<span>คัดลอกลิงก์ไดรฟ์</span>";
  const label = btn.querySelector("span");
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      label.textContent = "คัดลอกแล้ว";
      setTimeout(() => (label.textContent = "คัดลอกลิงก์ไดรฟ์"), 1500);
    } catch (e) {
      label.textContent = "คัดลอกไม่สำเร็จ";
    }
  });
  return btn;
}
function makeCard(work) {
  const fig = el("figure");
  const thumb = externalLink(work.folder || FOLDER_URL, "thumb");
  const img = el("img");
  img.alt = work.title;
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  img.src = toImageSrc(work.cover);
  img.onerror = () => { thumb.classList.add("broken"); thumb.textContent = "โหลดรูปไม่ได้ ตรวจสอบลิงก์"; };
  thumb.append(img);

  const cap = el("figcaption");
  const meta = el("p", "meta");
  meta.innerHTML = icon("photo") + (work.photos.length ? `${work.photos.length} รูป` : "ดูรูปในไดรฟ์");
  const actions = el("div", "actions");
  const open = externalLink(work.folder || FOLDER_URL, "btn primary");
  open.innerHTML = icon("folder") + "เปิดโฟลเดอร์";
  actions.append(open, makeCopyButton(work.folder || FOLDER_URL));
  cap.append(el("p", "title", work.title), meta, actions);
  fig.append(thumb, cap);
  return fig;
}
function render() {
  const q = $("search").value.trim().toLowerCase();
  const list = works.filter(w => w.title.toLowerCase().includes(q));
  $("grid").replaceChildren(...list.map(makeCard));
  $("empty").hidden = list.length > 0;
  $("count").textContent = `พบ ${list.length} จาก ${works.length} งาน`;
}
function setView(isList) {
  $("grid").classList.toggle("list", isList);
  $("tabGrid").setAttribute("aria-pressed", !isList);
  $("tabList").setAttribute("aria-pressed", isList);
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch (e) {}
}

$("search").addEventListener("input", render);
$("tabGrid").addEventListener("click", () => setView(false));
$("tabList").addEventListener("click", () => setView(true));
$("theme").addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"));
try { setTheme(localStorage.getItem("theme") || "dark"); } catch (e) {}

loadWorks()
  .then(data => { works = [...EXTRA_WORKS, ...data]; render(); })
  .catch(() => {
    works = EXTRA_WORKS;
    render();
    $("count").textContent = "โหลดข้อมูลจากชีตไม่ได้ ตรวจสอบลิงก์ CSV";
  });