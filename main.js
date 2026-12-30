import { fsrs, createEmptyCard } from "ts-fsrs";
import { openProfiles } from "./profiles.js";
import {
  createIcons,
  House,
  BookOpen,
  Layers,
  CalendarDays,
  ChartColumn,
  Trees,
  Settings,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Sun,
  Flame,
  Sprout,
  Volume2,
  Star,
  X,
  Check,
  Undo2,
  Plus,
  Leaf,
} from "lucide";
const icons = {
  House,
  BookOpen,
  Layers,
  CalendarDays,
  ChartColumn,
  Trees,
  Settings,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Sun,
  Flame,
  Sprout,
  Volume2,
  Star,
  X,
  Check,
  Undo2,
  Plus,
  Leaf,
};
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("dialog"),
  ic = (n) => '<i data-lucide="' + n + '"></i>',
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;"),
  paint = () => createIcons({ icons });
const words = Object.keys(lex),
  titles = {
    cet4: "大学英语四级",
    cet6: "大学英语六级",
    ky: "考研英语",
    gk: "高考英语",
    zk: "中考英语",
    ielts: "雅思",
    toefl: "托福",
    gre: "GRE",
  },
  base = {};
for (let k in titles)
  base[k] = words.filter((w) => lex[w][2].split(" ").includes(k));
base.daily = words.slice(0, 1000);
titles.daily = "日常高频 1000";
const newLearner = (name = "学习者") => ({
  books: {},
  defs: {},
  active: ["cet4"],
  cards: {},
  log: [],
  stars: [],
  goal: 30,
  minutes: 30,
  rate: 0.9,
  mode: "自由回忆",
  order: "词频优先",
  name,
});
const profiles = openProfiles();
const s = profiles.current ?? newLearner();
let unsaved = false;
function save(data = s) {
  try {
    profiles.write(data);
    unsaved = false;
    return true;
  } catch (error) {
    unsaved = true;
    alert(error.message);
    return false;
  }
}
const list = (k) =>
    k == "stars" ? s.stars : base[k] || s.books[k]?.words || [],
  name = (k) => (k == "stars" ? "我的生词本" : titles[k] || s.books[k]?.name),
  def = (w) => s.defs[w]?.[0] || lex[w]?.[1] || "待补充释义",
  sample = (w) => s.defs[w]?.[1] || "",
  card = (w) => (Object.hasOwn(s.cards, w) ? s.cards[w] : null);
const date = (d) =>
    new Date(+d - new Date(d).getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
  today = () => date(Date.now()),
  shift = (d, n) => {
    let a = new Date(d + "T12:00");
    a.setDate(a.getDate() + n);
    return date(a);
  },
  fmt = (t) =>
    new Date(t).toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  due = (w) => +new Date(card(w).due);
const nav = ["首页", "学习", "词库", "学习日历", "统计", "我的森林", "设置"],
  symbols = [
    "house",
    "book-open",
    "layers",
    "calendar-days",
    "chart-column",
    "trees",
    "settings",
  ],
  modes = [
    "自由回忆",
    "选择测试",
    "拼写训练",
    "听力训练",
    "语境记忆",
    "图片记忆",
    "智能混合",
  ],
  orders = ["词频优先", "字母顺序", "随机", "原始顺序"];
let page = 0,
  sel = today(),
  scope = "",
  w = "",
  show = false,
  undo,
  plan,
  trial = "",
  mode,
  options,
  queue = [],
  turn = 0;
const btn = (a, t, c = "") =>
    `<button class="${c}" data-do="${a}">${t}</button>`,
  select = (id, arr, v) =>
    `<select id="${id}">${arr.map((x) => `<option ${x == v ? "selected" : ""}>${x}</option>`).join("")}</select>`,
  bar = (a, b) => `<progress value="${a}" max="${b || 1}"></progress>`;
function popup(html) {
  modal.innerHTML = btn("close", ic("x"), "close") + html;
  if (!modal.open) modal.showModal();
  paint();
}
function stats() {
  let pool = [...new Set((scope ? [scope] : s.active).flatMap(list))],
    known = pool.filter(card),
    reviews = known
      .filter((x) => due(x) <= Date.now())
      .sort((a, b) => due(a) - due(b)),
    fresh = pool.filter((x) => !card(x));
  let logs = s.log.filter(
      (x) => x[0] == today() && (!scope || pool.includes(x[1])),
    ),
    n = logs.filter((x) => x[3]).length,
    r = logs.length - n;
  let left = Math.min(
    fresh.length,
    Math.max(0, s.goal - n),
    Math.max(
      0,
      Math.floor((s.minutes * 60 - (reviews.length + r) * 12) / 30) - n,
    ),
  );
  return {
    pool,
    known,
    reviews,
    fresh,
    n,
    r,
    left,
    total: n + r + left + reviews.length,
  };
}
function streak() {
  let days = new Set(s.log.map((x) => x[0])),
    d = today(),
    i = 0;
  if (!days.has(d)) d = shift(d, -1);
  while (days.has(d)) {
    i++;
    d = shift(d, -1);
  }
  return i;
}
function forest() {
  let points = s.log.reduce((a, x) => a + (x[3] ? 2 : 1), 0),
    trees = Math.floor(points / 150),
    p = points % 150;
  return (
    `<section class="forest"><div class="scene" data-do="p5"><div><h2>我的森林</h2>${trees} 棵树</div>${ic("arrow-right")}</div><footer>${ic("sprout")} ${["白桦树", "枫树", "银杏树"][trees % 3]} ${bar(p, 150)} ${p} / 150</footer></section>` +
    (page == 5
      ? `<section><h2>生长记录 · ${points} 点</h2><p>初学 +2，复习 +1。每累积 150 点种下一棵树，休息期间保留进度。</p>${Array.from({ length: trees }, (_, i) => ["🌳 白桦树", "🍁 枫树", "🌲 银杏树"][i % 3]).join("　") || "再获得 " + (150 - p) + " 点，种下第一棵白桦树。"}</section>`
      : "")
  );
}
function home() {
  let { n, r, left, reviews, total, known } = stats(),
    m = reviews.length,
    percent = total ? Math.round(((n + r) / total) * 100) : 0,
    next = known
      .map(due)
      .filter((t) => t > Date.now())
      .sort((a, b) => a - b)[0];
  return `<div class="pair"><section class="task"><div><h2>今日学习</h2><small>${left + m ? "预计还需 " + Math.ceil(left * 0.5 + m * 0.2) + " 分钟" : next ? "下次复习 " + fmt(next) : "当前任务已完成"}</small></div>
 <div class="row meter"><div class="ring" style="--v:${percent}%"><b>${percent}%</b></div><div class="fill">${[
   ["新词", n, left],
   ["复习", r, m],
 ]
   .map(
     ([t, a, b]) =>
       `<div class="row"><strong>${t}</strong>${a} / ${a + b}</div>${bar(a, a + b)}`,
   )
   .join("")}</div></div>
 ${btn(left + m ? "p1" : "p2", (left + m ? (n + r ? "继续学习" : "开始学习") : "浏览词库") + ic("arrow-right"), "primary")}</section>${forest()}</div>${calendar()}`;
}
function calendar() {
  let full = page == 3,
    d = new Date(sel + "T12:00"),
    first = full ? sel.slice(0, 8) + "01" : sel,
    start = shift(first, -((new Date(first + "T12:00").getDay() + 6) % 7)),
    { known, left, reviews } = stats();
  const by = {},
    add = (k, x) => (by[k] ??= []).push(x);
  known.forEach((x) => add(date(Math.max(Date.now(), due(x))), x));
  s.log.forEach(([k, x]) => {
    if (k < today()) add(k, x);
  });
  let arr = by[sel] || [],
    now = sel == today(),
    past = sel < today();
  return `<section><div class="row"><h2>学习日历</h2><div class="row">${btn("prev", ic("chevron-left"))}<b>${d.getFullYear()}年${d.getMonth() + 1}月</b>${btn("next", ic("chevron-right"))}</div>${btn(full ? "today" : "p3", full ? "今天" : "月视图", "soft")}</div>
 <div class="week">${[..."一二三四五六日"].map((t) => "<small>" + t + "</small>").join("")}${Array.from(
   { length: full ? 42 : 7 },
   (_, i) => {
     let k = shift(start, i),
       n = by[k]?.length;
     return btn(
       "day:" + k,
       `<b>${+k.slice(-2)}</b><small>${k == today() ? "今天" : n ? (k < today() ? "✓" : n + "词") : "·"}</small>`,
       k == sel ? "chosen" : k == today() ? "soft" : "",
     );
   },
 ).join("")}</div>
 <footer>${sel.slice(5)}　${past ? "已学 " + arr.length + " 次" : now ? "到期 " + reviews.length + " 词 · 新词剩余 " + left : "预计复习 " + arr.length + " 词"}${full ? "" : btn("p3", "查看计划 ›")}</footer>
 ${full ? "<p>按当前词书的下次复习日期预测，逾期词计入今天。</p>" + arr.map((x) => `<article>${esc(x)}　${past ? "已学习" : fmt(due(x)) + " · FSRS 第 " + card(x).reps + " 次复习"}</article>`).join("") : ""}</section>`;
}

function library() {
  let all = [
    ...new Set([
      ...s.active,
      "stars",
      ...Object.keys(s.books),
      ...Object.keys(base),
    ]),
  ];
  return `<section class="row wrap"><div><h2>我的词书</h2><small>加入计划后统一调度，同词共享进度</small></div>${btn("create", ic("plus") + "创建 / 导入", "primary")}</section><div class="grid">${all
    .map((k, i) => {
      let a = list(k),
        n = a.filter(card).length,
        on = s.active.includes(k);
      return `<section><div class="row"><div class="book b${i % 3}">${ic(k == "stars" ? "star" : "leaf")}${base[k] ? k.toUpperCase() : "MY"}</div><div class="fill"><h3>${esc(name(k))}</h3><small>已学 ${n} / ${a.length}</small>${bar(n, a.length)}</div></div><div class="row wrap">${btn("book:" + k, "浏览")}${btn("toggle:" + k, on ? "暂停" : "加入计划", "soft")}${btn("only:" + k, "单独学习", "primary")}</div></section>`;
    })
    .join(
      "",
    )}</div><p>词表来自 ECDICT 标签，供备考参考。日常高频按词频排列。</p>`;
}
function browse(k) {
  popup(
    `<h2>${esc(name(k))}</h2><p>${list(k).length} 词 · 点击单词编辑个人释义与例句</p>${s.books[k] ? btn("add:" + k, "添加单词", "soft") + btn("delete:" + k, "删除词书") : ""}<input id="find" placeholder="搜索单词或释义"><div id="found"></div>`,
  );
  let limit = 60;
  function search() {
    let q = $("#find").value.trim().toLowerCase(),
      a = list(k).filter((x) => x.includes(q) || def(x).includes(q));
    $("#found").innerHTML =
      a
        .slice(0, limit)
        .map(
          (x) =>
            `<article class="row">${btn("edit:" + k + ":" + x, esc(x) + "　" + esc(def(x).split("\n")[0]))}${s.books[k] || k == "stars" ? btn("remove:" + k + ":" + x, "移除") : ""}</article>`,
        )
        .join("") +
      (limit < a.length ? '<button id="more">加载更多</button>' : "");
    if ($("#more"))
      $("#more").onclick = () => {
        limit += 60;
        search();
      };
  }
  $("#find").oninput = search;
  search();
}
const valid = (x) =>
  typeof x == "string" &&
  /^[a-z][a-z '-]{0,90}$/.test(x) &&
  !Object.hasOwn(Object.prototype, x);
function create(k) {
  popup(
    `<h2>${k ? "添加单词" : "创建个人词书"}</h2>${k ? "" : '<input id="title" maxlength="40" placeholder="词书名称">'}<p>每行一个单词，可用制表符或逗号分隔英文、中文释义、例句。文件使用 UTF-8 或 XLSX 首张表。</p><input type="file" id="file" accept=".txt,.csv,.xlsx"><textarea id="raw" rows="7" placeholder="abandon,放弃,He had to abandon his plan.&#10;forest"></textarea>${btn("extract", "从上方英文文章提取未学词", "soft")}<p id="preview"></p>${btn("import", "保存并加入计划", "primary")}`,
  );
  let entries;
  function parse() {
    entries = new Map();
    let skipped = 0,
      missing = 0;
    for (let row of $("#raw").value.split(/\r?\n/)) {
      if (!row.trim()) continue;
      let [x, t, ...rest] = row
        .split(row.includes("\t") ? "\t" : /,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
        .map((v) => v.trim().replace(/^"|"$/g, "").replaceAll('""', '"'));
      x = x.toLowerCase();
      if (!valid(x) || entries.has(x) || (x == "word" && t == "translation")) {
        skipped++;
        continue;
      }
      if (!t && !lex[x] && !s.defs[x]) missing++;
      entries.set(x, [t, rest.join(",")]);
    }
    $("#preview").textContent =
      entries.size +
      " 词 · 重复或无效 " +
      skipped +
      " · 待补释义 " +
      missing +
      "（可在浏览中编辑）";
  }
  $("#raw").oninput = parse;
  $("[data-do=extract]").onclick = () => {
    $("#raw").value = [
      ...new Set(
        (
          $("#raw")
            .value.toLowerCase()
            .match(/[a-z]+(?:['-][a-z]+)*/g) || []
        ).filter((x) => !card(x)),
      ),
    ].join("\n");
    parse();
  };
  $("#file").onchange = async (e) => {
    try {
      let f = e.target.files[0];
      if (!f) return;
      if (f.size > 3000000) throw Error();
      if (/\.xlsx$/i.test(f.name)) {
        let book = new ExcelJS.Workbook();
        await book.xlsx.load(await f.arrayBuffer());
        let rows = [];
        book.worksheets[0].eachRow((r) =>
          rows.push(
            [1, 2, 3]
              .map((i) => r.getCell(i).text.replace(/[\r\n\t]/g, " "))
              .join("\t"),
          ),
        );
        $("#raw").value = rows.join("\n");
      } else $("#raw").value = await f.text();
      parse();
    } catch {
      alert("请检查文件格式，文件需小于 3 MB。");
    }
  };
  $("[data-do=import]").onclick = () => {
    parse();
    let title = $("#title")?.value.trim();
    if (!k && !title) return alert("请输入词书名称");
    let id = k || "b" + Date.now();
    s.books[id] ??= { name: title, words: [] };
    for (let [x, [t, e]] of entries)
      if (t || e) s.defs[x] = [t || s.defs[x]?.[0] || "", e || sample(x)];
    s.books[id].words = [...new Set([...list(id), ...entries.keys()])];
    if (!s.active.includes(id)) s.active.unshift(id);
    modal.close();
    save();
    render();
  };
}
function report() {
  let a = Object.keys(s.cards),
    f = fsrs({ request_retention: s.rate }),
    v = a.reduce(
      (r, x) => r + Number(f.retrievability(card(x), new Date())),
      0,
    );
  return `<section><h2>学习概览</h2><div class="row wrap">${[
    ["累计学习", a.length],
    ["间隔 ≥ 30 天", a.filter((x) => card(x).scheduled_days >= 30).length],
    ["预计保持率", a.length ? Math.round((v / a.length) * 100) + "%" : "—"],
    ["连续学习", streak() + " 天"],
  ]
    .map(([t, n]) => `<div><p>${t}</p><h2>${n}</h2></div>`)
    .join(
      "",
    )}</div></section>${curve(a, f)}<section><h2>近 14 天 · 作答次数</h2><div class="row plot">${Array.from(
    { length: 14 },
    (_, i) => {
      let d = shift(today(), i - 13),
        n = s.log.filter((x) => x[0] == d).length;
      return `<small>${n}<div style="height:${Math.min(120, 2 + n * 2)}px"></div>${d.slice(-2)}</small>`;
    },
  ).join(
    "",
  )}</div></section><section><h2>记忆档案</h2><p>按遗忘次数排序 · 前 50 词</p>${
    a
      .sort((x, y) => card(y).lapses - card(x).lapses)
      .slice(0, 50)
      .map(
        (x) =>
          `<article>${x}　复习期遗忘 ${card(x).lapses} 次　下次 ${fmt(due(x))}</article>`,
      )
      .join("") || "开始学习后生成档案"
  }</section>`;
}
function switchLearner(id, data) {
  if (unsaved && !save()) return;
  try {
    profiles.select(id, data);
    location.reload();
  } catch (error) {
    alert(error.message);
  }
}
function profileDialog(first = false) {
  const rows = first
    ? ""
    : profiles
        .list()
        .map(
          ({ id, name, count }) =>
            `<button type="button" class="person" data-do="learner:${id}" ${id === profiles.key ? "disabled" : ""}>
      ${ic("sprout")}<span>${esc(name)}<small>已学 ${count} 词</small></span>
      ${id === profiles.key ? "<strong>当前</strong>" : ic("chevron-right")}
    </button>`,
        )
        .join("");
  modal.innerHTML = `<div class="profiles">
    ${first ? `<div class="welcome-art"><b>${ic("sprout")}万词斩</b></div>` : btn("close", ic("x"), "close")}
    <h2 id="profileTitle">${first ? "你好，怎么称呼你？" : "切换本地档案"}</h2>
    <p>${first ? "只填一次，下次打开就能接着学。" : "使用这个浏览器的人都能切换档案。每个人的学习进度单独保存。"}</p>
    ${rows}
    <form id="learnerForm">
      <label for="learnerName">${first ? "用户名" : "新建档案"}</label>
      <input id="learnerName" autocomplete="off" maxlength="24" placeholder="输入用户名" aria-describedby="profileError">
      <small id="profileError" role="alert"></small>
      <button type="submit" class="primary">${first ? "保存并进入" : "创建并切换"} ${ic("arrow-right")}</button>
      ${first ? '<button type="button" data-do="guest">先体验，稍后设置</button>' : ""}
    </form>
    <small class="local-note">无需密码。进度仅保存在本浏览器，换设备时请先导出备份。</small>
  </div>`;
  modal.setAttribute("aria-labelledby", "profileTitle");
  modal.oncancel = first ? () => save() : null;
  modal.onclose = () => {
    modal.oncancel = null;
    modal.removeAttribute("aria-labelledby");
    modal.onclose = null;
  };
  $("#learnerForm").onsubmit = (event) => {
    event.preventDefault();
    const value = $("#learnerName").value.trim();
    const error = profiles.checkName(value, first);
    $("#profileError").textContent = error;
    if (error) return $("#learnerName").focus();
    if (!first) return switchLearner(null, newLearner(value));
    if (!save({ ...s, name: value })) return;
    s.name = value;
    modal.close();
    render();
  };
  modal.showModal();
  paint();
}
function settings() {
  return `<section><div class="row wrap"><h2>本地档案</h2>${btn("profiles", "切换 / 新建档案", "soft")}</div>
    <div class="row profile-name"><label for="nickname">用户名</label><input id="nickname" maxlength="24" value="${esc(s.name)}">${btn("rename", "保存", "soft")}</div>
    <small>改名会保留当前进度。多人共用设备时，请为每个人新建档案。</small>
    </section><section><h2>学习设置</h2>${[
      ["每日新词上限", "goal", s.goal],
      ["每日时间预算（分钟）", "minutes", s.minutes],
    ]
      .map(
        ([t, id, v]) =>
          `<label>${t}<input id="${id}" value="${esc(v)}" type="number"></label>`,
      )
      .join(
        "",
      )}<label>目标记忆保持率 ${select("rate", ["80%", "90%", "95%"], s.rate * 100 + "%")}</label><label>学习顺序 ${select("order", orders, s.order)}</label><label>学习模式 ${select("mode", modes, s.mode)}</label><p>FSRS 根据每次评分安排复习。时间紧张时优先复习，按新词 30 秒、复习 12 秒估算剩余新词量。</p>${btn("save", "保存设置", "primary")}</section><section><h2>备份与迁移</h2><p>清理浏览器数据或换设备前，请先导出「<span id="backupName">${esc(s.name)}</span>」的备份。恢复只覆盖当前档案的学习数据，保留用户名。</p>${btn("export", "导出当前档案", "soft")}<label for="restore">恢复备份</label><input type="file" id="restore" accept=".json"></section>`;
}
function render() {
  if (page == 1) return study();
  scope = "";
  app.innerHTML = `<aside><h2>${ic("sprout")}万词斩</h2>${nav.map((t, i) => btn("p" + i, ic(symbols[i]) + "<span>" + t + "</span>", i == page ? "active" : "")).join("")}</aside><main><header class="row"><h1>${page ? nav[page] : ic("sun") + "<span>" + esc(s.name) + "，你好</span>"}</h1><div class="row"><span class="badge">${ic("flame")} 连续学习 ${streak()} 天</span><button data-do="p6" class="avatar" aria-label="本地档案与设置" title="本地档案与设置"></button></div></header>${profiles.available && !unsaved ? "" : '<small role="alert">当前改动无法保存，请在设置里导出备份。</small>'}${[home, null, library, calendar, report, forest, settings][page]()}</main>`;
  if (page === 6)
    $("#nickname").oninput = () => {
      $('[data-do="rename"]').textContent = "保存";
    };
  paint();
}

const pics = {
  apple: "🍎",
  orange: "🍊",
  tree: "🌳",
  house: "🏠",
  cat: "🐈",
  dog: "🐕",
  sun: "☀️",
  moon: "🌙",
  water: "💧",
  car: "🚗",
  book: "📕",
  bird: "🐦",
  fish: "🐟",
  flower: "🌷",
  star: "⭐",
  earth: "🌍",
  rain: "🌧",
  fire: "🔥",
  train: "🚂",
  horse: "🐴",
  snow: "❄️",
  mountain: "⛰️",
  bread: "🍞",
  egg: "🥚",
  heart: "❤️",
  coffee: "☕",
  milk: "🥛",
  money: "💰",
  hand: "✋",
  eye: "👁️",
  clock: "🕒",
  key: "🔑",
  foot: "🦶",
  boat: "⛵",
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function start(k = "") {
  page = 1;
  scope = k;
  turn = 0;
  undo = null;
  queue = stats().fresh;
  if (s.order == "随机") shuffle(queue);
  if (s.order == "字母顺序") queue.sort();
  if (s.order == "词频优先" && !k && !s.active.some((id) => s.books[id]))
    queue.sort((a, b) => (lex[a]?.[3] || 1e8) - (lex[b]?.[3] || 1e8));
  advance();
}
function advance() {
  let { reviews, left } = stats();
  w =
    (reviews.length && (!left || turn % 3 != 2)
      ? reviews[0]
      : left
        ? queue.find((x) => !card(x))
        : "") || "";
  show = false;
  trial = "";
  plan = null;
  options = null;
  study();
}
function speak() {
  if (!window.speechSynthesis) return alert("当前浏览器不支持发音");
  speechSynthesis.cancel();
  let u = new SpeechSynthesisUtterance(w);
  u.lang = "en-US";
  u.onerror = (e) => {
    if (e.error != "interrupted" && e.error != "canceled" && $("#voice"))
      $("#voice").textContent = "请检查系统英语语音包";
  };
  speechSynthesis.speak(u);
}
function study() {
  let { n, r, total, known } = stats(),
    next = known
      .map(due)
      .filter((t) => t > Date.now())
      .sort((a, b) => a - b)[0];
  let head = `<header class="row">${btn("p0", ic("x") + "退出")}<b>${scope ? esc(name(scope)) : "今日学习"} · ${n + r} / ${total}</b>${undo ? btn("undo", ic("undo-2") + "撤销") : "<span></span>"}</header>${bar(n + r, total)}`;
  if (!w) {
    app.innerHTML =
      '<main class="focus">' +
      head +
      '<section class="center"><h2>当前没有待学任务</h2><p>' +
      (next ? "下次复习 " + fmt(next) : "可以添加词书或调整学习目标") +
      "</p>" +
      btn("p2", "前往词库", "primary") +
      btn("p0", "返回首页") +
      "</section></main>";
    paint();
    return;
  }
  mode =
    s.mode == "智能混合"
      ? !card(w)
        ? "自由回忆"
        : card(w).reps > 3
          ? "拼写训练"
          : "选择测试"
      : s.mode;
  let pic = mode == "图片记忆" && Object.hasOwn(pics, w),
    spell = mode == "拼写训练",
    listen = mode == "听力训练",
    choice = pic || mode == "选择测试",
    context = mode == "语境记忆",
    fallback = (mode == "图片记忆" && !pic) || (context && !sample(w));
  let answer = "";
  if (show) {
    plan ??= fsrs({ request_retention: s.rate }).repeat(
      card(w) || createEmptyCard(),
      new Date(),
    );
    answer = `<p>${trial}</p><h3 class="definition">${esc(def(w))}</h3><p>${esc(sample(w))}</p><div class="grades">${[
      "忘记了",
      "模糊",
      "记得",
      "很熟悉",
    ]
      .map((t, i) => {
        let c = plan[i + 1].card,
          m = Math.max(1, Math.round((c.due - Date.now()) / 60000));
        return btn(
          "grade:" + (i + 1),
          t +
            "<small>" +
            (m < 60
              ? m + " 分钟"
              : m < 1440
                ? Math.round(m / 60) + " 小时"
                : Math.round(m / 1440) + " 天") +
            "</small>",
        );
      })
      .join("")}</div><p>按 1 – 4 评分并安排下次复习</p>`;
  } else {
    if (choice) {
      options ??= shuffle([
        w,
        ...shuffle(
          (pic ? Object.keys(pics) : words.slice(0, 500)).filter((x) => x != w),
        ).slice(0, 3),
      ]);
      answer =
        '<div class="grades">' +
        options
          .map((x) =>
            btn(
              "pick:" + x,
              pic ? pics[x] : esc(def(x).split("\n")[0].slice(0, 16)),
            ),
          )
          .join("") +
        "</div>";
    }
    if (spell)
      answer =
        '<input id="spell" autocomplete="off" placeholder="输入英文，按回车确认">';
    if (context && sample(w)) answer = esc(sample(w));
    answer += `<p>${fallback ? "该词暂无配图或例句，改用自由回忆" : card(w) ? "先回忆，再查看答案" : "首次遇见 · 你认识这个词吗？"}</p>${btn("show", spell ? "检查拼写" : "查看释义", "primary")}${!card(w) && !spell && !listen && !choice ? btn("familiar", "已熟悉，直接安排复习") : ""}`;
  }
  app.innerHTML = `<main class="focus">${head}<section class="center"><div class="row">${select("switch", modes, s.mode)}${btn("star", ic("star"), s.stars.includes(w) ? "gold" : "")}</div><small>${card(w) ? "复习 · 已学 " + card(w).reps + " 次" : "新词"}</small><h1>${!show && (spell || listen) ? (spell ? esc(def(w).split("\n")[0]) : "听音回忆") : esc(w)}</h1>${!show && spell ? "" : btn("sound", ((listen && !show) || !lex[w]?.[0] ? "" : "/" + esc(lex[w][0]) + "/ ") + ic("volume-2"))}<small id="voice"></small><div class="answer">${answer}</div></section></main>`;
  paint();
  $("#spell")?.focus();
  if (listen && !show) speak();
}
function grade(i) {
  undo = { w, prev: card(w), turn };
  s.cards[w] = fsrs({ request_retention: s.rate }).repeat(
    card(w) || createEmptyCard(),
    new Date(),
  )[i].card;
  s.log.push([today(), w, i, !undo.prev]);
  turn++;
  save();
  advance();
}
function act(a) {
  let [op, k, x] = a.split(":");
  if (/^p\d$/.test(op)) {
    page = +op[1];
    sel = today();
    scrollTo(0, 0);
    return page == 1 ? start() : render();
  }
  switch (op) {
    case "profiles":
      return profileDialog();
    case "learner":
      return switchLearner(k);
    case "guest":
      save();
      modal.close();
      return render();
    case "close":
      return modal.close();
    case "day":
      sel = k;
      break;
    case "prev":
    case "next": {
      let dir = op == "prev" ? -1 : 1;
      sel =
        page == 3
          ? shift(sel.slice(0, 8) + "01", dir > 0 ? 32 : -1).slice(0, 8) + "01"
          : shift(sel, dir * 7);
      break;
    }
    case "today":
      sel = today();
      break;
    case "toggle":
      s.active = s.active.includes(k)
        ? s.active.filter((x) => x != k)
        : [k, ...s.active];
      break;
    case "only":
      return start(k);
    case "book":
      return browse(k);
    case "add":
    case "create":
      return create(k);
    case "delete":
      if (!confirm("删除这本词书？记忆档案会保留。")) return;
      delete s.books[k];
      s.active = s.active.filter((x) => x != k);
      modal.close();
      break;
    case "remove":
      list(k).splice(list(k).indexOf(x), 1);
      save();
      render();
      return browse(k);
    case "edit":
      popup(
        `<h2>${x}</h2><p>个人释义与例句在词书间共享</p><textarea id="meaning" rows="5">${esc(def(x))}</textarea><input id="example" value="${esc(sample(x))}" placeholder="英文例句">${btn("update:" + k + ":" + x, "保存", "primary")}`,
      );
      return;
    case "update":
      s.defs[x] = [$("#meaning").value, $("#example").value];
      save();
      return browse(k);
    case "sound":
      return speak();
    case "show":
    case "pick":
      if (show) return;
      if (k || $("#spell"))
        trial =
          (k || $("#spell").value.trim().toLowerCase()) == w
            ? "回答正确"
            : "再记一次吧";
      show = true;
      return study();
    case "grade":
      if (show) grade(+k);
      return;
    case "familiar":
      return grade(4);
    case "undo":
      if (!undo) return;
      w = undo.w;
      turn = undo.turn;
      if (undo.prev) s.cards[w] = undo.prev;
      else delete s.cards[w];
      s.log.pop();
      undo = null;
      show = false;
      trial = "";
      options = plan = null;
      break;
    case "star":
      s.stars = s.stars.includes(w)
        ? s.stars.filter((x) => x != w)
        : [...s.stars, w];
      break;
    case "rename":
    case "save": {
      const value = $("#nickname").value.trim();
      const error = profiles.checkName(value, true);
      if (error) {
        alert(error);
        return $("#nickname").focus();
      }
      s.name = value;
      if (op === "rename") {
        if (!save()) return;
        $("#nickname").value = value;
        $('[data-do="rename"]').textContent = "已保存";
        $("#backupName").textContent = value;
        return;
      }
      s.goal = Math.max(0, Math.min(500, Math.floor(+$("#goal").value)));
      s.minutes = Math.max(1, Math.min(600, Math.floor(+$("#minutes").value)));
      s.rate = parseInt($("#rate").value) / 100;
      s.order = $("#order").value;
      s.mode = $("#mode").value;
      page = 0;
      break;
    }
    case "export": {
      let link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(s)], { type: "application/json" }),
      );
      link.download =
        "万词斩-" +
        s.name.replace(/[<>:"/\\|?*]/g, "_") +
        "-" +
        today() +
        ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      return;
    }
    default:
      return;
  }
  save();
  render();
}
document.onclick = (e) => {
  let b = e.target.closest("[data-do]");
  if (b) act(b.dataset.do);
};
document.onchange = async (e) => {
  if (e.target.id == "switch") {
    s.mode = e.target.value;
    save();
    options = null;
    study();
  }
  if (e.target.id == "restore") {
    try {
      let v = JSON.parse(await e.target.files[0].text()),
        ids = Object.keys(v.books);
      if (
        !Object.keys(v.cards).every(
          (x) =>
            Number.isFinite(v.cards[x].reps) &&
            Number.isFinite(v.cards[x].lapses) &&
            Number.isFinite(v.cards[x].stability) &&
            Number.isFinite(Date.parse(v.cards[x].last_review)),
        ) ||
        !ids.every((k) => /^b\d+$/.test(k) && v.books[k].words.every(valid)) ||
        !v.active.every((k) =>
          [...Object.keys(base), ...ids, "stars"].includes(k),
        ) ||
        !v.stars.every(valid) ||
        !Object.keys(v.cards).every(
          (k) => valid(k) && isFinite(Date.parse(v.cards[k].due)),
        ) ||
        !v.log.every((l) => valid(l[1])) ||
        !modes.includes(v.mode) ||
        !orders.includes(v.order) ||
        !Object.values(v.defs).every(
          (d) => Array.isArray(d) && d.every((t) => typeof t == "string"),
        ) ||
        ![v.goal, v.minutes, v.rate].every(Number.isFinite) ||
        ![0.8, 0.9, 0.95].includes(v.rate)
      )
        throw Error();
      if (
        confirm(`确定用备份覆盖「${s.name}」的学习数据？其他档案不受影响。`) &&
        save({ ...v, name: s.name })
      )
        location.reload();
    } catch {
      alert("无法读取备份，请检查文件或可用空间。");
    }
  }
};
document.onkeydown = (e) => {
  if (e.target.id === "nickname" && e.key === "Enter" && !e.isComposing)
    return act("rename");
  if (page != 1 || modal.open || e.repeat) return;
  if (e.key == "Escape") return act("p0");
  if (!w) return;
  if (e.target.tagName == "INPUT") {
    if (e.key == "Enter") act("show");
    return;
  }
  if (e.target.tagName == "SELECT") return;
  let a =
    { " ": "show", r: "sound", s: "star", z: "undo" }[e.key] ||
    (/^[1-4]$/.test(e.key) ? "grade:" + e.key : "");
  if (a) {
    e.preventDefault();
    act(a);
  }
};
setInterval(() => {
  if (!modal.open && (page == 0 || page == 3)) render();
  else if (page == 1 && !w && stats().reviews.length) advance();
}, 30000);
render();
if (!profiles.current && profiles.available) profileDialog(true);

function curve(a, f) {
  if (!a.length) return "";
  let dots = Array.from({ length: 31 }, (_, i) => {
    let time = new Date(Date.now() + 86400000 * i);
    return Math.round(
      (a.reduce((v, x) => v + f.retrievability(card(x), time), 0) * 100) /
        a.length,
    );
  });
  let points = dots.map((v, i) => i * 20 + "," + (106 - v)).join(" ");
  return `<section><h2>遗忘曲线 · 未来 30 天</h2><p>假设不再复习，已学词的平均预计保持率从 ${dots[0]}% 降至 ${dots[30]}%。</p><svg style="width:100%;height:auto" viewBox="0 0 600 110"><polygon points="0,106 ${points} 600,106" fill="#e5f6eb"/><polyline points="${points}" fill="none" stroke="#278352" stroke-width="2.5"/></svg><div class="row">${[0, 7, 15, 30].map((i) => "<small>" + (i ? i + " 天" : "今天") + " · " + dots[i] + "%</small>").join("")}</div></section>`;
}
