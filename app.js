"use strict";

const TYPE_LABELS = {
  modal_gap: "Вставить форму",
  modal_fix: "Исправить ошибку",
  error_fix: "Исправить ошибку",
  modal_meaning: "Выбрать значение",
  open_brackets: "Раскрыть скобки",
  translation_ru_en: "Перевод с русского",
  multiple_choice: "Выбор формы",
  meaning_choice: "Выбор значения",
  discourse_choice: "Связность текста",
  error_correction: "Исправление ошибки",
  transformation: "Трансформация",
  direct_to_reported: "Direct → Reported",
  active_to_passive: "Active → Passive",
  passive_to_active: "Passive → Active",
  match: "Соединить половинки",
  sort: "Распределить по группам",
  bank: "Слова из банка",
  hunt: "Найти неверные предложения",
  word_order: "Собрать цепочку",
  context_cloze: "Контекстный текст",
};

const THEORY_ROUTE_BY_FILE = {
  "06-comparison.md": "comparison",
  "07-passive.md": "passive",
  "08-reported.md": "reported",
  "09-nouns.md": "nouns",
  "10-speaking-verbs-rule.html": "speaking",
  "11-infinitive-gerund-rule.html": "infinitive",
  "12-conditionals-rule.html": "conditionals",
  "13-inversion-rule.html": "inversion",
  "14-participles-rule.html": "participles",
  "15-relative-clauses-rule.html": "relative",
  "08-modals.html": "modals",
  "01-foundations.md": "foundations",
  "02-present.md": "present",
  "03-past.md": "past",
  "04-future.md": "future",
  "05-contrasts-and-pitfalls.md": "contrasts",
};

const LEVEL_LABELS = { basic: "Базовый", medium: "Средний", advanced: "Продвинутый" };
function levelLabel(value) { return LEVEL_LABELS[value] || "Архивное задание"; }

const TENSE_MAP = [
  { time: "Present", route: "present", items: [
    { name: "Present Simple", formula: "V1 / V-s", focus: "факт, привычка или состояние", uses: ["привычки и повторяемость", "состояния и общие истины", "расписания и придаточные будущего"], examples: ["I work from home every Friday.", "The train leaves at 6:40 tomorrow."], markers: ["always", "usually", "often", "sometimes", "rarely", "never", "every day", "every week", "once a week", "twice a month", "on Fridays", "in the morning", "how often"], trap: "Now не всегда требует Continuous: I now understand.", anchor: "present-simple" },
    { name: "Present Continuous", formula: "am/is/are + V-ing", focus: "процесс или временная ситуация", uses: ["действие прямо сейчас", "временная ситуация вокруг настоящего", "изменение и личная договорённость"], examples: ["I am working from home this week.", "We are meeting the designer at three."], markers: ["now", "right now", "at the moment", "at present", "currently", "today", "this week", "these days", "nowadays", "still", "Look!", "Listen!", "constantly"], trap: "Глаголы состояния обычно не употребляются в Continuous.", anchor: "present-continuous" },
    { name: "Present Perfect", formula: "have/has + V3", focus: "прошлое, связанное с настоящим", uses: ["текущий результат", "опыт и количество до настоящего", "состояние в незавершённый период"], examples: ["I have finished the report.", "She has known Eva since 2019."], markers: ["ever", "never", "already", "yet", "just", "recently", "lately", "so far", "up to now", "until now", "still", "since", "for", "today", "this week", "this year", "how many", "the first time"], trap: "Обычно не сочетается с законченным временем: yesterday, last year, in 2020.", anchor: "present-perfect-simple" },
    { name: "Present Perfect Continuous", formula: "have/has been + V-ing", focus: "деятельность и длительность до сейчас", uses: ["продолжающаяся деятельность", "повторяемость до настоящего", "недавняя причина видимого результата"], examples: ["I have been working for two hours.", "It has been raining; the road is wet."], markers: ["how long", "for", "since", "all day", "all morning", "all week", "lately", "recently", "these days", "so far", "up to now", "for ages"], trap: "Continuous не гарантирует, что действие всё ещё продолжается.", anchor: "present-perfect-continuous" },
  ]},
  { time: "Past", route: "past", items: [
    { name: "Past Simple", formula: "V2", focus: "событие в завершённом прошлом", uses: ["одиночное законченное событие", "последовательность событий", "прошлые привычки и состояния"], examples: ["I worked yesterday.", "She opened the door and walked in."], markers: ["yesterday", "last night", "last week", "last year", "ago", "in 2019", "the other day", "then", "when", "once", "one day"], trap: "После did используется V1: Did she go?, не Did she went?", anchor: "past-simple" },
    { name: "Past Continuous", formula: "was/were + V-ing", focus: "процесс в прошлый момент", uses: ["процесс в конкретный момент", "фон для короткого события", "два одновременных процесса"], examples: ["I was working at six.", "She was cooking when I called."], markers: ["while", "as", "when", "at five yesterday", "at nine last night", "this time yesterday", "at that moment", "all evening", "that month", "constantly"], trap: "When не выбирает форму автоматически: важна роль события в рассказе.", anchor: "past-continuous" },
    { name: "Past Perfect", formula: "had + V3", focus: "более раннее прошлое", uses: ["действие до другого прошлого события", "результат к прошлому моменту", "причина прошлого состояния"], examples: ["I had finished before six.", "The train had left when we arrived."], markers: ["before", "after", "by the time", "by then", "until then", "already", "just", "never … before", "by six o’clock", "when", "hadn’t … yet"], trap: "После установки временной рамки рассказ обычно возвращается к Past Simple.", anchor: "past-perfect-simple" },
    { name: "Past Perfect Continuous", formula: "had been + V-ing", focus: "деятельность до прошлой точки", uses: ["длительность до прошлого момента", "повторяемая деятельность", "причина заметного прошлого результата"], examples: ["I had been working for two hours.", "The road was wet because it had been raining."], markers: ["for", "since", "all day", "all morning", "all week", "before", "until then", "by the time", "how long", "when"], trap: "Со stative verbs обычно нужен Past Perfect Simple.", anchor: "past-perfect-continuous" },
  ]},
  { time: "Future", route: "future", items: [
    { name: "Future Simple", formula: "will + V1", focus: "прогноз, решение или обещание", uses: ["мнение и нейтральный прогноз", "решение в момент речи", "обещание, готовность или отказ"], examples: ["I think it will rain.", "I will help you with that."], markers: ["tomorrow", "next week", "next year", "tonight", "soon", "one day", "in a year", "probably", "perhaps", "maybe", "I think", "I expect", "I’m sure", "I doubt", "I promise"], trap: "Will — не универсальный знак будущего: планы, расписания и признаки требуют других конструкций.", anchor: "future-simple-will-v1" },
    { name: "Future Continuous", formula: "will be + V-ing", focus: "процесс в будущий момент", uses: ["действие в определённый будущий момент", "естественный ход событий", "нейтральный вопрос о планах"], examples: ["I will be working at six.", "Will you be using the car tonight?"], markers: ["this time tomorrow", "at this time next week", "at five tomorrow", "tomorrow at noon", "all day tomorrow", "from five to six", "when you arrive"], trap: "Форма не означает автоматически, что действие будет долгим.", anchor: "future-continuous-will-be-v-ing" },
    { name: "Future Perfect", formula: "will have + V3", focus: "результат к будущей точке", uses: ["завершение к сроку", "количество к будущему моменту", "опыт или длительность состояния к сроку"], examples: ["I will have finished by six.", "By June, she will have lived here for ten years."], markers: ["by", "by then", "by the time", "before", "by the end of", "by Friday", "by tomorrow", "by next year", "already"], trap: "By задаёт крайний срок; until подчёркивает продолжение до границы.", anchor: "future-perfect-simple-will-have-v3" },
    { name: "Future Perfect Continuous", formula: "will have been + V-ing", focus: "длительность к будущей точке", uses: ["продолжительность деятельности к сроку", "продолжающаяся серия", "процесс как причина будущего результата"], examples: ["I will have been working for two hours.", "By noon, she will have been driving all morning."], markers: ["for", "since", "by the time", "by then", "by the end of", "by next year", "how long", "all morning"], trap: "Форма редкая и тяжеловесная; если важен результат, чаще нужен Future Perfect Simple.", anchor: "future-perfect-continuous-will-have-been-v-ing" },
  ]},
];

const account = { user: null, csrf: null, available: false, demo: false, ready: true, pending: Promise.resolve(), verifying: null, draftTimer: null };
function storageKey(kind) { return `noeon-${kind}${account.user ? ":" + account.user.id : ""}`; }
const app = typeof document === "undefined" ? null : document.querySelector("#app");
const state = {
  manifest: null,
  theory: [],
  exercises: null,
  session: restoreSession(),
};

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

const slugify = (text) => text.toLowerCase()
  .trim()
  .replace(/[«»“”"'!?.,:;()[\]{}]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, "-")
  .replace(/^-+|-+$/g, "");

function decodeAnchor(anchor = "") {
  try { return decodeURIComponent(anchor); } catch { return anchor; }
}

// Compute IDs before rendering so every repeated heading, including the first,
// uses its h2 parent. The same index drives rule excerpts.
function markdownHeadings(markdown) {
  let inCode = false;
  const headings = [];
  markdown.replaceAll("\r\n", "\n").split("\n").forEach((line, index) => {
    if (line.startsWith("```")) { inCode = !inCode; return; }
    const match = !inCode && line.match(/^(#{1,4})\s+(.+)$/);
    if (match) headings.push({ index, level: match[1].length, base: slugify(match[2].replace(/\s+#+$/, "")) });
  });
  const counts = new Map(), used = new Set();
  for (const h of headings) counts.set(h.base, (counts.get(h.base) || 0) + 1);
  let parent = "";
  for (const h of headings) {
    let id = counts.get(h.base) > 1 && h.level > 2 && parent ? `${parent}--${h.base}` : h.base;
    const base = id;
    let n = 2;
    while (used.has(id)) id = `${base}--${n++}`;
    h.id = id; used.add(id);
    if (h.level === 2) parent = id;
    if (h.level === 1) parent = "";
  }
  return headings;
}

const normalise = (value) => String(value ?? "")
  .normalize("NFKC")
  .trim()
  .toLocaleLowerCase("en")
  .replace(/[’‘]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/\s+[–—-]\s+/g, " — ")
  .replace(/\s+/g, " ")
  .replace(/[.!?]+$/g, "");

function modalAnswerNormal(value) {
  return String(value ?? '').replace(/[’‘ʼ]/g,"'").trim().toLowerCase().replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim();
}

function inlineMarkdown(text) {
  let output = escapeHtml(text);
  output = output.replace(/`([^`]+)`/g, "<code>$1</code>");
  output = output.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  output = output.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');
  output = output.replace(/\[([^\]]+)\]\((?:content\/tenses\/)?([^#/)]+\.md)(?:#([^)]+))?\)/g, (_, label, file, anchor) => {
    const route = THEORY_ROUTE_BY_FILE[file] || "foundations";
    return `<a href="#theory/${route}${anchor ? `/${anchor}` : ""}">${label}</a>`;
  });
  return output;
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const headingIds = markdownHeadings(markdown).map(h => h.id);
  const output = [];
  let paragraph = [];
  let list = null;
  let table = [];
  let quote = [];
  let code = [];
  let inCode = false;

  const flushParagraph = () => {
    if (paragraph.length) output.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list) output.push(`<${list.type}>${list.items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</${list.type}>`);
    list = null;
  };
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((row) => !/^\s*\|?\s*:?-+/.test(row));
    if (rows.length) {
      const cells = rows.map((row) => row.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()));
      output.push(`<div class="table-wrap"><table><thead><tr>${cells[0].map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead><tbody>${cells.slice(1).map((row) => `<tr>${row.map((cell) => `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    }
    table = [];
  };
  const flushQuote = () => {
    if (quote.length) output.push(`<blockquote>${inlineMarkdown(quote.join(" "))}</blockquote>`);
    quote = [];
  };
  const flushAll = () => { flushParagraph(); flushList(); flushTable(); flushQuote(); };

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushAll();
      if (inCode) { output.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`); code = []; }
      inCode = !inCode;
      continue;
    }
    if (inCode) { code.push(line); continue; }
    if (/^\s*\|.+\|\s*$/.test(line)) { flushParagraph(); flushList(); flushQuote(); table.push(line); continue; }
    flushTable();
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const title = heading[2].replace(/\s+#+$/, "");
      output.push(`<h${level} id="${headingIds.shift()}">${inlineMarkdown(title)}</h${level}>`);
      continue;
    }
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (unordered || ordered) {
      flushParagraph(); flushQuote();
      const type = ordered ? "ol" : "ul";
      if (!list || list.type !== type) { flushList(); list = { type, items: [] }; }
      list.items.push((unordered || ordered)[1]);
      continue;
    }
    const quoteLine = line.match(/^>\s?(.*)$/);
    if (quoteLine) { flushParagraph(); flushList(); quote.push(quoteLine[1]); continue; }
    if (!line.trim()) { flushAll(); continue; }
    flushList(); flushQuote();
    paragraph.push(line.trim());
  }
  flushAll();
  return output.join("\n");
}

// Comparison keeps the same anchors in the page, modal and practice reference.
function comparisonRuleHtml(markdown) {
  const notes=[];
  const source=markdown.replace(/:::note ([^\n]+)\n([\s\S]*?)\n:::/g,(_,title,body)=>{
    const token='COMPARISONNOTE'+notes.length;
    notes.push(`<details class="comparison-note"><summary>${escapeHtml(title)}</summary>${markdownToHtml(body)}</details>`);
    return token;
  });
  let html=markdownToHtml(source).replaceAll('<div class="table-wrap">', '<div class="table-wrap" tabindex="0" role="region" aria-label="Таблица сравнения">');
  notes.forEach((note,index)=>{html=html.replace(`<p>COMPARISONNOTE${index}</p>`,note);});
  const sections=html.split(/(?=<h2 id=")/).map(part=>part.startsWith('<h2 ')?`<section class="comparison-rule-block">${part}</section>`:part).join('');
  return `<div class="comparison-rule">${sections}</div>`;
}


async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Не удалось загрузить ${url}`);
  return response.json();
}

function setNav(section) {
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const current = link.dataset.nav === section;
    link.classList.toggle("current", current);
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

const ROUTE_NAV = {
  students: "students", home: "home", grammar: "theory", theory: "theory", practice: "theory",
  tests:"theory", "test-preview":"theory", "test-attempt":"theory", session: "theory", assign: "theory", edit: "theory", results: "results",
  report: "results", profile: "profile", student: "profile", join: "profile", reset: "profile",
  "teacher-library":"profile", "task-issues":"profile", notifications: "profile", work: "results", "student-work": "profile", "review-queue":"students",
};
function syncRouteNav() {
  syncRoleNav();
  const route=location.hash.slice(1).split("/")[0] || "home";
  setNav(account.user?.role==='teacher' && ['students','student','student-work'].includes(route) ? 'students' : ROUTE_NAV[route] || "home");
}
let openedTheory = null;
function scrollTheory(parts) {
  const anchor = decodeAnchor(parts.slice(2).join("/"));
  const target = anchor ? document.getElementById(anchor) : document.querySelector(".theory-content");
  target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
}

const GRAMMAR_SECTIONS = {
  relative: { title: "Relative Clauses", subtitle: "Придаточные с «который»", description: "Придаточные со словом «который»: who, which, that, whose, where. Когда слово можно убрать, где нужны запятые, куда ставить предлог и чем what отличается от that.", theory: "relative", theoryReady: true, soon: true },
  participles: { title: "Participles", subtitle: "Причастия", description: "Participle I и II: boring и bored, boiling и boiled, the man standing there, Having finished, with her eyes closed, have it done. И как не ошибиться с подлежащим.", theory: "participles", theoryReady: true },
  inversion: { title: "Inversion", subtitle: "Инверсия", description: "Обратный порядок слов: вопросы, So do I, Here comes, Never have I, Not only, Only then, Had I known, On the hill stood. И где инверсия не нужна.", theory: "inversion" },
  conditionals: { title: "Conditionals", subtitle: "Условные предложения", description: "Реальные и «если бы»: zero, first, second, third, смешанные, unless и in case, wish, would rather, условия без if и инверсия.", theory: "conditionals", theoryReady: true },
  infinitive: { title: "Infinitive · -ing", subtitle: "Инфинитив и герундий", description: "to do, do или doing: после каких слов какая форма, пары со сменой смысла (stop, remember, try), предлоги, цель, формы инфинитива и герундия.", theory: "infinitive" },
  speaking: { title: "Say · Tell · Speak · Talk", subtitle: "Глаголы речи", description: "Четыре глагола «говорить»: say, tell, speak и talk. Управление, устойчивые сочетания, выражения и фразовые глаголы.", theory: "speaking" },
  nouns: { title: "Nouns", subtitle: "Существительные", description: "Исчисляемые и неисчисляемые, число, притяжательный падеж, составные слова, артикли и определители количества: правило и практика.", theory: "nouns" },
  reported: { title: "Reported Speech", subtitle: "Косвенная речь", description: "Сообщения, вопросы, просьбы и reporting verbs: отдельные подтемы и смешанная практика.", theory: "reported" },
  modals: { title: "Modal Verbs", subtitle: "Модальные глаголы", description: "Значения и формы модальных глаголов: 31 подтема, упражнения и мини-тексты.", theory: "modals" },
  tenses: { title: "Tenses", subtitle: "Временные формы", description: "12 временных форм, карта системы, употребление и сложные сопоставления.", theory: "foundations" },
  comparison: { title: "Degrees of Comparison", subtitle: "Степени сравнения прилагательных", description: "Образование форм, сравнение, равенство и точные смысловые различия.", theory: "comparison" },
  passive: { title: "Passive Voice", subtitle: "Пассивный залог", description: "Формы пассива, выбор фокуса и особые конструкции. Предложения, мини-тексты и преобразования.", theory: "passive" },
};
function grammarSectionForTheory(id) { return ["comparison","passive","modals","reported","nouns","speaking","infinitive","conditionals","inversion","participles","relative"].includes(id) ? id : "tenses"; }
function renderGrammar(topic = "", practice = false, student = null) {
  syncRouteNav();
  const sections = GRAMMAR_SECTIONS[topic] ? [[topic, GRAMMAR_SECTIONS[topic]]] : Object.entries(GRAMMAR_SECTIONS);
  app.innerHTML = `<div class="reading"><div class="eyebrow">${practice ? "Выберите раздел практики" : "Самостоятельные разделы"}</div><h1>${GRAMMAR_SECTIONS[topic]?.title || (practice ? "Практика" : "Темы")}</h1><p class="lead">${student ? "Выберите раздел для назначения ученику " + escapeHtml(student.name) + "." : "У каждого раздела — своя теория, темы и отдельные настройки практики."}</p>${!topic && typeof topicSearchHtml === "function" ? (practice || student ? topicSearchHtml("practice", student?.id || "") : topicSearchHtml()) : ""}<div class="grammar-sections gs-grid">${!topic&&account.user?.role==='teacher'?(practice||student?mixCardHtml(student):'')+(typeof NoeonThemed==='undefined'?'':NoeonThemed.card(student)):''}${grammarSectionsHtml(sections, { practice, student })}</div></div>`;
  document.title = `${student ? "Назначить задание" : practice ? "Практика" : GRAMMAR_SECTIONS[topic]?.title || "Грамматика"} — Grammar NOEON`;
}
function theoryCards() {
  return state.theory.map((entry, index) => `
    <a class="card" href="#theory/${entry.id}">
      <span class="eyebrow">Раздел ${String(index + 1).padStart(2, "0")}</span>
      <h3>${escapeHtml(entry.title)}</h3>
      <p>${escapeHtml(entry.description)}</p>
    </a>`).join("");
}

function todayRuleLink(topicId) {
  for(const row of TENSE_MAP)for(const item of row.items)if(item.name.toLowerCase().replaceAll(' ','_')===topicId)return '#theory/'+row.route+'/'+item.anchor;
  const comparisons={cmp_forms:'формы-и-орфография',cmp_superlatives:'превосходная-степень-и-группа',cmp_equality:'равенство-и-неравенство',cmp_development:'насколько-велика-разница',cmp_precision:'точность-сравнения-и-пропуски'};
  const nouns={noun_count_uncount:'исчисляемые-и-неисчисляемые-существительные',noun_plural_regular:'регулярное-образование-множественного-числа',noun_plural_irregular:'неправильное-множественное-число',noun_number_only:'только-единственное-или-только-множественное-число',noun_partitives:'как-посчитать-неисчисляемое-партитивы',noun_dual_meaning:'слова-с-двумя-значениями-исчисляемое-неисчисляемое',noun_possessive:'притяжательный-падеж-s-и-of',noun_compound:'составные-существительные-compound-nouns',noun_attributive:'существительное-в-роли-определения-noun-noun',noun_collective:'собирательные-существительные-collective-nouns',noun_articles:'артикли-и-определители-с-существительными',noun_quantifiers:'количественные-определители-quantifiers',noun_mixed:'проверка-перед-ответом',noun_text:'карта-раздела'};
  if(topicId.startsWith('pt_'))return '#theory/participles/'+(topicId==='pt_mixed'?'pt-traps':topicId.replaceAll('_','-'));
  if(topicId.startsWith('iv_'))return '#theory/inversion/'+topicId.replaceAll('_','-');
  if(topicId.startsWith('cd_'))return '#theory/conditionals/'+(topicId==='cd_all'?'cd-core':topicId.replace('_','-'));
  if(topicId.startsWith('ig_'))return '#theory/infinitive/'+({ig_verb_to:'ig-verb-to',ig_verb_ing:'ig-verb-ing',ig_prep:'ig-prep',ig_bare:'ig-bare',ig_object:'ig-object',ig_adj:'ig-adj',ig_meaning:'ig-meaning',ig_forms:'ig-forms',ig_mixed:'ig-after'}[topicId]||'ig-metro');
  if(topicId.startsWith('sp_'))return '#theory/speaking/'+(SPEAKING_FACTORY_TARGETS.find(t=>t.id===topicId)?.anchor||'sv-map');
  if(topicId.startsWith('sv_'))return '#theory/speaking/'+({"sv_say_tell": "sv-say-tell", "sv_tell_fixed": "sv-tell-fixed", "sv_say_fixed": "sv-say-objects", "sv_speak_talk": "sv-speak-talk", "sv_speak_language": "sv-speak-ability", "sv_phrases": "sv-phrases", "sv_mixed": "sv-after"}[topicId]||'sv-map');
  if(topicId.startsWith('noun_'))return '#theory/nouns/'+nouns[topicId];
  if(topicId.startsWith('nn_'))return '#theory/nouns/'+nouns[{nn_countable:'noun_count_uncount',nn_uncountable:'noun_count_uncount',nn_quantity_choice:'noun_quantifiers',nn_some_any:'noun_quantifiers',nn_every_each_all:'noun_quantifiers',nn_both_either_neither:'noun_quantifiers',nn_container_partitive:'noun_partitives',nn_plural_regular:'noun_plural_regular',nn_plural_irregular:'noun_plural_irregular',nn_plural_compound:'noun_compound',nn_always_plural:'noun_number_only',nn_possessive_s:'noun_possessive',nn_possessive_plural:'noun_possessive',nn_double_possessive:'noun_possessive',nn_of_phrase:'noun_possessive',nn_compound_noun:'noun_compound',nn_modifier_number:'noun_attributive',nn_article_first_mention:'noun_articles',nn_article_known:'noun_articles',nn_article_unique:'noun_articles',nn_article_zero:'noun_articles',nn_article_institution:'noun_articles',nn_agreement:'noun_collective',nn_fix_mixed:'noun_mixed',nn_mixed_text:'noun_mixed'}[topicId]];
  if(topicId.startsWith('mv_'))return '#theory/modals';
  if(/^rs(?:\d|_)/.test(topicId))return '#theory/reported/'+(topicId==='rs_mixed'?'rs-check':topicId);
  if(topicId.startsWith('pv_'))return '#theory/passive';
  if(topicId.startsWith('cp_'))return '#theory/comparison/'+(comparisons[COMPARISON_RULE_TARGETS[topicId]]||'карта-раздела');
  return topicId.startsWith('cmp_')?'#theory/comparison/'+(comparisons[topicId]||'карта-раздела'):'#theory/contrasts';
}
function todayList(title,page,render,empty) {
  return `<section class="today-section"><h2>${escapeHtml(title)}</h2>${page.items.length?page.items.map(render).join(''):`<p class="subtle">${escapeHtml(empty)}</p>`}${page.total>page.items.length?`<p class="subtle">Показано ${page.items.length} из ${page.total}.</p>`:''}</section>`;
}
function todayResume(work) {
  return work?`<section class="today-resume"><p class="eyebrow">Можно продолжить</p><h2>${escapeHtml(work.title)}</h2><p class="today-resume-progress">Выполнено: ${Number(work.index)} из ${Number(work.total)}</p><button class="button primary" type="button" data-resume="${escapeHtml(work.id)}">Продолжить</button></section>`:'';
}
function clearTodayCache() { try { localStorage.removeItem("noeon-today-cache"); } catch {} }
function syncAuthHint() { if (typeof writeAuthHint === "function") writeAuthHint(); }
function readTodayCache(owner) { try { const saved = JSON.parse(localStorage.getItem("noeon-today-cache")); return saved?.owner === owner ? saved.data : null; } catch { return null; } }
function writeTodayCache(owner, data) { try { localStorage.setItem("noeon-today-cache", JSON.stringify({ owner, data })); } catch {} }
async function renderHome() {
  syncRouteNav();
  if(!account.user) {
    app.innerHTML=guestHomeHtml();initialiseHomeDemo();if(typeof mountHomeGames==='function')mountHomeGames(app,app.querySelector('.hg-hero'));
    return;
  }
  const owner=account.user.id,routeAtStart=location.hash;
  const paint=data=>{
    app.innerHTML='<h1 class="sr-only">Сегодня</h1><div class="today-account">'+(data.role==='student'?todayStudentMarkup(data):todayTeacherMarkup(data))+'</div>';
    bindAccountHistory();
    if(typeof mountHomeGames==='function')mountHomeGames(app.querySelector('.today-account'));
    app.querySelectorAll('[data-today-completed]').forEach(link=>link.addEventListener('click',async event=>{
      event.preventDefault();const href=link.getAttribute('href');
      try{await accountRequest('notifications/read',{id:'completed:'+link.dataset.todayCompleted});}catch{toast('Не удалось отметить уведомление прочитанным');}
      if(account.user?.id===owner&&location.hash===routeAtStart)location.hash=href;
    }));
  };
  // Сначала мгновенно показываем прошлый «день», затем заменяем свежими данными, если они изменились.
  const cached=readTodayCache(owner);
  if(cached)paint(cached);else app.innerHTML='<h1 class="sr-only">Сегодня</h1><p role="status">Загружаем ваш день…</p>';
  try {
    const data=await accountRequest('today');
    if(account.user?.id!==owner||location.hash!==routeAtStart)return;
    writeTodayCache(owner,data);
    if(!cached||JSON.stringify(cached)!==JSON.stringify(data))paint(data);
  }catch(error){
    if(account.user?.id!==owner||location.hash!==routeAtStart)return;
    if(error.status===401){account.user=null;account.csrf=null;state.exercises=null;state.session=restoreSession();clearTodayCache();syncAuthHint();await renderHome();syncScreenChrome();return;}
    if(cached)return;
    app.innerHTML='<h1 class="sr-only">Сегодня</h1><p role="status">Не удалось загрузить данные аккаунта. Проверьте соединение и повторите.</p><button class="button" id="retry-today">Повторить</button> <a class="button" href="#grammar">Изучить теорию</a>';
    app.querySelector('#retry-today').addEventListener('click',()=>renderHome());
  }
}

function renderProfile() {
  if (account.available) return renderAccount();
  syncRouteNav();
  const history = readHistory();
  const answered = history.reduce((sum, attempt) => sum + attempt.total, 0);
  const correct = history.reduce((sum, attempt) => sum + attempt.correct, 0);
  app.innerHTML = `<div class="reading profile-page">
    <span class="eyebrow">Личное пространство</span><h1>Профиль обучения</h1>
    <article class="profile-card">
      <div class="profile-avatar">N</div><div><h2>Локальный профиль</h2><p>Без регистрации и передачи персональных данных.</p></div>
      <div class="profile-row"><strong>Доступные материалы</strong><p>Времена и степени сравнения: теория, интерактивная карта и практика A1–C2.</p><a href="#grammar">Открыть грамматику →</a></div>
      <div class="profile-row"><strong>Учебная история</strong><p>${history.length} завершённых сессий · ${answered} ответов · ${correct} верных.</p><a href="#results">Посмотреть результаты →</a></div>
      <p class="subtle">Прогресс хранится только в этом браузере. Для входа откройте версию приложения с сервером личных кабинетов.</p>
    </article>
  </div>`;
}

const THEORY_SECTION_LINKS = {
  relative: [["Карта правила","relative","rc-case"],["Выбор слова","relative","rc-core"],["Whose · where","relative","rc-whose"],["Запятые · предлоги","relative","rc-comma"],["What · all that","relative","rc-what"],["Место · короче","relative","rc-place"],["С русского и проверка","relative","rc-ru"]],
  participles: [["Карта правила","participles","pt-kitchen"],["Суть и формы","participles","pt-core"],["С существительным","participles","pt-before"],["Обороты","participles","pt-time"],["Чьё действие · with","participles","pt-subject"],["See · have · выражения","participles","pt-object"],["С русского и проверка","participles","pt-ru"]],
  inversion: [["Карта правила","inversion","iv-park"],["Суть и станок","inversion","iv-core"],["Вопросы · где нет","inversion","iv-questions"],["So do I · Here comes","inversion","iv-so"],["Never · Hardly · Only","inversion","iv-never"],["At no time · So … that","inversion","iv-no"],["Без if · Место","inversion","iv-cond"],["Экзамены и проверка","inversion","iv-toefl"]],
  conditionals: [["Карта правила","conditionals","cd-mirror"],["Два мира","conditionals","cd-core"],["Реальные","conditionals","cd-zero"],["Если бы","conditionals","cd-second"],["Смешанные · без if","conditionals","cd-mixed"],["Wish · rather","conditionals","cd-wish"],["Ловушки и проверка","conditionals","cd-traps"]],
  infinitive: [["Карта правила","infinitive","ig-metro"],["Что перед глаголом","infinitive","ig-after"],["to do · doing","infinitive","ig-verb-to"],["Предлог и без to","infinitive","ig-prep"],["Смысл меняется","infinitive","ig-meaning"],["sb, цель, формы","infinitive","ig-object"],["Список и проверка","infinitive","ig-finder"]],
  speaking: [["Карта правила","speaking","sv-square"],["Как выбрать · что после","speaking","sv-map"],["Say и tell","speaking","sv-say"],["Speak и talk","speaking","sv-speak"],["Пересказ · формы","speaking","sv-ask"],["Выражения","speaking","sv-phrases"],["Похожие · с русского","speaking","sv-around"],["Экзамены и проверка","speaking","sv-exams"]],
  nouns: [["Карта правила","nouns","nouns-market"],["Счёт и число","nouns","исчисляемые-и-неисчисляемые-существительные"],["Партитивы и значения","nouns","как-посчитать-неисчисляемое-партитивы"],["Притяжательный","nouns","притяжательный-падеж-s-и-of"],["Составные и группы","nouns","составные-существительные-compound-nouns"],["Артикли и определители","nouns","артикли-и-определители-с-существительными"],["С русского и проверка","nouns","nr-12"]],
  reported: [["Карта правила","reported","rs-post"],["Основа", "reported", "rs01"], ["Вопросы", "reported", "rs09"], ["Просьбы и команды", "reported", "rs11"], ["Глаголы пересказа", "reported", "rs-verbs"], ["Сложные случаи", "reported", "rs20"], ["С русского и проверка", "reported", "rs-ru"]],
  modals: [['Карта правила','modals','mv-desk'],['Как выбрать · форма','modals','mv-r11'],['Значения · просьбы','modals','mv-r3'],['Нужно · нельзя','modals','mv-r6'],['Догадка · прошлое','modals','mv-r4'],['Will · have to','modals','mv-r9'],['Фразы и проверка','modals','mv-pairs']],
  comparison: [
    ['Карта правила','comparison','comparison-stadium'],
    ['Формы','comparison','формы-и-орфография'],
    ['Группа и артикли','comparison','превосходная-степень-и-группа'],
    ['Конструкции','comparison','равенство-и-неравенство'],
    ['Точность','comparison','точность-сравнения-и-пропуски'],
    ['С русского и проверка','comparison','cp-ru']
  ],
  passive: [
    ['Карта правила','passive','pv-theatre'],
    ['Формы','passive','pv-table'],
    ['Зачем пассив','passive','pv-focus'],
    ['Особые конструкции','passive','pv-modals']
  ]
};
function theorySectionLinks(active) {
  const section=grammarSectionForTheory(active);
  if(THEORY_SECTION_LINKS[section])return THEORY_SECTION_LINKS[section];
  const names={foundations:'Основы',present:'Present',past:'Past',future:'Future',contrasts:'Сопоставления'};
  return [['Карта правила','foundations','tenses-river'],...state.theory.filter(entry=>grammarSectionForTheory(entry.id)==='tenses').map(entry=>[names[entry.id]||entry.title,entry.id,''])];
}
// Карты, для которых пункт «Карта правила» добавлен к готовому списку разделов: нумерация разделов сдвигается на один.
const THEORY_MAP_ANCHORS={relative:'rc-case',inversion:'iv-park',nouns:'nouns-market',reported:'rs-post',comparison:'comparison-stadium',passive:'pv-theatre'};
function theorySectionIndex(active,anchor,links=theorySectionLinks(active)) {
  const map=THEORY_MAP_ANCHORS[active];
  if(map)return !anchor||anchor===map?0:1+theoryRuleSectionIndex(active,anchor,links);
  return theoryRuleSectionIndex(active,anchor,links);
}
// с какого раздела страницы начинается каждый пункт меню (после «Карты правила»)
const RULE_MENU_STARTS={relative:['rc-core','rc-whose','rc-comma','rc-what','rc-place','rc-ru'],reported:['rs-say','rs09','rs11','rs-verbs','rs-passive','rs-ru'],comparison:['cp-say','превосходная-степень-и-группа','равенство-и-неравенство','точность-сравнения-и-пропуски','cp-ru']};
function theoryRuleSectionIndex(active,anchor,links) {
  if(grammarSectionForTheory(active)==='tenses')return anchor==='tenses-river'?0:links.findIndex(link=>link[1]===active&&!link[2]);
  if(active==='modals')return modalsSectionIndex(anchor);
  if(active==='nouns')return nounsSectionIndex(anchor);
  if(active==='speaking')return speakingSectionIndex(anchor);
  if(active==='infinitive')return infinitiveSectionIndex(anchor);
  if(active==='conditionals')return conditionalsSectionIndex(anchor);
  if(active==='inversion')return inversionSectionIndex(anchor);
  if(active==='participles')return participlesSectionIndex(anchor);
  if(['reported','comparison','relative'].includes(active)&&typeof RK!=='undefined'&&RK.has(active)){const n=RK.sectionOf(active,anchor),from=RULE_MENU_STARTS[active];return Math.max(0,from.findLastIndex(x=>RK.sectionOf(active,x)<=n));}
  if(active==='reported'){const n=Number(anchor.slice(2));return !n||n<9?0:n<11?1:n<14?2:n<20?3:4;}
  if(active==='passive'){
    if(['pv-focus','pv-flow','pv-agent','pv-russian'].includes(anchor))return 1;
    return !anchor||['pv-table','pv-building','pv-aspect','pv-checklist','selected-form-title','selected-form-note','selected-form-example'].includes(anchor)?0:2;
  }
  if(['превосходная-степень-и-группа','артикли-и-определители'].includes(anchor))return 1;
  if(['равенство-и-неравенство','too-и-enough','less-и-least','насколько-велика-разница','модификаторы-равенства-и-кратность','постепенное-изменение','связанные-изменения'].includes(anchor))return 2;
  if(['точность-сравнения-и-пропуски','отрицание-и-логические-границы','пределы-шкалы-и-контекст','устойчивые-сравнения','проверка-перед-ответом'].includes(anchor))return 3;
  return 0;
}
function speakingSectionIndex(anchor) {
  const id=String(anchor||'');if(!id||id==='sv-square')return 0;
  const order=['sv-map','sv-after','sv-say','sv-tell','sv-say-tell','sv-speak','sv-talk','sv-speak-talk','sv-ask','sv-forms','sv-phrases','sv-around','sv-ru','sv-exams','sv-traps','sv-check'];
  const el=document.querySelector(`.svr [data-sv-id="${CSS.escape(id)}"]`),n=order.indexOf(el?.closest('.mv-sec')?.dataset.svId||id);
  return n<2?1:n<5?2:n<8?3:n<10?4:n<11?5:n<13?6:7;
}
function modalsSectionIndex(anchor) {
  const id=String(anchor||'');if(!id||id==='mv-desk')return 0;
  const order=['mv-r11','mv-r1','mv-r2','mv-r3','mv-ask','mv-r6','mv-r7','mv-r4','mv-r5','mv-r9','mv-r8'];
  const el=document.querySelector(`.md [data-modal-id="${CSS.escape(id)}"]`),n=order.indexOf(el?.closest('.mv-sec')?.dataset.modalId||id);
  return n<0?6:n<3?1:n<5?2:n<7?3:n<9?4:5;
}
function participlesSectionIndex(anchor) {
  const id=String(anchor||'');if(!id||id==='pt-kitchen')return 0;
  const order=['core','forms','before','feelings','after','time','having','reason','cond','result','subject','own','object','phrases','confuse','ru','comma','exams','traps','check'];
  const el=document.querySelector(`.pt [data-pt-id="${CSS.escape(id)}"]`),n=order.indexOf((el?.closest('.mv-sec')?.dataset.ptId||id).replace(/^pt-/,''));
  return n<2?1:n<5?2:n<10?3:n<12?4:n<15?5:6;
}
function inversionSectionIndex(anchor) {
  const groups=[['core','machine','finder','top','root'],['questions','q-','subject-q','neg-q','tags','none','embedded','false','f-','cleft'],['so','so-plus','so-minus','so-agree','here','here-be','there','there-goes','pronoun'],['never','never-row','rarely','little','nowhere','no-longer','hardly','hardly-','not-only','not-only-','only','only-','not-until'],['no','no-double','not-a','so-such','so-did','such'],['cond','place','place-','then','participle','other','compare','said','may','excl','imper','fronting'],['toefl','toefl-','c1','traps','check']];
  const a=String(anchor||'').replace(/^iv-/,''),i=groups.findIndex(g=>g.some(x=>x===a||x.endsWith('-')&&a.startsWith(x)));
  return i<0?0:i;
}
function conditionalsSectionIndex(anchor) {
  const a=String(anchor||'');
  if(!a||a==='cd-mirror')return 0;
  const order=[['cd-core','cd-builder','cd-top'],['cd-zero','cd-first','cd-conj','cd-unless','cd-as-long-as','cd-provided','cd-condition','cd-only-if','cd-even-if','cd-in-case','cd-whether','cd-suppose','cd-assuming'],['cd-second','cd-third','cd-were','cd-were-to','cd-if-i-were-you','cd-polite'],['cd-mixed','cd-implied','cd-inversion','cd-without','cd-but-for','cd-otherwise','cd-imperative','cd-if-so','cd-in-that-case'],['cd-wish','cd-unreal','cd-wish-main','cd-wish-could','cd-if-only','cd-rather','cd-time','cd-as-if','cd-prefer'],['cd-traps','cd-check']];
  const i=order.findIndex(g=>g.includes(a)||g.some(x=>a.startsWith(x+'-')));
  return i<0?1:i+1;
}
function infinitiveSectionIndex(anchor) {
  const groups=[['ig-metro'],['ig-map','ig-after'],['ig-verb-to','ig-want','ig-decide','ig-manage','ig-seem','ig-wh','ig-verb-ing','ig-enjoy','ig-avoid','ig-finish','ig-admit','ig-go','ig-worth'],['ig-prep','ig-prep-verb','ig-prep-adj','ig-prep-obj','ig-prep-free','ig-to-prep','ig-bare','ig-modal','ig-make-let','ig-help','ig-senses','ig-rather'],['ig-meaning','ig-remember','ig-forget','ig-stop','ig-try','ig-regret','ig-go-on','ig-mean','ig-need','ig-afraid','ig-sorry','ig-interested','ig-like','ig-same','ig-love','ig-used'],['ig-object','ig-obj-to','ig-obj-ing','ig-suggest','ig-forbid','ig-poss','ig-believe','ig-adj','ig-adj-to','ig-too','ig-first','ig-noun-to','ig-purpose','ig-subject','ig-forms','ig-perf-inf','ig-cont-inf','ig-pass','ig-perf-ger','ig-needs','ig-unreal','ig-neg'],['ig-finder','ig-list','ig-traps','ig-check']];
  const index=groups.findIndex(group=>group.includes(anchor));
  return index<0?0:index;
}
function nounsSectionIndex(anchor) {
  const groups=[
    ['исчисляемые-и-неисчисляемые-существительные','регулярное-образование-множественного-числа','неправильное-множественное-число','смена-гласной-или-добавление-en','одна-форма-для-обоих-чисел','заимствованные-формы','только-единственное-или-только-множественное-число','только-единственное-число','только-множественное-число'],
    ['как-посчитать-неисчисляемое-партитивы','слова-с-двумя-значениями-исчисляемое-неисчисляемое'],
    ['притяжательный-падеж-s-и-of','двойной-родительный','совместное-владение'],
    ['составные-существительные-compound-nouns','существительное-в-роли-определения-noun-noun','собирательные-существительные-collective-nouns'],
    ['артикли-и-определители-с-существительными','a-an','the','нулевой-артикль','количественные-определители-quantifiers'],
    ['nr-12','nr-13','nr-11','род-и-нейтральность','частые-ошибки','проверка-перед-ответом']
  ];
  const index=groups.findIndex(group=>group.includes(anchor));
  return index<0?0:index;
}
function theoryNav(active,anchor='') {
  const section=grammarSectionForTheory(active),title=GRAMMAR_SECTIONS[section].title;
  const links=theorySectionLinks(active),selected=theorySectionIndex(active,anchor,links);
  const label=links[selected]?.[0]||'Обзор';
  return `<div class="theory-section-nav"><nav class="grammar-breadcrumb" aria-label="Путь в грамматике"><a href="#grammar">Темы</a><span aria-hidden="true">›</span><a href="#theory/${GRAMMAR_SECTIONS[section].theory}">${escapeHtml(title)}</a><span aria-hidden="true">›</span><span aria-current="location">${escapeHtml(label)}</span></nav><nav class="theory-nav" aria-label="Темы раздела ${escapeHtml(title)}">${links.map(([name,slug,id],index)=>`<a class="${index===selected?'active':''}"${index===selected?' aria-current="location"':''} href="#theory/${slug}${id?'/'+id:''}">${escapeHtml(name)}</a>`).join('')}${GRAMMAR_SECTIONS[section].soon?'':`<a href="#practice/${section}${active==='passive'?'/'+['pv_D1','pv_D2','special'][selected]:''}">Практика →</a>`}</nav></div>`;
}
function syncTheoryNavigation(parts) {
  const node=document.querySelector('.theory-section-nav');
  if(node)node.outerHTML=theoryNav(parts[1],decodeAnchor(parts.slice(2).join('/')));
}

let disposeTenseMap = null;


// Страницы на rule-kit.js: карта над правилом и прокрутка к разделу (или к самой карте)
const RULE_PAGE_MAPS={
  foundations:()=>typeof tensesRiverHtml==='function'?[tensesRiverHtml(),initialiseTensesRiver]:null,
  comparison:()=>typeof comparisonMapHtml==='function'?[comparisonMapHtml(),initialiseComparisonMap]:null,
  reported:()=>typeof reportedMapHtml==='function'?[reportedMapHtml(),initialiseReportedMap]:null,
  relative:()=>typeof relativeMapHtml==='function'?[relativeMapHtml(),initialiseRelativeMap]:null,
};
function revealRulePage(slug,anchor) {
  const content=document.querySelector('.theory-content');
  if(!anchor||!RK.reveal(content,slug,anchor))document.getElementById(anchor)?.scrollIntoView({block:'start',behavior:'instant'});
}
async function renderTheory(parts) {
  syncRouteNav();
  const slug = state.theory.some((x) => x.id === parts[1]) ? parts[1] : "foundations";
  // раздел по вложенному якорю виден только после отрисовки правила, поэтому меню обновляем ещё раз
  if(parts[2]&&['participles','modals','speaking'].includes(slug))requestAnimationFrame(()=>syncTheoryNavigation(parts));
  const mapAnchor=THEORY_MAP_ANCHORS[slug];
  if(mapAnchor&&parts[2]===mapAnchor)requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById(mapAnchor)?.scrollIntoView({block:'start',behavior:'instant'})));
  const entry = state.theory.find((x) => x.id === slug);
  if(slug==='modals') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof modalsMapHtml==='function'?modalsMapHtml():''}${modalRuleHtml()}<a class="button primary theory-practice" href="#practice/modals">Перейти к практике →</a></section></div>`;
    initialiseModalRule(document.querySelector('.theory-content'));
    if(typeof initialiseModalsMap==='function')initialiseModalsMap(document.querySelector('.theory-content'));
    document.title='Modal Verbs — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealModalAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='participles') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof participlesMapHtml==='function'?participlesMapHtml():''}${participlesRuleHtml()}${GRAMMAR_SECTIONS.participles.soon?'<p class="subtle">Упражнения по этой теме скоро появятся. Пока тренируйтесь в играх на карте.</p>':'<a class="button primary theory-practice" href="#practice/participles">Перейти к практике →</a>'}</section></div>`;
    initialiseParticiplesRule(document.querySelector('.theory-content'));
    if(typeof initialiseParticiplesMap==='function')initialiseParticiplesMap(document.querySelector('.theory-content'));
    document.title='Participles — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealParticiplesAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='inversion') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof inversionMapHtml==='function'?inversionMapHtml():''}${inversionRuleHtml()}<a class="button primary theory-practice" href="#practice/inversion">Перейти к практике →</a></section></div>`;
    initialiseInversionRule(document.querySelector('.theory-content'));
    if(typeof initialiseInversionMap==='function')initialiseInversionMap(document.querySelector('.theory-content'));
    document.title='Inversion — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealInversionAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='conditionals') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof conditionalsMapHtml==='function'?conditionalsMapHtml():''}${conditionalsRuleHtml()}<a class="button primary theory-practice" href="#practice/conditionals">Перейти к практике →</a></section></div>`;
    initialiseConditionalsRule(document.querySelector('.theory-content'));
    if(typeof initialiseConditionalsMap==='function')initialiseConditionalsMap(document.querySelector('.theory-content'));
    document.title='Conditionals — Grammar NOEON';openedTheory=slug;
    if(parts[2]&&parts[2]!=='cd-mirror')requestAnimationFrame(()=>revealConditionalsAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    else if(parts[2])requestAnimationFrame(()=>document.getElementById('cd-mirror')?.scrollIntoView({block:'start'}));
    return;
  }
  if(slug==='infinitive') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof infinitiveMapHtml==='function'?infinitiveMapHtml():''}${infinitiveGerundRuleHtml()}<a class="button primary theory-practice" href="#practice/infinitive">Перейти к практике →</a></section></div>`;
    initialiseInfinitiveGerundRule(document.querySelector('.theory-content'));
    if(typeof initialiseInfinitiveMap==='function')initialiseInfinitiveMap(document.querySelector('.theory-content'));
    document.title='Infinitive · -ing — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealInfinitiveGerundAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='speaking') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof speakingMapHtml==='function'?speakingMapHtml():''}${speakingVerbsRuleHtml()}<a class="button primary theory-practice" href="#practice/speaking">Перейти к практике →</a></section></div>`;
    initialiseSpeakingVerbsRule(document.querySelector('.theory-content'));
    if(typeof initialiseSpeakingMap==='function')initialiseSpeakingMap(document.querySelector('.theory-content'));
    document.title='Say · Tell · Speak · Talk — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealSpeakingVerbsAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='nouns') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof nounsMapHtml==='function'?nounsMapHtml():''}${nounsRuleHtml()}<a class="button primary theory-practice" href="#practice/nouns">Перейти к практике →</a></section></div>`;
    initialiseNounsRule(document.querySelector('.theory-content'));
    if(typeof initialiseNounsMap==='function')initialiseNounsMap(document.querySelector('.theory-content'));
    document.title='Nouns — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealNounsAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }
  if(slug==='passive') {
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${typeof passiveMapHtml==='function'?passiveMapHtml():''}${passiveRuleHtml()}<a class="button primary theory-practice" href="#practice/passive/${['pv_D1','pv_D2','special'][theorySectionIndex('passive',decodeAnchor(parts.slice(2).join('/')))]}">Перейти к практике →</a></section></div>`;
    initialisePassiveRule(document.querySelector('.theory-content'));
    if(typeof initialisePassiveMap==='function')initialisePassiveMap(document.querySelector('.theory-content'));
    document.title='Passive Voice — Grammar NOEON';openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealPassiveAnchor(document.querySelector('.theory-content'),decodeAnchor(parts.slice(2).join('/'))));
    return;
  }

  if(typeof RK!=='undefined'&&RK.has(slug)) {
    const map=RULE_PAGE_MAPS[slug]?.();
    app.innerHTML=`<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content">${map?map[0]:''}${RK.html(slug)}${GRAMMAR_SECTIONS[grammarSectionForTheory(slug)].soon?'<p class="subtle">Упражнения по этой теме скоро появятся. Пока тренируйтесь в играх на карте.</p>':`<a class="button primary theory-practice" href="#practice/${grammarSectionForTheory(slug)}">Перейти к практике →</a>`}</section></div>`;
    const content=document.querySelector('.theory-content');
    RK.init(content);map?.[1]?.(content);
    document.title=`${entry.title} — Grammar NOEON`;openedTheory=slug;
    if(parts[2])requestAnimationFrame(()=>revealRulePage(slug,decodeAnchor(parts.slice(2).join('/'))));
    return;
  }

  app.innerHTML = `<div class="theory-layout">${theoryNav(slug,decodeAnchor(parts.slice(2).join('/')))}<section class="theory-content"><div class="loading-card">Загружаем раздел…</div></section></div>`;
  const response = await fetch(entry.file);
  if (!response.ok) throw new Error("Не удалось загрузить теорию");
  const markdown = await response.text();
  document.querySelector(".theory-content").innerHTML = `${slug === "foundations" ? (typeof tensesRiverHtml === "function" ? tensesRiverHtml() : tenseMapHtml()) : ""}${slug === "comparison" && typeof comparisonMapHtml === "function" ? comparisonMapHtml() : ""}<article>${["comparison","nouns"].includes(slug) ? comparisonRuleHtml(markdown) : markdownToHtml(markdown)}</article>${slug === "foundations" ? tenseToolsHtml() : ""}<a class="button theory-practice" href="#practice/${grammarSectionForTheory(slug)}">Перейти к практике →</a>`;
  if (slug === "foundations") { if (typeof initialiseTensesRiver === "function") initialiseTensesRiver(document.querySelector(".theory-content")); else initialiseTenseMap(); initialiseTenseTools(document.querySelector(".theory-content")); }
  if (slug === "comparison" && typeof initialiseComparisonMap === "function") initialiseComparisonMap(document.querySelector(".theory-content"));
  document.title = `${entry.title} — Grammar NOEON`;
  openedTheory = slug;
  if (parts[2]) requestAnimationFrame(() => scrollTheory(parts));
}

let ruleModal = null;
const ruleMarkdownCache = new Map();

function ruleSection(markdown, anchor) {
  if (!anchor) return markdown;
  anchor = decodeAnchor(anchor);
  const lines = markdown.replaceAll("\r\n", "\n").split("\n");
  const headings = markdownHeadings(markdown);
  const start = headings.find(heading => heading.id === anchor);
  if (!start) return markdown;
  const end = headings.find(heading => heading.index > start.index && heading.level <= start.level);
  return lines.slice(start.index, end?.index ?? lines.length).join("\n");
}

async function openRule(ref) {
  const parts = (ref.startsWith("#theory/") ? ref : ruleLink(ref)).slice(1).split("/");
  const entry = state.theory.find(section => section.id === parts[1]);
  if (!entry) return;
  if (!ruleModal) {
    const dialog = document.createElement("dialog");
    dialog.id = "rule-dialog";
    dialog.className = "rule-dialog";
    dialog.setAttribute("aria-labelledby", "rule-dialog-title");
    dialog.innerHTML = `<header class="rule-dialog-header"><h2 id="rule-dialog-title">Правило</h2><button type="button" class="button" aria-label="Закрыть правило">Закрыть</button></header><div class="rule-dialog-content theory-content" tabindex="0"></div>`;
    const previousOverflow = document.body.style.overflow;
    const returnFocus = document.activeElement;
    const modal = { dialog, controller: null };
    ruleModal = modal;
    document.body.append(dialog);
    document.body.style.overflow = "hidden";
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.querySelector(".rule-dialog-content").addEventListener("click", event => {
      const link = event.target.closest('a[href^="#theory/"]');
      if (link) { event.preventDefault(); openRule(link.getAttribute("href")); }
    });
    dialog.addEventListener("close", () => {
      modal.controller?.abort();
      document.body.style.overflow = previousOverflow;
      if (ruleModal === modal) ruleModal = null;
      dialog.remove();
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }, { once: true });
    dialog.showModal();
  }
  const modal = ruleModal;
  modal.controller?.abort();
  const controller = new AbortController();
  modal.controller = controller;
  const content = modal.dialog.querySelector(".rule-dialog-content");
  content.innerHTML = '<p role="status">Загружаем правило…</p>';
  try {
    let markdown = ruleMarkdownCache.get(entry.file);
    if (!markdown) {
      const response = await fetch(entry.file, { signal: controller.signal });
      if (!response.ok) throw new Error("Не удалось загрузить правило");
      markdown = await response.text();
      ruleMarkdownCache.set(entry.file, markdown);
    }
    if (controller.signal.aborted || !modal.dialog.open) return;
    if(typeof RK!=='undefined'&&RK.has(entry.id)) {
      content.innerHTML=RK.html(entry.id,'modal-'+entry.id+'-');RK.init(content);content.scrollTop=0;
      RK.reveal(content,entry.id,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='modals') {
      content.innerHTML=modalRuleHtml('modal-modals-');initialiseModalRule(content);content.scrollTop=0;
      revealModalAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='participles') {
      content.innerHTML=participlesRuleHtml('modal-participles-');initialiseParticiplesRule(content);content.scrollTop=0;
      revealParticiplesAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='inversion') {
      content.innerHTML=inversionRuleHtml('modal-inversion-');initialiseInversionRule(content);content.scrollTop=0;
      revealInversionAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='infinitive') {
      content.innerHTML=infinitiveGerundRuleHtml('modal-infinitive-');initialiseInfinitiveGerundRule(content);content.scrollTop=0;
      revealInfinitiveGerundAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='speaking') {
      content.innerHTML=speakingVerbsRuleHtml('modal-speaking-');initialiseSpeakingVerbsRule(content);content.scrollTop=0;
      revealSpeakingVerbsAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='nouns') {
      content.innerHTML=nounsRuleHtml('modal-nouns-');initialiseNounsRule(content);content.scrollTop=0;
      revealNounsAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    if(entry.id==='passive') {
      content.innerHTML=passiveRuleHtml('modal-passive-');initialisePassiveRule(content);content.scrollTop=0;
      revealPassiveAnchor(content,decodeAnchor(parts.slice(2).join('/')));return;
    }
    content.innerHTML = `<article>${["comparison","nouns"].includes(entry.id) ? comparisonRuleHtml(ruleSection(markdown, decodeAnchor(parts.slice(2).join("/")))) : markdownToHtml(ruleSection(markdown, decodeAnchor(parts.slice(2).join("/"))))}</article>`;
    content.scrollTop = 0;
  } catch (error) {
    if (controller.signal.aborted) return;
    content.innerHTML = '<p>Не удалось загрузить правило.</p><button type="button" class="button">Повторить</button>';
    content.querySelector("button").addEventListener("click", () => openRule(ref));
  }
}

// General reference only: never use answer-specific rule_refs before checking.
let practiceReference = null;
function disposePracticeReference() {
  practiceReference?.dispose();
  practiceReference = null;
}
// Search inside the rule panel shown next to an exercise: highlights every match in the open topic.
function createRuleSearch(dialog, reader) {
  const row = document.createElement('div');
  row.className = 'reference-search';
  row.innerHTML = '<input type="search" class="reference-search-input" placeholder="Поиск по правилу" aria-label="Поиск по правилу" autocomplete="off" spellcheck="false"><span class="reference-search-count" role="status" aria-live="polite"></span><button type="button" class="reference-search-step" data-step="-1" aria-label="Предыдущее совпадение">↑</button><button type="button" class="reference-search-step" data-step="1" aria-label="Следующее совпадение">↓</button>';
  dialog.querySelector('.reference-header').append(row);
  const input = row.querySelector('input'), count = row.querySelector('.reference-search-count');
  let hits = [], at = -1, timer = 0;
  const clearMarks = () => {
    reader.querySelectorAll('mark.rule-hit').forEach(mark => {
      const parent = mark.parentNode;
      mark.replaceWith(document.createTextNode(mark.textContent));
      parent?.normalize();
    });
    hits = []; at = -1;
  };
  const show = () => {
    if (!input.value.trim()) count.textContent = '';
    else count.textContent = hits.length ? `${at + 1} из ${hits.length}` : 'не найдено';
  };
  const go = index => {
    if (!hits.length) return;
    hits[at]?.classList.remove('is-current');
    at = (index + hits.length) % hits.length;
    const mark = hits[at];
    mark.classList.add('is-current');
    for (let node = mark.parentElement; node && node !== reader; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
    reader.scrollTop += mark.getBoundingClientRect().top - reader.getBoundingClientRect().top - reader.clientHeight / 3;
    show();
  };
  const run = () => {
    clearMarks();
    const query = input.value.trim().toLowerCase().replace(/ё/g, 'е');
    if (query.length < 2) { show(); return; }
    const walker = document.createTreeWalker(reader, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.nodeValue.trim() || node.parentElement.closest('script,style,select,textarea,input,[hidden],[aria-hidden="true"]')) continue;
      if (node.nodeValue.toLowerCase().replace(/ё/g, 'е').includes(query)) nodes.push(node);
    }
    for (const node of nodes) {
      const text = node.nodeValue, folded = text.toLowerCase().replace(/ё/g, 'е');
      const fragment = document.createDocumentFragment();
      let from = 0, index;
      while ((index = folded.indexOf(query, from)) >= 0) {
        if (index > from) fragment.append(text.slice(from, index));
        const mark = document.createElement('mark');
        mark.className = 'rule-hit';
        mark.textContent = text.slice(index, index + query.length);
        fragment.append(mark); hits.push(mark);
        from = index + query.length;
      }
      if (from < text.length) fragment.append(text.slice(from));
      node.replaceWith(fragment);
    }
    if (hits.length) go(0); else show();
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 180); });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); if (hits.length) go(at + (event.shiftKey ? -1 : 1)); else run(); }
    else if (event.key === 'Escape' && input.value) { event.preventDefault(); event.stopPropagation(); input.value = ''; run(); }
  });
  row.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (step) go(at + Number(step.dataset.step));
  });
  return { reset() { clearTimeout(timer); input.value = ''; hits = []; at = -1; count.textContent = ''; } };
}
function mountPracticeReference(session) {
  const button = document.querySelector('#practice-rule');
  if (!button) return;
  const key = account.user.id + ':' + (session.remote?.id || session.items.map(item => item.id).join('|'));
  if (practiceReference?.key !== key) disposePracticeReference();
  if (!practiceReference) {
    const dialog = document.createElement('dialog');
    dialog.id = 'practice-reference';
    dialog.className = 'practice-reference';
    dialog.setAttribute('aria-labelledby', 'practice-reference-title');
    const initial = exerciseSection(session.items[0]);
    dialog.innerHTML = `<header class="reference-header"><span class="reference-grip" aria-hidden="true"></span><div class="reference-row"><h2 id="practice-reference-title">Правило</h2><label class="reference-picker" for="reference-section"><span class="tm-sr">Тема</span><select id="reference-section"><option value="tenses">Tenses</option><option value="comparison">Adjectives (Degrees of Comparison)</option><option value="passive">Passive Voice</option><option value="reported">Reported Speech</option><option value="nouns">Nouns</option><option value="speaking">Say · Tell · Speak · Talk</option><option value="conditionals">Conditionals</option><option value="inversion">Inversion</option><option value="participles">Participles</option><option value="infinitive">Infinitive · -ing</option><option value="modals">Modal Verbs</option></select></label><button class="reference-close" type="button" data-reference-close aria-label="Закрыть правило">✕</button></div></header><div class="reference-reader theory-content" tabindex="0" role="region" aria-label="Текст правила"></div>`;
    document.body.append(dialog);
    const reader = dialog.querySelector('.reference-reader');
    const select = dialog.querySelector('select');
    const ruleSearch = createRuleSearch(dialog, reader);
    select.value = initial;
    const wide = matchMedia('(min-width: 1200px)');
    const positions = new Map();
    let current = '', controller, expanded = false, previousOverflow = null, readerTop = 0, mapShell = null;
    const syncButton = () => {
      const toggle = document.querySelector('#practice-rule');
      toggle?.setAttribute('aria-expanded', String(expanded));
      if (toggle) toggle.textContent = expanded ? 'Скрыть правило' : 'Правило';
    };
    const unlock = () => {
      if (previousOverflow !== null) { document.body.style.overflow = previousOverflow; previousOverflow = null; }
    };
    const layout = () => {
      if (dialog.open) readerTop = reader.scrollTop;
      if (dialog.open) dialog.close();
      document.body.classList.toggle('practice-reference-open', expanded && wide.matches);
      unlock();
      if (expanded) {
        if (wide.matches) dialog.show();
        else { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; dialog.showModal(); }
        reader.scrollTop = readerTop;
      }
      syncButton();
    };
    const collapse = () => {
      expanded = false;
      layout();
      document.querySelector('#practice-rule')?.focus({preventScroll:true});
    };
    const scrollToAnchor = anchor => {
      const target = [...reader.querySelectorAll('[id]')].find(node => node.id === decodeAnchor(anchor));
      for (let node = target?.closest('details'); node; node = node.parentElement?.closest('details')) node.open = true;
      const pinned = target?.closest('.rk')?.querySelector('.mv-nav')?.getBoundingClientRect().height || 0;
      if (target) reader.scrollTop += target.getBoundingClientRect().top - reader.getBoundingClientRect().top - pinned - 12;
    };
    const load = async (id, anchor = '') => {
      if (!GRAMMAR_SECTIONS[id]) return;
      const entries = state.theory.filter(row => grammarSectionForTheory(row.id)===id);
      if (!entries.length) return;
      positions.set(current, reader.scrollTop);
      ruleSearch.reset();
      current = id;
      select.value = id;
      controller?.abort();
      if (mapShell) { disposeTenseMap?.(); mapShell = null; }
      const request = new AbortController(); controller = request;
      reader.innerHTML = '<p role="status">Загружаем правило…</p>';
      const pages=typeof RK==='undefined'?[]:state.theory.filter(entry=>grammarSectionForTheory(entry.id)===id&&RK.has(entry.id));
      if(pages.length) {
        const many=pages.length>1;
        reader.innerHTML=(many?`<details class="reference-contents"><summary>Содержание темы</summary><nav aria-label="Содержание правила"><a href="#reference-map" data-reference-anchor="reference-map">Карта 12 времён</a>${pages.map(entry=>`<strong>${escapeHtml(entry.title)}</strong>${RK.pages[entry.id].secs.map(s=>`<a href="#reference-${entry.id}-${s.id}" data-reference-anchor="reference-${entry.id}-${s.id}">${s.title}</a>`).join('')}`).join('')}</nav></details><div id="reference-map">${tenseMapHtml()}</div>`:'')+pages.map(entry=>`<article data-reference-chapter="${entry.id}">${RK.html(entry.id,'reference-'+entry.id+'-')}</article>`).join('');
        RK.init(reader);mapShell=reader.querySelector('#tenses-map');if(mapShell)initialiseTenseMap();
        reader.scrollTop=positions.get(id)||0;
        if(anchor)scrollToAnchor(anchor);return;
      }
      if(id==='modals') {
        reader.innerHTML='<article data-reference-chapter="modals">'+modalRuleHtml('reference-modals-')+'</article>';
        initialiseModalRule(reader);reader.scrollTop=positions.get(id)||0;
        if(anchor)revealModalAnchor(reader,anchor);return;
      }
      if(id==='participles'){reader.innerHTML='<article data-reference-chapter="participles">'+participlesRuleHtml('reference-participles-')+'</article>';initialiseParticiplesRule(reader);reader.scrollTop=positions.get(id)||0;if(anchor)revealParticiplesAnchor(reader,anchor);return;}
      if(id==='inversion'){reader.innerHTML='<article data-reference-chapter="inversion">'+inversionRuleHtml('reference-inversion-')+'</article>';initialiseInversionRule(reader);reader.scrollTop=positions.get(id)||0;if(anchor)revealInversionAnchor(reader,anchor);return;}
      if(id==='conditionals'){reader.innerHTML='<article data-reference-chapter="conditionals">'+conditionalsRuleHtml('reference-conditionals-')+'</article>';initialiseConditionalsRule(reader);return;}
      if(id==='infinitive') {
        reader.innerHTML='<article data-reference-chapter="infinitive">'+infinitiveGerundRuleHtml('reference-infinitive-')+'</article>';
        initialiseInfinitiveGerundRule(reader);reader.scrollTop=positions.get(id)||0;
        if(anchor)revealInfinitiveGerundAnchor(reader,anchor);return;
      }
      if(id==='speaking') {
        reader.innerHTML='<article data-reference-chapter="speaking">'+speakingVerbsRuleHtml('reference-speaking-')+'</article>';
        initialiseSpeakingVerbsRule(reader);reader.scrollTop=positions.get(id)||0;
        if(anchor)revealSpeakingVerbsAnchor(reader,anchor);return;
      }
      if(id==='nouns') {
        reader.innerHTML='<article data-reference-chapter="nouns">'+nounsRuleHtml('reference-nouns-')+'</article>';
        initialiseNounsRule(reader);reader.scrollTop=positions.get(id)||0;
        if(anchor)revealNounsAnchor(reader,anchor);return;
      }
      if(id==='passive') {
        reader.innerHTML='<article data-reference-chapter="passive">'+passiveRuleHtml('reference-passive-')+'</article>';
        initialisePassiveRule(reader);reader.scrollTop=positions.get(id)||0;
        if(anchor)scrollToAnchor(anchor);return;
      }

      try {
        const chapters = await Promise.all(entries.map(async entry => {
          let markdown = ruleMarkdownCache.get(entry.file);
          if (!markdown) {
            const response = await fetch(entry.file, {signal:request.signal});
            if (!response.ok) throw Error('reference');
            markdown = await response.text(); ruleMarkdownCache.set(entry.file, markdown);
          }
          return {entry, markdown};
        }));
        if (request.signal.aborted || !dialog.isConnected) return;
        const contents = chapters.map(({entry, markdown}) => `<strong>${escapeHtml(entry.title)}</strong>${markdownHeadings(markdown).filter(h => h.level === 2).map(h => {
          const target = `reference-${entry.id}-${h.id}`;
          return `<a href="#${escapeHtml(target)}" data-reference-anchor="${escapeHtml(target)}">${escapeHtml(markdown.split(/\r?\n/)[h.index].replace(/^#+\s+/, ''))}</a>`;
        }).join('')}`).join('');
        reader.innerHTML = `<details class="reference-contents"><summary>Содержание темы</summary><nav aria-label="Содержание правила">${id === 'tenses' ? '<a href="#reference-map" data-reference-anchor="reference-map">Карта 12 времён</a>' : ''}${contents}</nav></details>${id === 'tenses' ? `<div id="reference-map">${tenseMapHtml()}</div>` : ''}${chapters.map(({entry,markdown}) => `<article data-reference-chapter="${escapeHtml(entry.id)}">${["comparison","nouns"].includes(entry.id) ? comparisonRuleHtml(markdown) : markdownToHtml(markdown)}</article>`).join('')}`;
        reader.querySelectorAll('[data-reference-chapter]').forEach(chapter => {
          chapter.querySelectorAll('[id]').forEach(node => { node.id = `reference-${chapter.dataset.referenceChapter}-${node.id}`; });
        });
        reader.querySelectorAll('.table-wrap').forEach(table => { table.tabIndex = 0; table.setAttribute('role', 'region'); table.setAttribute('aria-label', 'Таблица правила'); });
        mapShell = reader.querySelector('#tenses-map');
        if (mapShell) initialiseTenseMap();
        reader.scrollTop = positions.get(id) || 0;
        if (anchor) scrollToAnchor(anchor);
      } catch (error) {
        if (request.signal.aborted || !dialog.isConnected) return;
        reader.innerHTML = '<p role="status">Не удалось загрузить правило.</p><button type="button" class="button">Повторить</button>';
        reader.querySelector('button').addEventListener('click', () => load(id, anchor));
      }
    };
    select.addEventListener('change', () => load(select.value));
    const followReference = event => {
      if (!dialog.contains(event.target) && !mapShell?.contains(event.target)) return;
      const anchor = event.target.closest('[data-reference-anchor]');
      if (anchor) { event.preventDefault(); scrollToAnchor(anchor.dataset.referenceAnchor); return; }
      const link = event.target.closest('a[href^="#theory/"]');
      if (link) {
        event.preventDefault();
        const [,chapter,...parts] = link.getAttribute('href').slice(1).split('/');
        const topic = grammarSectionForTheory(chapter);
        const target = parts.length ? `reference-${chapter}-${decodeAnchor(parts.join('/'))}` : '';
        // Fullscreen moves the map outside the reader. Close it before following
        // its theory link, keeping the exercise and its draft on this route.
        if (mapShell) { disposeTenseMap?.(); mapShell = null; }
        void load(topic, target);
      }
    };
    document.addEventListener('click', followReference);
    dialog.querySelector('[data-reference-close]').addEventListener('click', collapse);
    dialog.addEventListener('cancel', event => { event.preventDefault(); collapse(); });
    dialog.addEventListener('click', event => { if (event.target === dialog && !wide.matches) collapse(); });
    let dragY = null;
    const header = dialog.querySelector('.reference-header');
    header.addEventListener('pointerdown', event => { if (!wide.matches && !event.target.closest('select,button')) dragY = event.clientY; });
    header.addEventListener('pointerup', event => { if (dragY !== null && event.clientY - dragY > 60) collapse(); dragY = null; });
    header.addEventListener('pointercancel', () => { dragY = null; });
    dialog.addEventListener('close', () => { if (!dialog.open && expanded) collapse(); });
    const escape = event => {
      if (event.key === 'Escape' && expanded && wide.matches && !document.querySelector('dialog:modal')) { event.preventDefault(); collapse(); }
    };
    document.addEventListener('keydown', escape);
    wide.addEventListener('change', layout);
    practiceReference = {key, syncButton, toggle() {
      if (expanded) collapse();
      else { expanded = true; layout(); if (!current) void load(initial); dialog.querySelector('[data-reference-close]').focus({preventScroll:true}); }
    }, dispose() {
      controller?.abort(); expanded = false;
      if (mapShell) { disposeTenseMap?.(); mapShell = null; }
      unlock();
      wide.removeEventListener('change', layout); document.removeEventListener('keydown', escape);
      document.removeEventListener('click', followReference);
      dialog.remove(); document.body.classList.remove('practice-reference-open');
    }};
  }
  practiceReference.syncButton();
  button.addEventListener('click', () => practiceReference?.toggle());
}

async function loadExercises() {
  if (account.user?.role !== "teacher") throw new Error("Банк упражнений доступен только учителю.");
  const bankOwner = account.user.id;
  if (state.exercises) return state.exercises;
  const chunks = await Promise.all(state.manifest.parts.map((part) => fetchJson(part.file)));
  if (account.user?.role !== "teacher" || account.user.id !== bankOwner) throw new Error("Сеанс учителя изменился. Откройте практику заново.");
  state.exercises = chunks.flat();
  return state.exercises;
}

const COMPARISON_LEGACY_TARGETS = [
  { id: "cmp_forms", label: "Формы, орфография и исключения" },
  { id: "cmp_superlatives", label: "Превосходная степень и группа" },
  { id: "cmp_equality", label: "Сравнение, равенство и меньшая степень" },
  { id: "cmp_development", label: "Усилители, кратность и изменение" },
  { id: "cmp_precision", label: "Точность, контекст и смысловые ограничения" },
];
const COMPARISON_TARGETS = [{"id": "cp_comparative", "label": "Сравнительная степень"}, {"id": "cp_superlative", "label": "Превосходная степень"}, {"id": "cp_choice", "label": "Выбор степени сравнения"}, {"id": "cp_er_est", "label": "Короткие формы: -er / -est"}, {"id": "cp_more_most", "label": "Длинные формы: more / most"}, {"id": "cp_spelling", "label": "Орфография сравнительных форм"}, {"id": "cp_irregular", "label": "Исключения: good, bad, far, old"}, {"id": "cp_as_as", "label": "Равенство: as … as"}, {"id": "cp_not_as_as", "label": "Неравенство: not as … as"}, {"id": "cp_multiples", "label": "Кратность: twice as … as"}, {"id": "cp_same_as", "label": "The same as"}, {"id": "cp_similar_different", "label": "Similar to / different from"}, {"id": "cp_modifier_comparative", "label": "Усилители: much, far, a bit"}, {"id": "cp_modifier_superlative", "label": "By far / easily + превосходная степень"}, {"id": "cp_even_still", "label": "Even / still + сравнительная степень"}, {"id": "cp_the_the", "label": "Чем … тем …"}, {"id": "cp_double_comparative", "label": "Всё больше: more and more"}, {"id": "cp_adverb", "label": "Сравнение наречий"}, {"id": "cp_fewer_less", "label": "Fewer или less"}, {"id": "cp_as_many_much", "label": "As many / as much"}, {"id": "cp_verb_comparison", "label": "Сравнение действий"}, {"id": "cp_than_pronoun", "label": "Местоимения после than"}, {"id": "cp_than_clause", "label": "Придаточное после than"}, {"id": "cp_than_expected", "label": "Than expected / than usual"}, {"id": "cp_more_than_number", "label": "More than + число"}, {"id": "cp_superlative_ever", "label": "Превосходная степень + ever"}, {"id": "cp_one_of_the", "label": "One of the + превосходная степень"}, {"id": "cp_least", "label": "Наименьшая степень: the least"}, {"id": "cp_ordinal_superlative", "label": "Порядковые числительные: the second largest"}, {"id": "cp_rewrite", "label": "Перефразирование сравнений"}, {"id": "cp_fix_mixed", "label": "Исправление ошибок в сравнениях"}];
const COMPARISON_TARGET_MIGRATION = {"cmp_forms": ["cp_comparative", "cp_choice", "cp_er_est", "cp_more_most", "cp_spelling", "cp_irregular"], "cmp_superlatives": ["cp_superlative", "cp_superlative_ever", "cp_one_of_the", "cp_least", "cp_ordinal_superlative"], "cmp_equality": ["cp_as_as", "cp_not_as_as", "cp_same_as", "cp_similar_different", "cp_fewer_less", "cp_as_many_much"], "cmp_development": ["cp_modifier_comparative", "cp_modifier_superlative", "cp_even_still", "cp_multiples", "cp_the_the", "cp_double_comparative"], "cmp_precision": ["cp_adverb", "cp_verb_comparison", "cp_than_pronoun", "cp_than_clause", "cp_than_expected", "cp_more_than_number", "cp_rewrite", "cp_fix_mixed"]};
const COMPARISON_RULE_TARGETS = {"cp_comparative": "cmp_forms", "cp_choice": "cmp_forms", "cp_er_est": "cmp_forms", "cp_more_most": "cmp_forms", "cp_spelling": "cmp_forms", "cp_irregular": "cmp_forms", "cp_superlative": "cmp_superlatives", "cp_superlative_ever": "cmp_superlatives", "cp_one_of_the": "cmp_superlatives", "cp_least": "cmp_superlatives", "cp_ordinal_superlative": "cmp_superlatives", "cp_as_as": "cmp_equality", "cp_not_as_as": "cmp_equality", "cp_same_as": "cmp_equality", "cp_similar_different": "cmp_equality", "cp_fewer_less": "cmp_equality", "cp_as_many_much": "cmp_equality", "cp_modifier_comparative": "cmp_development", "cp_modifier_superlative": "cmp_development", "cp_even_still": "cmp_development", "cp_multiples": "cmp_development", "cp_the_the": "cmp_development", "cp_double_comparative": "cmp_development", "cp_adverb": "cmp_precision", "cp_verb_comparison": "cmp_precision", "cp_than_pronoun": "cmp_precision", "cp_than_clause": "cmp_precision", "cp_than_expected": "cmp_precision", "cp_more_than_number": "cmp_precision", "cp_rewrite": "cmp_precision", "cp_fix_mixed": "cmp_precision"};
function comparisonPracticeTargets(ids) { return [...new Set(ids.flatMap(id=>COMPARISON_TARGET_MIGRATION[id]||[id]))]; }
const MODAL_TARGETS = [{"id": "mv_S00", "label": "Смешанный выбор: все модальные", "rule": "R11"}, {"id": "mv_S01", "label": "Форма: без -s, без to", "rule": "R1"}, {"id": "mv_S02", "label": "Вопрос и отрицание без do", "rule": "R2"}, {"id": "mv_S03", "label": "Два модальных подряд нельзя", "rule": "R1"}, {"id": "mv_S04", "label": "Умение сейчас: can / be able to", "rule": "R3"}, {"id": "mv_S05", "label": "Разрешение: can / could / may", "rule": "R3"}, {"id": "mv_S06", "label": "Просьбы и предложения", "rule": "R3"}, {"id": "mv_S07", "label": "Предложение-идея: could / might", "rule": "R3"}, {"id": "mv_S08", "label": "Совет: should / ought to", "rule": "R3"}, {"id": "mv_S09", "label": "Вывод о настоящем", "rule": "R4"}, {"id": "mv_S10", "label": "Вывод о прошлом: modal + have V3", "rule": "R4"}, {"id": "mv_S11", "label": "Умение в прошлом", "rule": "R5"}, {"id": "mv_S12", "label": "Обязанность и умение в прошлом и будущем", "rule": "R5"}, {"id": "mv_S13", "label": "Упрёк и сожаление: should have V3", "rule": "R5"}, {"id": "mv_S14", "label": "Needn't have и didn't need to", "rule": "R5"}, {"id": "mv_S15", "label": "Не использованная возможность: could have V3", "rule": "R5"}, {"id": "mv_S16", "label": "Нереальное прошлое: would have V3", "rule": "R5"}, {"id": "mv_S17", "label": "Must и have to", "rule": "R6"}, {"id": "mv_S18", "label": "Сила обязанности: must / need to / should / ought to", "rule": "R6"}, {"id": "mv_S19", "label": "Mustn't и don't have to", "rule": "R7"}, {"id": "mv_S20", "label": "Needn't и don't need to", "rule": "R7"}, {"id": "mv_S21", "label": "Запрет: can't / mustn't / not allowed", "rule": "R7"}, {"id": "mv_S22", "label": "Have to и need to как обычные глаголы", "rule": "R8"}, {"id": "mv_S23", "label": "Be allowed to", "rule": "R8"}, {"id": "mv_S24", "label": "Be supposed to", "rule": "R8"}, {"id": "mv_S25", "label": "Had better", "rule": "R8"}, {"id": "mv_S26", "label": "Would rather", "rule": "R8"}, {"id": "mv_S27", "label": "Will: прогноз и решение", "rule": "R9"}, {"id": "mv_S28", "label": "Won't / wouldn't: отказ", "rule": "R9"}, {"id": "mv_S29", "label": "Would: вежливость и гипотеза", "rule": "R9"}, {"id": "mv_S30", "label": "Shall: предложения с I / we", "rule": "R9"}];
const PASSIVE_LEGACY_TARGETS = [{"id": "pv_simple", "label": "Основные формы"}, {"id": "pv_process", "label": "Действие в процессе"}, {"id": "pv_perfect", "label": "Завершённость и предшествование"}, {"id": "pv_modals", "label": "Модальные и going to"}, {"id": "pv_questions", "label": "Вопросы и отрицания"}, {"id": "pv_patterns", "label": "Особые конструкции"}, {"id": "pv_nonfinite", "label": "Инфинитив, -ing и reporting passive"}];
const PASSIVE_TENSE_TARGETS = [{"id": "pv_present_simple", "label": "Present Simple"}, {"id": "pv_past_simple", "label": "Past Simple"}, {"id": "pv_future_simple", "label": "Future Simple"}, {"id": "pv_present_continuous", "label": "Present Continuous"}, {"id": "pv_present_perfect", "label": "Present Perfect"}, {"id": "pv_past_continuous", "label": "Past Continuous"}, {"id": "pv_past_perfect", "label": "Past Perfect"}, {"id": "pv_future_perfect", "label": "Future Perfect"}];
const PASSIVE_TARGETS = [{"id": "pv_D1", "label": "Формы пассива по временам"}, {"id": "pv_D2", "label": "Active или passive?"}, {"id": "pv_D3", "label": "Модальные и going to"}, {"id": "pv_D4", "label": "Инфинитив и -ing в пассиве"}, {"id": "pv_D5", "label": "It is said… / is believed to…"}, {"id": "pv_D6", "label": "Два дополнения и предлоги"}, {"id": "pv_D7", "label": "Get-passive и have something done"}, {"id": "pv_D8", "label": "make, allow, see в пассиве"}, {"id": "pv_D9", "label": "Ловушки: состояние, need doing, born"}, {"id": "pv_D10", "label": "By, with или без исполнителя"}, {"id": "pv_D11", "label": "Вопросы и порядок слов"}];
const NOUN_LEGACY_TARGETS = [{"id":"noun_count_uncount","label":"Исчисляемые и неисчисляемые"},{"id":"noun_plural_regular","label":"Правильное множественное число"},{"id":"noun_plural_irregular","label":"Неправильное множественное число"},{"id":"noun_number_only","label":"Только единственное или только множественное"},{"id":"noun_partitives","label":"Партитивы: a piece of, a cup of"},{"id":"noun_dual_meaning","label":"Слова с двумя значениями"},{"id":"noun_possessive","label":"Притяжательный падеж и of"},{"id":"noun_compound","label":"Составные существительные"},{"id":"noun_attributive","label":"Существительное в роли определения"},{"id":"noun_collective","label":"Собирательные существительные"},{"id":"noun_articles","label":"Артикли"},{"id":"noun_quantifiers","label":"Определители количества"},{"id":"noun_mixed","label":"Смешанные задания"},{"id":"noun_text","label":"Мини-тексты"}];
const NOUN_TARGETS = [{"id": "nn_countable", "label": "Исчисляемые существительные"}, {"id": "nn_uncountable", "label": "Неисчисляемые существительные"}, {"id": "nn_quantity_choice", "label": "Much / many, few / little"}, {"id": "nn_some_any", "label": "Some, any, no"}, {"id": "nn_every_each_all", "label": "Every, each, all"}, {"id": "nn_both_either_neither", "label": "Both, either, neither"}, {"id": "nn_container_partitive", "label": "Партитивы: a cup of, a piece of"}, {"id": "nn_plural_regular", "label": "Правильное множественное число"}, {"id": "nn_plural_irregular", "label": "Неправильное множественное число"}, {"id": "nn_plural_compound", "label": "Множественное число составных слов"}, {"id": "nn_always_plural", "label": "Только множественное число"}, {"id": "nn_possessive_s", "label": "Притяжательный падеж 's"}, {"id": "nn_possessive_plural", "label": "Притяжательный падеж во множественном числе"}, {"id": "nn_double_possessive", "label": "Двойной родительный"}, {"id": "nn_of_phrase", "label": "Конструкция с of"}, {"id": "nn_compound_noun", "label": "Составные существительные"}, {"id": "nn_modifier_number", "label": "Существительное-определение с числом"}, {"id": "nn_article_first_mention", "label": "Артикль: первое упоминание"}, {"id": "nn_article_known", "label": "Артикль: известный предмет"}, {"id": "nn_article_unique", "label": "Артикль: единственный в своём роде"}, {"id": "nn_article_zero", "label": "Нулевой артикль"}, {"id": "nn_article_institution", "label": "Артикль: school, hospital, university"}, {"id": "nn_agreement", "label": "Согласование глагола с существительным"}, {"id": "nn_fix_mixed", "label": "Исправление смешанных ошибок"}, {"id": "nn_mixed_text", "label": "Смешанные мини-тексты"}];
const NOUN_TARGET_MIGRATION = {"noun_count_uncount": ["nn_countable", "nn_uncountable", "nn_agreement"], "noun_plural_regular": ["nn_plural_regular"], "noun_plural_irregular": ["nn_plural_irregular"], "noun_number_only": ["nn_always_plural", "nn_agreement"], "noun_partitives": ["nn_container_partitive"], "noun_dual_meaning": ["nn_countable", "nn_uncountable"], "noun_possessive": ["nn_possessive_s", "nn_possessive_plural", "nn_double_possessive", "nn_of_phrase"], "noun_compound": ["nn_compound_noun", "nn_plural_compound"], "noun_attributive": ["nn_modifier_number", "nn_compound_noun"], "noun_collective": ["nn_agreement"], "noun_articles": ["nn_article_first_mention", "nn_article_known", "nn_article_unique", "nn_article_zero", "nn_article_institution"], "noun_quantifiers": ["nn_quantity_choice", "nn_some_any", "nn_every_each_all", "nn_both_either_neither"], "noun_mixed": ["nn_fix_mixed", "nn_mixed_text"], "noun_text": ["nn_mixed_text"]};
function nounPracticeTargets(ids) { return [...new Set(ids.flatMap(id=>NOUN_TARGET_MIGRATION[id]||[id]))]; }
const INFINITIVE_TARGETS = [{"id": "ig_verb_to", "label": "Глагол + to do"}, {"id": "ig_verb_ing", "label": "Глагол + doing"}, {"id": "ig_prep", "label": "Предлог + doing"}, {"id": "ig_bare", "label": "Голый инфинитив: do"}, {"id": "ig_object", "label": "Глагол + sb + to do / do"}, {"id": "ig_adj", "label": "Прилагательное + to do / doing"}, {"id": "ig_meaning", "label": "Смена смысла: remember, stop, try…"}, {"id": "ig_forms", "label": "Формы: to have done, being done…"}, {"id": "ig_mixed", "label": "Смешанные задания"}];
const SPEAKING_TARGETS = [{"id": "sv_say_tell", "label": "Say или tell: кому и что"}, {"id": "sv_tell_fixed", "label": "Tell: правда, история, различать"}, {"id": "sv_say_fixed", "label": "Say: готовые слова, таблички, слухи"}, {"id": "sv_speak_talk", "label": "Speak или talk"}, {"id": "sv_speak_language", "label": "Язык и умение говорить"}, {"id": "sv_phrases", "label": "Выражения и фразовые глаголы"}, {"id": "sv_mixed", "label": "Смешанные задания и тексты"}];
const SPEAKING_FACTORY_TARGETS = [
  {id:'sp_say_tell',label:'Say или tell',anchor:'sv-say-tell'},
  {id:'sp_tell_collocation',label:'Tell в устойчивых выражениях',anchor:'sv-tell-fixed'},
  {id:'sp_say_collocation',label:'Say в устойчивых выражениях',anchor:'sv-say-objects'},
  {id:'sp_speak_talk',label:'Speak или talk',anchor:'sv-speak-talk'},
  {id:'sp_language',label:'Язык и умение говорить',anchor:'sv-speak-ability'},
  {id:'sp_prepositions',label:'Предлоги после speak и talk',anchor:'sv-talk-topic'},
  {id:'sp_tell_pattern',label:'Tell: кому и что',anchor:'sv-tell'},
  {id:'sp_say_that',label:'Say + that',anchor:'sv-reported'},
  {id:'sp_structure_mixed',label:'Выбор конструкции',anchor:'sv-map'},
  {id:'sp_choose_verb',label:'Выбор глагола по контексту',anchor:'sv-map'},
  {id:'sp_fix_mixed',label:'Исправление ошибок',anchor:'sv-traps'},
  {id:'sp_mixed_text',label:'Смешанная практика в тексте',anchor:'sv-after'},
];
const SPEAKING_TARGET_MIGRATION = {
  sv_say_tell:['sp_say_tell','sp_tell_pattern','sp_say_that'],
  sv_tell_fixed:['sp_tell_collocation'],
  sv_say_fixed:['sp_say_collocation'],
  sv_speak_talk:['sp_speak_talk','sp_prepositions'],
  sv_speak_language:['sp_language'],
  sv_phrases:['sp_tell_collocation','sp_say_collocation','sp_prepositions'],
  sv_mixed:['sp_structure_mixed','sp_choose_verb','sp_fix_mixed','sp_mixed_text'],
};
function speakingPracticeTargets(ids) {
  return [...new Set(ids.flatMap(id=>[id,...(SPEAKING_TARGET_MIGRATION[id]||[])]))];
}

const REPORTED_LEGACY_TARGETS = [{"id": "rs01", "label": "Say / tell / ask"}, {"id": "rs02", "label": "Statements: Simple"}, {"id": "rs03", "label": "Statements: Continuous / Perfect"}, {"id": "rs04", "label": "Сохранение времени"}, {"id": "rs05", "label": "Местоимения и принадлежность"}, {"id": "rs06", "label": "Указатели времени"}, {"id": "rs07", "label": "Место и указательные слова"}, {"id": "rs08", "label": "Модальные значения"}, {"id": "rs09", "label": "Общие вопросы"}, {"id": "rs10", "label": "Специальные вопросы"}, {"id": "rs11", "label": "Утвердительные команды"}, {"id": "rs12", "label": "Запреты"}, {"id": "rs13", "label": "Просьбы"}, {"id": "rs14", "label": "Reporting verb + to"}, {"id": "rs15", "label": "Reporting verb + object + to"}, {"id": "rs16", "label": "Reporting verb + -ing"}, {"id": "rs17", "label": "Reporting verb + предлог + -ing"}, {"id": "rs18", "label": "Reporting verb + придаточная часть"}, {"id": "rs19", "label": "Выбор модели reporting verb"}, {"id": "rs20", "label": "Условные и продвинутые формы"}, {"id": "rs_mixed", "label": "Смешанные задания"}];
const REPORTED_TARGETS = [{"id": "rp_backshift_present", "label": "Сдвиг настоящего времени"}, {"id": "rp_backshift_past", "label": "Сдвиг прошедшего времени"}, {"id": "rp_backshift_future", "label": "Will → would"}, {"id": "rp_backshift_perfect", "label": "Сдвиг Perfect"}, {"id": "rp_backshift_modal", "label": "Can → could"}, {"id": "rp_no_shift_present_verb", "label": "Глагол сообщения в настоящем"}, {"id": "rp_no_shift_true", "label": "Факт остаётся верным"}, {"id": "rp_shift_optional", "label": "Сдвиг времени по контексту"}, {"id": "rp_pronouns", "label": "Местоимения"}, {"id": "rp_time_words", "label": "Указатели времени"}, {"id": "rp_place_words", "label": "Место и указательные слова"}, {"id": "rp_question_yesno", "label": "Общие вопросы: if / whether"}, {"id": "rp_question_wh", "label": "Специальные вопросы"}, {"id": "rp_question_embedded", "label": "Вопрос внутри предложения"}, {"id": "rp_command", "label": "Команды и запреты"}, {"id": "rp_request", "label": "Просьбы"}, {"id": "rp_advice", "label": "Советы"}, {"id": "rp_warning", "label": "Предупреждения"}, {"id": "rp_offer_invitation", "label": "Предложения и приглашения"}, {"id": "rp_verb_to_inf", "label": "Reporting verb + to do"}, {"id": "rp_verb_ing", "label": "Reporting verb + doing"}, {"id": "rp_verb_prep_ing", "label": "Reporting verb + предлог + doing"}, {"id": "rp_verb_that", "label": "Reporting verb + that"}, {"id": "rp_suggest", "label": "Suggest"}, {"id": "rp_modal_change", "label": "Модальные глаголы со сдвигом"}, {"id": "rp_modal_unchanged", "label": "Модальные глаголы без сдвига"}, {"id": "rp_conditional", "label": "Условные предложения в косвенной речи"}, {"id": "rp_mixed_story", "label": "Смешанные тексты"}, {"id": "rp_fix_mixed", "label": "Исправление смешанных ошибок"}, {"id": "rp_choose_report", "label": "Выбор подходящего сообщения"}];
const REPORTED_TARGET_MIGRATION = {"rs01": ["rp_choose_report", "rp_verb_that"], "rs02": ["rp_backshift_present", "rp_backshift_past", "rp_backshift_future"], "rs03": ["rp_backshift_present", "rp_backshift_perfect"], "rs04": ["rp_no_shift_true", "rp_no_shift_present_verb", "rp_shift_optional"], "rs05": ["rp_pronouns"], "rs06": ["rp_time_words"], "rs07": ["rp_place_words"], "rs08": ["rp_backshift_modal", "rp_modal_change", "rp_modal_unchanged"], "rs09": ["rp_question_yesno"], "rs10": ["rp_question_wh", "rp_question_embedded"], "rs11": ["rp_command"], "rs12": ["rp_command", "rp_warning"], "rs13": ["rp_request"], "rs14": ["rp_verb_to_inf", "rp_offer_invitation"], "rs15": ["rp_command", "rp_request", "rp_advice", "rp_warning", "rp_offer_invitation"], "rs16": ["rp_verb_ing", "rp_suggest"], "rs17": ["rp_verb_prep_ing"], "rs18": ["rp_verb_that"], "rs19": ["rp_verb_to_inf", "rp_verb_ing", "rp_verb_prep_ing", "rp_verb_that", "rp_suggest"], "rs20": ["rp_conditional", "rp_modal_change", "rp_modal_unchanged"], "rs_mixed": ["rp_mixed_story", "rp_fix_mixed", "rp_choose_report"]};
function reportedPracticeTargets(ids) { return [...new Set(ids.flatMap(id=>REPORTED_TARGET_MIGRATION[id]||[id]))]; }
const CONDITIONALS_TARGETS = [{"id": "cd_zero", "label": "Факты и привычки"}, {"id": "cd_first", "label": "Реальное будущее"}, {"id": "cd_conj", "label": "Союзы условия"}, {"id": "cd_second", "label": "Нереальное настоящее и будущее"}, {"id": "cd_third", "label": "Нереальное прошлое"}, {"id": "cd_mixed", "label": "Смешанные условия"}, {"id": "cd_implied", "label": "Условие без if"}, {"id": "cd_inversion", "label": "Инверсия"}, {"id": "cd_wish", "label": "Wish и if only"}, {"id": "cd_unreal", "label": "Rather, time, as if"}, {"id": "cd_all", "label": "Выбор типа и ловушки"}];
const INVERSION_TARGETS = [{"id": "iv_questions", "label": "Вопросы"}, {"id": "iv_none", "label": "Где инверсии нет"}, {"id": "iv_so", "label": "So do I, neither do I"}, {"id": "iv_here", "label": "Here comes, there goes"}, {"id": "iv_never", "label": "Never, rarely, little, nowhere"}, {"id": "iv_hardly", "label": "Hardly… when, no sooner… than"}, {"id": "iv_not_only", "label": "Not only… but also"}, {"id": "iv_only", "label": "Only… и not until…"}, {"id": "iv_no", "label": "Under no circumstances, at no time"}, {"id": "iv_so_such", "label": "So… that, such… that"}, {"id": "iv_cond", "label": "Should, were, had без if"}, {"id": "iv_place", "label": "Место и направление впереди"}, {"id": "iv_other", "label": "As, than, said, may"}];
const PARTICIPLES_TARGETS = [{"id": "pt_before", "label": "Перед существительным: boiling, boiled"}, {"id": "pt_feelings", "label": "Boring или bored"}, {"id": "pt_after", "label": "После существительного и границы who"}, {"id": "pt_time", "label": "Два действия вместе, when и while"}, {"id": "pt_having", "label": "Having done, having been done"}, {"id": "pt_reason", "label": "Причина"}, {"id": "pt_cond", "label": "Условие и уступка: if asked, although built"}, {"id": "pt_result", "label": "Результат и способ"}, {"id": "pt_subject", "label": "Чьё это действие"}, {"id": "pt_own", "label": "With her eyes closed, weather permitting"}, {"id": "pt_object", "label": "See him doing, have it done"}, {"id": "pt_phrases", "label": "Готовые выражения: considering, given"}, {"id": "pt_confuse", "label": "Герундий, Past Simple и прилагательные"}, {"id": "pt_ru", "label": "Где мешает русский"}, {"id": "pt_comma", "label": "Запятые"}, {"id": "pt_mixed", "label": "Смешанные задания"}];
function exerciseSection(item) {
  if(item?.topic==='participles'||/^pt-\d/.test(item?.id||''))return 'participles';
  if(item?.topic==='inversion'||/^inv-\d/.test(item?.id||''))return 'inversion';
  if(item?.topic==='conditionals'||/^CD\d+-/.test(item?.id||''))return 'conditionals';
  if(item?.topic==='infinitive'||/^ig-\d/.test(item?.id||''))return 'infinitive';
  if(item?.topic==='speaking'||/^sv-\d/.test(item?.id||''))return 'speaking';
  if(item?.topic==='nouns'||/^n-\d/.test(item?.id||''))return 'nouns';
  if(item?.topic==='reported'||item?.id?.startsWith('rs-'))return 'reported';
  if(item?.topic==='modals'||item?.id?.startsWith('MV-'))return 'modals';
  if(item?.topic==='passive'||/^pv\d?-/.test(item?.id||''))return 'passive';
  return item?.topic==='comparison'||item?.id?.startsWith('cmp-')?'comparison':'tenses';
}
function targetSection(id) { return id.startsWith('pt_')?'participles':id.startsWith('iv_')?'inversion':id.startsWith('cd_')?'conditionals':id.startsWith('ig_')?'infinitive':(id.startsWith('sv_')||id.startsWith('sp_'))?'speaking':(id.startsWith('noun_')||id.startsWith('nn_'))?'nouns':(/^(?:rs(?:\d|_)|rp_)/.test(id))?'reported':id.startsWith('mv_')?'modals':id.startsWith('pv_')?'passive':(id.startsWith('cmp_')||id.startsWith('cp_'))?'comparison':'tenses'; }
function supportedResponseContract(item) {return !item.retired&&(item.response_contract==='bounded-v1'||(['equivalents-review-v1','manual-review-v1'].includes(item.response_contract)&&item.type==='translation_ru_en'&&item.blanks?.length===1));}
const PRACTICE_TENSES = TENSE_MAP.flatMap(row => row.items.map(item => ({
  id: item.name.toLowerCase().replaceAll(" ", "_"), label: item.name,
}))).concat({ id: "other_constructions", label: "Другие конструкции" }, COMPARISON_LEGACY_TARGETS, COMPARISON_TARGETS, PASSIVE_LEGACY_TARGETS, PASSIVE_TENSE_TARGETS, PASSIVE_TARGETS, MODAL_TARGETS, REPORTED_LEGACY_TARGETS, REPORTED_TARGETS, NOUN_LEGACY_TARGETS, NOUN_TARGETS, SPEAKING_TARGETS, SPEAKING_FACTORY_TARGETS, INFINITIVE_TARGETS, CONDITIONALS_TARGETS, INVERSION_TARGETS, PARTICIPLES_TARGETS);

function exerciseTenses(item) {
  if(exerciseSection(item)==='passive'){
    const cells=(item.practice_tenses||item.tags||[]).filter(t=>/^pv_D(?:[1-9]|10|11)$/.test(t));
    return cells.length?[...new Set(cells)]:['pv_D1'];
  }
  const targets = item.practice_tenses || (item.blanks?.length
    ? item.blanks.map(blank => blank.tense_or_construction) : item.tags || []);
  return [...new Set(targets.filter(target=>typeof target!=='string'||!target.startsWith('mv_R')).map(target => target === "future_time_clause" ? "present_simple"
    : PRACTICE_TENSES.some(tense => tense.id === target) ? target : "other_constructions"))];
}

function shuffled(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Keep this skeleton algorithm aligned with scripts/audit_variety.py.
function varietySkeleton(prompt) {
  const func = new Set("a about after all already am an and any are as at be because been before being but by can could did do does each ever every for from had has have he her here him his how i if in into is it its just may me might must my n't never no not of on or our over shall she should since so some still than that the their them there these they this those to until us was we were what when where which while who whom whose why will with would yet you your".split(' '));
  let s=String(prompt||'').toLowerCase().replace(/\([^()]*\)|_{2,}/g,' G ');
  s=s.replace(new RegExp("(by the time|by the end of|by next \\w+|by tomorrow|yesterday|last \\w+|every \\w+|at the moment|right now|now|already|since|for the past|just|yet|tomorrow|next \\w+|ago|in \\d{4}|so far|recently|currently|tonight)",'g'),m=>m.replaceAll(' ','_').toUpperCase());
  const out=[];
  for(const w of s.match(/[A-Z_0-9]+|[a-z']+|[—?!.,:;]/g)||[]){
    if(w==='G'||w===w.toUpperCase()||func.has(w)||!/[a-zA-Z]/.test(w[0]))out.push(w);
    else if(out.at(-1)!=='w')out.push('w');
  }
  return out.join(' ');
}
function diversifyOrder(items) {
  const keys=item=>[item.cell||item.blanks?.[0]?.tense_or_construction||item.practice_tenses?.[0]||'',
    String(item.prompt||'').toLowerCase().trim().split(/\s+/).slice(0,2).join(' '),
    item.skeleton||varietySkeleton(item.prompt),
    String(item.blanks?.[0]?.base_verb||'').toLowerCase(),item.type+'/'+(item.layout||'')];
  const remaining=items.map(item=>({item,keys:keys(item)})),out=[];
  const weights=[3,3,3,2,1];
  const mini=x=>x.item.layout==='mini_text';
  while(remaining.length){
    const avoidMini=out.length&&mini(out.at(-1))&&remaining.some(x=>!mini(x));
    const mustMini=!(out.length&&mini(out.at(-1)))&&remaining.filter(mini).length>Math.floor(remaining.length/2);
    let best=0,score=Infinity;
    remaining.forEach((entry,i)=>{
      if((avoidMini&&mini(entry))||(mustMini&&!mini(entry)))return;
      let penalty=0;
      for(let d=1;d<=2;d++)if(out.length>=d)for(let k=0;k<weights.length;k++){
        if(entry.keys[k]&&entry.keys[k]===out.at(-d).keys[k])penalty+=weights[k]/d;
      }
      if(penalty<score){score=penalty;best=i;}
    });
    out.push(remaining.splice(best,1)[0]);
  }
  return out.map(x=>x.item);
}

// Least-covered targets get the next turn. Multi-tense exercises count towards
// every tested tense; exhausted pools never force repeats or unrelated tenses.
/* ---- Смешанная практика: несколько разделов (или все) в одном наборе ---- */
const MIX_SECTION_ORDER=['tenses','passive','modals','conditionals','reported','infinitive','nouns','comparison','speaking','inversion','participles'];
function mixCardHtml(student){
  const href=student?`#assign/${encodeURIComponent(student.id)}/mix`:'#practice/mix';
  return `<article class="card grammar-section gs gs-green" data-grammar-section="mix"><div class="gs-top"><span class="gs-tile" aria-hidden="true">+</span><span class="eyebrow">Несколько разделов сразу</span></div><h2>Смешанная практика</h2><p>Соберите набор из нескольких тем или из всех разделов сайта: задания распределяются между разделами поровну.</p><div class="comparison-shortcuts"><a class="button primary" href="${href}">${student?'Настроить задание':'Практика'} →</a></div></article>`;
}
function mixTargets(section){
  if(section==='tenses')return [...TENSE_MAP.flatMap(row=>row.items.map(item=>({id:item.name.toLowerCase().replaceAll(' ','_'),label:item.name}))),{id:'other_constructions',label:'Другие конструкции: going to, future in the past, used to'}];
  return {passive:PASSIVE_TARGETS,comparison:COMPARISON_TARGETS,modals:MODAL_TARGETS,reported:REPORTED_TARGETS,nouns:NOUN_TARGETS,speaking:state.manifest?.sections?.speaking>500?SPEAKING_FACTORY_TARGETS:SPEAKING_TARGETS,conditionals:CONDITIONALS_TARGETS,infinitive:INFINITIVE_TARGETS,inversion:INVERSION_TARGETS,participles:PARTICIPLES_TARGETS}[section]||[];
}
function mixedPractice(pool,count,random=Math.random){
  const groups=MIX_SECTION_ORDER.map(key=>({key,pool:pool.filter(item=>exerciseSection(item)===key),quota:0})).filter(group=>group.pool.length);
  const size=Math.min(count,pool.length);
  let assigned=0;
  while(assigned<size){
    const open=groups.filter(group=>group.quota<group.pool.length);if(!open.length)break;
    open.sort((a,b)=>a.quota-b.quota||random()-.5);open[0].quota++;assigned++;
  }
  return diversifyOrder(shuffled(groups.flatMap(group=>balancedPractice(group.pool,group.quota,random)),random),random);
}
function renderMixPractice(student=null){
  syncRouteNav();
  document.title=`${student?'Назначить задание':'Практика'}: смешанная — Grammar NOEON`;
  const levels=Object.keys(LEVEL_LABELS).filter(level=>state.manifest.levels3?.[level]>0);
  const sections=MIX_SECTION_ORDER.filter(id=>GRAMMAR_SECTIONS[id]&&!GRAMMAR_SECTIONS[id].soon);
  const sectionBlocks=sections.map(id=>`<fieldset class="mix-section" data-mix-section="${id}"><legend class="visually-hidden">${escapeHtml(GRAMMAR_SECTIONS[id].title)}</legend><label class="mix-section-head"><input type="checkbox" data-mix-all="${id}" checked><span><b>${escapeHtml(GRAMMAR_SECTIONS[id].title)}</b> <small>${escapeHtml(GRAMMAR_SECTIONS[id].subtitle)}</small></span></label><details><summary>Выбрать подтемы</summary><div class="level-options">${mixTargets(id).map(target=>`<label><input type="checkbox" name="tense" value="${escapeHtml(target.id)}" data-mix-of="${id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</div></details></fieldset>`).join('');
  app.innerHTML=`
    <div class="eyebrow">Практика · смешанная</div>
    ${student?`<a class="button" href="#student/${escapeHtml(student.id)}">← К ученику</a>`:''}
    <h1>${student?.assignmentEdit?'Изменить подборку':student?'Назначить задание':'Смешанная практика'}</h1>
    ${student?`<p>Ученик: <strong>${escapeHtml(student.name)}</strong>. ${student.assignmentEdit?'Можно сохранить текущие упражнения или выбрать новые. Предложения из других назначений исключены.':'Только новые предложения: всё, что вы уже назначали этому ученику, исключено.'}</p>`:''}
    <p class="lead">Отметьте разделы, которые нужно смешать. По умолчанию выбраны все темы всех разделов; подтемы можно уточнить. Задания распределяются между выбранными разделами поровну.</p>
    <form id="practice-form" class="filters" data-mix="1">
      <input type="hidden" name="topic" value="mix">
      ${student?'<div class="assignment-title field"><label for="assignment-title">Название задания</label><input id="assignment-title" name="title" required maxlength="160" value="Смешанная практика"></div>':''}
      <fieldset class="practice-mix"><legend>Разделы</legend><div class="tense-actions"><button class="button" type="button" data-mix-action="all">Все разделы</button><button class="button" type="button" data-mix-action="none">Снять выбор</button></div>${sectionBlocks}</fieldset>
      <fieldset class="practice-levels"><legend>Уровни сложности</legend><div class="tense-actions"><button class="button" type="button" data-level-action="all">Все уровни</button><button class="button" type="button" data-level-action="none">Снять выбор уровней</button></div><div class="level-options">${levels.map(level=>`<label><input type="checkbox" name="level" value="${escapeHtml(level)}" checked><span>${escapeHtml(levelLabel(level))}</span></label>`).join('')}</div></fieldset>
      <fieldset class="practice-formats"><legend>Форматы заданий</legend><p>Можно выбрать несколько.</p><div class="tense-actions"><button class="button" type="button" data-format-action="all">Все форматы</button><button class="button" type="button" data-format-action="none">Снять выбор форматов</button></div><div class="level-options">${Object.entries(state.manifest.types).map(([type,count])=>`<label><input type="checkbox" name="format" value="${escapeHtml(type)}" checked><span>${escapeHtml(TYPE_LABELS[type]||type)} · ${count}</span></label>`).join('')}</div></fieldset>
      <div class="field"><label for="count">Количество заданий</label><input id="count" name="count" type="number" inputmode="numeric" min="1" max="50" step="1" value="20" required aria-describedby="count-hint"><small id="count-hint">Введите число от 1 до 50.</small></div>
      <div class="filter-summary"><div id="available" role="status" aria-live="polite">Загружаем задания…</div><button class="button primary" type="submit" disabled>${student?'Проверить набор':'Начать тренировку →'}</button></div>
      <p id="practice-error" class="assignment-title" role="alert"></p>
    </form>`;
  const form=document.querySelector('#practice-form');
  if(student){form.dataset.assignmentStudent=student.id;form.assignmentAvailableIds=new Set(student.availableIds);}
  let refreshTimer=0;const refresh=()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{if(form.isConnected)updateAvailable();},150);};
  const syncHead=id=>{
    const boxes=[...form.querySelectorAll(`[data-mix-of="${id}"]`)],head=form.querySelector(`[data-mix-all="${id}"]`);
    const on=boxes.filter(box=>box.checked).length;head.checked=on===boxes.length;head.indeterminate=on>0&&on<boxes.length;
  };
  form.addEventListener('change',event=>{
    const target=event.target;
    if(target.dataset.mixAll){form.querySelectorAll(`[data-mix-of="${target.dataset.mixAll}"]`).forEach(box=>box.checked=target.checked);target.indeterminate=false;}
    else if(target.dataset.mixOf)syncHead(target.dataset.mixOf);
    if(target!==form.elements.count)refresh();
  });
  form.querySelectorAll('[data-mix-action]').forEach(button=>button.addEventListener('click',()=>{
    form.querySelectorAll('[data-mix-all],[data-mix-of]').forEach(box=>{box.checked=button.dataset.mixAction==='all';box.indeterminate=false;});refresh();
  }));
  form.querySelectorAll('[data-level-action]').forEach(button=>button.addEventListener('click',()=>{
    form.querySelectorAll('input[name="level"]').forEach(input=>{input.checked=!input.disabled&&button.dataset.levelAction==='all';});refresh();
  }));
  form.querySelectorAll('[data-format-action]').forEach(button=>button.addEventListener('click',()=>{
    setPracticeFormats(form,button.dataset.formatAction==='all'?'all':[]);refresh();
  }));
  if(student?.assignmentEdit){
    const edit=student.assignmentEdit,used=new Set(edit.items.flatMap(exerciseTenses)),editLevels=new Set(edit.items.map(item=>item.level));
    form.assignmentEdit=edit;
    form.elements.title.value=edit.title;
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=used.has(input.value));
    form.querySelectorAll('[name="level"]').forEach(input=>input.checked=editLevels.has(input.value));
    setPracticeFormats(form,[...new Set(edit.items.map(item=>item.type))]);
    form.elements.count.value=String(edit.items.length);
    sections.forEach(syncHead);
  }
  form.elements.count.addEventListener('input',refresh);
  form.addEventListener('submit',startSession);
  if(typeof mountTopicFilter==='function')mountTopicFilter(form.querySelector('.practice-mix'));
  loadExercises().then(async()=>{if(form.isConnected){updateAvailable();if(typeof restoreTeacherLibraryDraft==='function'&&student&&!student.assignmentEdit){await restoreTeacherLibraryDraft(form);sections.forEach(syncHead);updateAvailable();}}}).catch(error=>{if(form.isConnected)showError(error);});
}

function balancedPractice(pool, count, random = Math.random) {
  pool=pool.filter(item=>!item.retired);
  if(pool.length&&pool.every(i=>i.practice_group&&Number.isFinite(i.practice_weight)&&i.practice_weight>0)){
    const groups=[...new Set(pool.map(i=>i.practice_group))].map(key=>({key,pool:pool.filter(i=>i.practice_group===key),quota:0}));
    if(groups.length>1){
      const size=Math.min(count,pool.length),weight=groups.reduce((n,g)=>n+g.pool[0].practice_weight,0);
      for(const g of groups){g.ideal=size*g.pool[0].practice_weight/weight;g.quota=Math.min(g.pool.length,Math.floor(g.ideal));}
      let assigned=groups.reduce((n,g)=>n+g.quota,0);
      while(assigned<size){const available=groups.filter(g=>g.quota<g.pool.length);available.sort((a,b)=>(b.ideal-b.quota)-(a.ideal-a.quota));available[0].quota++;assigned++;}
      return diversifyOrder(shuffled(groups.flatMap(g=>balancedPractice(g.pool,g.quota,random)),random));
    }
  }
  const remaining = shuffled(pool, random).map(item => ({ item, targets: exerciseTenses(item) }));
  const coverage = Object.fromEntries(remaining.flatMap(entry => entry.targets).map(target => [target, 0]));
  const types = {}, result = [];
  let previous = [];
  while (result.length < count && remaining.length) {
    const available = shuffled([...new Set(remaining.flatMap(entry => entry.targets))], random);
    available.sort((a, b) => coverage[a] - coverage[b] || Number(previous.includes(a)) - Number(previous.includes(b)));
    const target = available[0];
    let bestIndex = -1, bestScore = Infinity;
    remaining.forEach((entry, index) => {
      if (!entry.targets.includes(target)) return;
      const others = entry.targets.filter(value => value !== target);
      const score = others.reduce((sum, value) => sum + coverage[value] + 1, 0) * 1000
        + (types[entry.item.type] || 0) * 2 + Number(result.at(-1)?.type === entry.item.type);
      if (score < bestScore) { bestScore = score; bestIndex = index; }
    });
    if (bestIndex < 0) break;
    const [{ item, targets }] = remaining.splice(bestIndex, 1);
    result.push(item);
    targets.forEach(value => coverage[value]++);
    types[item.type] = (types[item.type] || 0) + 1;
    previous = targets;
  }
  return diversifyOrder(result);
}

function updatedPracticeSettings(saved,topic){
  if(topic==='speaking'&&Array.isArray(saved.tenses))return {...saved,tenses:speakingPracticeTargets(saved.tenses)};
  if(topic==='comparison')return {...saved,...(Array.isArray(saved.tenses)?{tenses:comparisonPracticeTargets(saved.tenses)}:{})};
  if(topic==='nouns')return {...saved,...(Array.isArray(saved.tenses)?{tenses:nounPracticeTargets(saved.tenses)}:{})};
  if(topic==='reported')return {...saved,...(Array.isArray(saved.tenses)?{tenses:reportedPracticeTargets(saved.tenses)}:{})};
  if(topic!=='passive')return saved;
  const oldToNew={pv_simple:['pv_D1'],pv_process:['pv_D1'],pv_perfect:['pv_D1'],pv_modals:['pv_D3'],pv_questions:['pv_D11'],pv_patterns:['pv_D6','pv_D7','pv_D8','pv_D9','pv_D10'],pv_nonfinite:['pv_D4','pv_D5']};
  for(const t of PASSIVE_TENSE_TARGETS)oldToNew[t.id]=['pv_D1'];
  const copy={...saved};
  if(Array.isArray(copy.tenses))copy.tenses=[...new Set(copy.tenses.flatMap(t=>oldToNew[t]||[t]))];
  if(copy.type&&!['all','open_brackets','translation_ru_en','active_to_passive','multiple_choice','error_fix'].includes(copy.type))copy.type='all';
  return copy;
}
function practiceSettings(topic = "tenses") {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey("practice-settings:" + topic)));
    if (saved) return updatedPracticeSettings(saved,topic);
    const legacy = JSON.parse(localStorage.getItem(storageKey("practice-settings"))) || {};
    return (legacy.topic || "tenses") === topic ? updatedPracticeSettings(legacy,topic) : {};
  }
  catch { return {}; }
}

function selectedTenses(form) {
  const selected = [...form.querySelectorAll('input[name="tense"]:checked')].map(input => input.value);
  if (form.dataset?.mix || !form.elements.topic) return selected;
  return selected.filter(id => targetSection(id) === form.elements.topic.value);
}
function selectedFormats(form) {
  return [...form.querySelectorAll('input[name="format"]:checked')].filter(input=>!input.disabled).map(input=>input.value);
}
function setPracticeFormats(form, formats) {
  form.querySelectorAll('input[name="format"]').forEach(input=>{input.checked=!input.disabled&&(formats==='all'||formats.includes(input.value));});
}

function selectedLevels(form) {
  return [...form.querySelectorAll('input[name="level"]:checked')].map(input => input.value);
}

function assignmentSentenceKeys(item) {
  const prompt = item.prompt || "", options = item.options || [], texts = [];
  if(item.topic==='conditionals'){
    texts.push(...(item.sentences||[]),...Object.values(item.fixes||{}),...(item.sort_items||[]),...(item.starts||[]).map((start,n)=>start+' '+item.blanks[n].answer));
  }
  const gaps = prompt.match(/_{2,}/g) || [];
  if(!(item.topic==='conditionals'&&['match','sort','hunt','word_order'].includes(item.type)))texts.push(options.length && !gaps.length && item.type !== "meaning_choice" ? [prompt,...options].join("\n") : prompt);
  const completed = [];
  if (item.answer_text) completed.push(item.answer_text);
  if (options.length && item.type !== "meaning_choice") {
    for (const index of item.accepted_option_indices || [item.correct_option_index]) {
      const answer = options[index];
      if (typeof answer !== "string") continue;
      if (gaps.length) {
        const pieces = answer.split(/\s*\/\s*/); let n = 0;
        completed.push(prompt.replace(/_{2,}/g, () => pieces.length === gaps.length ? pieces[n++] : answer));
      } else if (answer.trim().split(/\s+/).length >= 4) completed.push(answer);
    }
  } else if (!item.blanks?.length && !options.length) {
    completed.push(item.answer, ...(item.accepted_answers || []));
  }
  texts.push(...completed);
  for (const text of completed) if (typeof text === "string") {
    texts.push(...text.split(/[.!?]+\s+/).filter(part => part.trim().split(/\s+/).length >= 4));
  }
  const normaliseSentence = text => String(text).normalize("NFKC").toLowerCase().replace(/^\s*\d+\s*[.)]\s*/, "").replace(/[^\p{L}\p{N}]+/gu," ").trim();
  return [...new Set([`id:${item.id}`, ...texts.filter(text => typeof text === "string" && text.trim()).map(text => `sentence:${normaliseSentence(text)}`)])];
}

function uniqueAssignmentPool(pool) {
  const used = new Set();
  return pool.filter(item => {
    const keys = assignmentSentenceKeys(item);
    if (keys.some(key => used.has(key))) return false;
    keys.forEach(key => used.add(key)); return true;
  });
}

// Ready selections use the same filters and permission checks as custom practice.
function practicePresets(topic) {
  if(topic==='modals')return [{id:'modals-short',title:'Смешанная тренировка',description:'Пять заданий на разные значения модальных глаголов.',tenses:MODAL_TARGETS.map(x=>x.id),levels:['basic','medium'],type:'modal_gap',count:5}];
  const common = {type:'open_brackets', levels:['basic','medium'], count:10};
  const simplePassive = ['pv_D1','pv_D2'];
  const shortTopics = {tenses:['present_simple','past_simple','future_simple'], passive:simplePassive, comparison:['cp_comparative','cp_superlative','cp_er_est','cp_more_most'], nouns:['nn_uncountable','nn_plural_regular','nn_article_first_mention'], speaking:state.manifest?.sections?.speaking>500?['sp_say_tell','sp_speak_talk','sp_language']:['sv_say_tell','sv_speak_talk','sv_speak_language'], infinitive:['ig_verb_to','ig_verb_ing','ig_prep']};
  if (!shortTopics[topic]) return [];
  const presets = topic === 'tenses' ? [
    {...common,id:'present-pair',title:'Present Simple vs Present Continuous',description:'Привычки и факты или действие сейчас.',tenses:['present_simple','present_continuous']},
    {...common,id:'past-pair',title:'Past Simple vs Present Perfect',description:'Завершённое прошлое или связь с настоящим.',tenses:['past_simple','present_perfect']},
  ] : topic === 'passive' ? [
    {...common,id:'passive-core',title:'Основные формы пассива',description:'Формы по временам и выбор между active и passive.',tenses:simplePassive},
    {...common,id:'passive-special',title:'Особые конструкции',description:'Модальные, неличные формы и особые конструкции.',tenses:['pv_D3','pv_D4','pv_D5','pv_D6','pv_D7','pv_D8']},
    {...common,id:'passive-traps',title:'Ловушки и порядок слов',description:'Границы пассива, исполнитель и вопросы.',tenses:['pv_D9','pv_D10','pv_D11']},
  ] : [];
  return presets.concat({id:'short',title:'Короткая тренировка',description:'Пять заданий на базовые формы.',tenses:shortTopics[topic],levels:['basic'],type:'open_brackets',count:5});
}
function practicePresetsMarkup(topic, assigning) {
  if(topic==='reported')return '<details class="practice-presets"><summary>Практика по подтемам · 30 блоков</summary><div class="comparison-shortcuts">'+REPORTED_TARGETS.map(t=>'<a class="button" href="#practice/reported/'+t.id+'">'+escapeHtml(t.label)+'</a>').join('')+'</div></details>';
  return `<section class="practice-presets" aria-labelledby="practice-presets-title"><h2 id="practice-presets-title">Готовые тренировки</h2><div class="practice-preset-grid">${practicePresets(topic).map(preset=>`<article class="practice-preset"><h3>${escapeHtml(preset.title)}</h3><p>${escapeHtml(preset.description)}</p><p class="preset-topics">${preset.tenses.map(id=>escapeHtml(PRACTICE_TENSES.find(t=>t.id===id)?.label||id)).join(' · ')}</p><p class="subtle">${preset.count} заданий · ${preset.levels.map(level=>escapeHtml(levelLabel(level))).join(', ')} · ${escapeHtml(TYPE_LABELS[preset.type])}</p><div class="preset-actions"><button type="button" class="button primary" data-practice-preset="${preset.id}" data-preset-action="start">${assigning?'Подготовить набор':`Начать ${preset.count} заданий`}</button><button type="button" class="button" data-practice-preset="${preset.id}" data-preset-action="customize">Настроить<span class="sr-only">: ${escapeHtml(preset.title)}</span></button></div></article>`).join('')}</div><p id="preset-status" role="status" aria-live="polite"></p></section>`;
}
function applyPracticePreset(form, preset) {
  for (const name of ['tense','level']) {
    const values = name === 'tense' ? preset.tenses : preset.levels;
    form.querySelectorAll(`input[name="${name}"]`).forEach(input=>{input.checked=values.includes(input.value);});
  }
  setPracticeFormats(form,[preset.type]);
  form.elements.count.value=String(preset.count);
  if(form.elements.title)form.elements.title.value=preset.title;
}
function bindPracticePresets(form, topic) {
  const container=document.querySelector('.practice-presets');
  if(!container)return;
  container.addEventListener('click',async event=>{
    const button=event.target.closest('[data-practice-preset]');
    if(!button||form.dataset.presetBusy)return;
    const preset=practicePresets(topic).find(item=>item.id===button.dataset.practicePreset);
    if(!preset)return;
    const owner=account.user?.id, route=location.hash, output=container.querySelector('#preset-status');
    const active=()=>form.isConnected&&account.user?.id===owner&&location.hash===route;
    form.dataset.presetBusy='true';form.inert=true;
    container.querySelectorAll('button').forEach(item=>item.disabled=true);
    output.textContent='Подбираем задания…';
    try {
      applyPracticePreset(form,preset);
      let size;
      if(account.user?.role==='student')size=(await previewStudentPractice(form))?.size;
      else {await loadExercises();if(!active())return;updateAvailable();size=Math.min(filteredExercises(form).length,preset.count);}
      if(!active())return;
      if(size!==preset.count||form.querySelector('[type=submit]').disabled){
        output.textContent=`Подборка пока недоступна целиком. Проверьте доступность и измените фильтры ниже.`;
        return;
      }
      output.textContent=`Выбрано: ${preset.title}. ${preset.count} заданий.`;
      form.inert=false;
      if(button.dataset.presetAction==='start')await startSession({preventDefault(){},currentTarget:form});
      else {form.scrollIntoView({behavior:'smooth',block:'start'});form.querySelector('[name="format"]:checked')?.focus({preventScroll:true});}
    } catch(error){if(active())output.textContent=error.message;}
    finally {form.inert=false;delete form.dataset.presetBusy;container.querySelectorAll('button').forEach(item=>item.disabled=false);}
  });
}

const OFFLINE_PRACTICE_MESSAGE = 'Нет соединения. Тренировка откроется, когда появится интернет';
function renderPractice(student = null, topic = location.hash.split("/")[1], studentAllowed = false) {
  if (!navigator.onLine) { syncRouteNav(); app.innerHTML = `<h1>Практика</h1><p role="status">${escapeHtml(OFFLINE_PRACTICE_MESSAGE)}</p><a class="button" href="#grammar">Изучить теорию</a>`; return; }
  if (student?.assignmentEdit && new Set(student.assignmentEdit.items.map(exerciseSection)).size > 1) return renderMixPractice(student);
  if (student?.assignmentEdit) topic = exerciseSection(student.assignmentEdit.items[0]);
  if (!account.user) { syncRouteNav(); app.innerHTML='<h1>Практика</h1><p>Ученикам доступны задания, назначенные учителем. Войдите в свой кабинет.</p><a class="button primary" href="#profile">Войти в кабинет</a> <a class="button" href="#theory/foundations">Изучить теорию</a>'; return; }
  if (account.user.role === "student" && !studentAllowed) return renderStudentPractice(topic);
  if (topic === 'mix') return account.user.role === 'teacher' ? renderMixPractice(student) : renderStudentPractice('');
  if (!GRAMMAR_SECTIONS[topic] || GRAMMAR_SECTIONS[topic].soon) return renderGrammar("", true, student);
  syncRouteNav();
  const section = GRAMMAR_SECTIONS[topic];
  document.title = `${student?.assignmentEdit ? "Редактировать задание" : student ? "Назначить задание" : "Практика"}: ${section.title} — Grammar NOEON`;
  const levels = Object.keys(LEVEL_LABELS).filter(level => state.manifest.levels3?.[level] > 0);
  app.innerHTML = `
    <div class="eyebrow">Практика · ${section.title}</div>
    ${student ? `<a class="button" href="#student/${escapeHtml(student.id)}">← К ученику</a>` : ""}
    <h1>${student?.assignmentEdit ? "Изменить подборку" : student ? "Назначить задание" : section.title}</h1>
    ${student ? `<p>Ученик: <strong>${escapeHtml(student.name)}</strong>. ${student.assignmentEdit ? "Можно сохранить текущие упражнения или выбрать новые. Предложения из других назначений исключены." : "Только новые предложения: всё, что вы уже назначали этому ученику, исключено."}</p>` : ""}
    <p class="lead">Выберите готовую тренировку или задайте свои фильтры ниже.</p>
    ${student?.assignmentEdit ? "" : practicePresetsMarkup(topic, !!student)}
    <form id="practice-form" class="filters">
      <input type="hidden" name="topic" value="${topic}">
      ${student ? '<div class="assignment-title field"><label for="assignment-title">Название задания</label><input id="assignment-title" name="title" required maxlength="160" value="Практика времён"></div>' : ""}
      <fieldset class="practice-tenses" data-section="tenses"><legend>Какие времена тренировать</legend>
        <div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div>
        <div class="tense-options">${TENSE_MAP.map(row => `<fieldset class="tense-group"><legend>${row.time}</legend>${row.items.map(item => `<label><input type="checkbox" name="tense" value="${item.name.toLowerCase().replaceAll(" ", "_")}" checked><span>${item.name}</span></label>`).join("")}</fieldset>`).join("")}</div>
        <label class="tense-extra"><input type="checkbox" name="tense" value="other_constructions" checked><span>Другие конструкции: going to, future in the past и used to</span></label>
        <p class="subtle">Задания на несколько времён появятся только тогда, когда выбраны все нужные для них времена. Без повторов внутри тренировки.</p>
      </fieldset>
      <fieldset class="practice-tenses" data-section="passive"><legend>Какие формы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${PASSIVE_TARGETS.map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${target.label}</span></label>`).join('')}</div><p>При выборе всех форматов: предложения — 40%, мини-тексты — 25%, выбор — 20%, исправление ошибок — 7%, перевод — 4%, Active → Passive — 4%. Все переводы проверяет преподаватель.</p><a href="#theory/passive">Открыть правило Passive Voice →</a></fieldset>
      <fieldset class="practice-tenses" data-section="comparison" hidden><legend>Какие сравнения тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${COMPARISON_TARGETS.map(target => `<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${target.label}</span></label>`).join("")}</div><p>В заданиях со скобками вводите форму или сравнительное сочетание по условию задания. Уровни — учебные ориентиры. Все задания проверяются автоматически: конкретные пропуски и выбор вариантов.</p><a href="#theory/comparison">Открыть справочник по сравнениям →</a></fieldset>
      <fieldset class="practice-tenses" data-section="modals"><legend>Какие модальные глаголы тренировать</legend><p>Выберите весь раздел, группу правил или отдельные подтемы. Можно сочетать несколько подтем.</p><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Весь раздел</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="modal-targets">${[...new Set(MODAL_TARGETS.map(t=>t.rule))].sort((a,b)=>Number(a.slice(1))-Number(b.slice(1))).map(rule=>`<details><summary>${escapeHtml(typeof MODAL_RULE_TITLES!=='undefined'?MODAL_RULE_TITLES['mv-'+rule.toLowerCase()]||rule:rule)}</summary><button class="button" type="button" data-modal-rule="${rule}">Выбрать эту группу</button>${MODAL_TARGETS.filter(t=>t.rule===rule).map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</details>`).join('')}</div><a href="#theory/modals">Открыть правило Modal Verbs →</a></fieldset>
      <fieldset class="practice-tenses" data-section="nouns"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${NOUN_TARGETS.map(target => `<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${target.label}</span></label>`).join("")}</div><p>Задания со скобками, выбором и мини-тексты. Ответ определяется контекстом: подсказок в условии нет. Все допустимые варианты принимаются.</p><a href="#theory/nouns">Открыть правило Nouns →</a></fieldset>
      <fieldset class="practice-tenses" data-section="speaking"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${(state.manifest?.sections?.speaking>500?SPEAKING_FACTORY_TARGETS:SPEAKING_TARGETS).map(target => `<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join("")}</div><p>${state.manifest?.sections?.speaking>500?'Пропуски, выбор ответа, мини-тексты, исправление ошибок и преобразование предложений.':'Скобки, выбор, мини-тексты, переводы, исправление ошибок и трансформации. Переводы проверяет преподаватель.'}</p><a href="#theory/speaking">Открыть правило Say · Tell · Speak · Talk →</a></fieldset>
      <input type="hidden" name="construction" value=""><p id="construction-filter" hidden>Практика по выбранной конструкции. <a href="#practice/conditionals">Все конструкции →</a></p>
      <fieldset class="practice-tenses" data-section="conditionals"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${CONDITIONALS_TARGETS.map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</div><a href="#theory/conditionals">Открыть правило Conditionals →</a></fieldset>
      <fieldset class="practice-tenses" data-section="inversion"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${INVERSION_TARGETS.map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</div><p>В скобках подлежащее и глагол стоят в обычном порядке. Нужный порядок и форму определяет контекст: иногда инверсия не нужна.</p><a href="#theory/inversion">Открыть правило Inversion →</a></fieldset>
      <fieldset class="practice-tenses" data-section="participles"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${PARTICIPLES_TARGETS.map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</div><p>В скобках дан глагол в начальной форме. Нужную форму (doing, done, being done, having done) подсказывает смысл: кто действует и когда.</p><a href="#theory/participles">Открыть правило Participles →</a></fieldset>
      <fieldset class="practice-tenses" data-section="infinitive"><legend>Какие темы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все темы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${INFINITIVE_TARGETS.map(target => `<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join("")}</div><p>Скобки, выбор, мини-тексты, переводы, исправление ошибок и трансформации. Форму (to do, doing или do) определяет контекст: в скобках дан только глагол.</p></fieldset>
      <fieldset class="practice-tenses" data-section="reported"><legend>Какие подтемы тренировать</legend><div class="tense-actions"><button class="button" type="button" data-tense-action="all">Выбрать все подтемы</button><button class="button" type="button" data-tense-action="none">Снять выбор</button></div><div class="level-options">${REPORTED_TARGETS.map(target=>`<label><input type="checkbox" name="tense" value="${target.id}" checked><span>${escapeHtml(target.label)}</span></label>`).join('')}</div><p>Общие и специальные вопросы, модели reporting verbs выбираются отдельно. Смешанные тексты и ошибки выбираются отдельно; при выборе всех подтем используется общий банк.</p><a href="#theory/reported">Открыть правило Reported Speech →</a></fieldset>
      <fieldset class="practice-levels"><legend>Уровни сложности</legend><div class="tense-actions"><button class="button" type="button" data-level-action="all">Все уровни</button><button class="button" type="button" data-level-action="none">Снять выбор уровней</button></div><div class="level-options">${levels.map(level => `<label><input type="checkbox" name="level" value="${escapeHtml(level)}" checked><span>${escapeHtml(levelLabel(level))}</span></label>`).join("")}</div></fieldset>
      <fieldset class="practice-formats"><legend>Форматы заданий</legend><p>Можно выбрать несколько.</p><div class="tense-actions"><button class="button" type="button" data-format-action="all">Все форматы</button><button class="button" type="button" data-format-action="none">Снять выбор форматов</button></div><div class="level-options">${Object.entries(state.manifest.section_types?.[topic] || state.manifest.types).map(([type,count])=>`<label><input type="checkbox" name="format" value="${escapeHtml(type)}" checked><span>${escapeHtml(TYPE_LABELS[type])}${account.user.role === "teacher" ? ` · ${count}` : ""}</span></label>`).join('')}</div></fieldset>
      <div class="field"><label for="count">Количество заданий</label><input id="count" name="count" type="number" inputmode="numeric" min="1" max="50" step="1" value="20" required aria-describedby="count-hint"><small id="count-hint">Введите число от 1 до 50.</small></div>
      <div class="filter-summary"><div id="available" role="status" aria-live="polite">Загружаем задания…</div><button class="button primary" type="submit" disabled>${student ? "Проверить набор" : "Начать тренировку →"}</button></div>
      <p id="practice-error" class="assignment-title" role="alert"></p>
    </form>
    `;

  const form = document.querySelector("#practice-form");
  if (student) form.dataset.assignmentStudent = student.id;
  if(student&&!student.assignmentEdit&&typeof restoreTeacherLibraryDraft==='function'){form.inert=true;const presets=app.querySelector('.practice-presets');if(presets)presets.inert=true;}
  if (student?.assignmentEdit) form.assignmentEdit = student.assignmentEdit;
  if (student) form.assignmentAvailableIds = new Set(student.availableIds);
  form.querySelectorAll("[data-section]").forEach(fieldset => { if (fieldset.dataset.section !== topic) fieldset.remove(); });
  form.querySelectorAll('[data-modal-rule]').forEach(button=>button.addEventListener('click',()=>{
    const ids=MODAL_TARGETS.filter(t=>t.rule===button.dataset.modalRule).map(t=>t.id);
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=ids.includes(input.value));
    updateAvailable();
  }));
  const saved = practiceSettings(topic);
  if(Number.isInteger(Number(saved.count))&&Number(saved.count)>=1&&Number(saved.count)<=50)form.elements.count.value=String(saved.count);
  const savedFormats=Array.isArray(saved.types)?saved.types:saved.type&&saved.type!=='all'?[saved.type]:null;
  if(savedFormats)setPracticeFormats(form,savedFormats);
  form.querySelectorAll('[data-format-action]').forEach(button=>button.addEventListener('click',()=>{
    setPracticeFormats(form,button.dataset.formatAction==='all'?'all':[]);updateAvailable();
  }));
  if (Array.isArray(saved.tenses)) form.querySelectorAll('input[name="tense"]').forEach(input => { if (targetSection(input.value) === topic) input.checked = saved.tenses.includes(input.value); });
  const savedLevels = Array.isArray(saved.levels) && saved.levels.every(level => levels.includes(level)) ? saved.levels : levels;
  form.querySelectorAll('input[name="level"]').forEach(input => { input.checked = savedLevels.includes(input.value); });
  form.querySelectorAll("[data-level-action]").forEach(button => button.addEventListener("click", () => {
    form.querySelectorAll('input[name="level"]').forEach(input => { input.checked = !input.disabled && button.dataset.levelAction === "all"; });
    updateAvailable();
  }));
  form.querySelectorAll("[data-tense-action]").forEach(button => button.addEventListener("click", () => {
    button.closest("fieldset").querySelectorAll('input[name="tense"]').forEach(input => { input.checked = button.dataset.tenseAction === "all"; });
    updateAvailable();
  }));
  if (student?.assignmentEdit) {
    const edit=student.assignmentEdit, tenses=[...new Set(edit.items.flatMap(exerciseTenses))], editLevels=new Set(edit.items.map(item=>item.level));
    form.elements.topic.value = exerciseSection(edit.items[0]);
    form.elements.title.value=edit.title;
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=tenses.includes(input.value));
    form.querySelectorAll('[name="level"]').forEach(input=>input.checked=!levels.some(level=>editLevels.has(level))||editLevels.has(input.value));
    setPracticeFormats(form,[...new Set(edit.items.map(item=>item.type))]);
    form.elements.count.value=String(edit.items.length);
    form.querySelector('[type=submit]').textContent='Проверить набор';
  }
  bindPracticePresets(form, topic);
  form.addEventListener("change", event => { if(event.target !== form.elements.count) updateAvailable(); });
  form.elements.count.addEventListener('input',updateAvailable);
  form.addEventListener("submit", startSession);
  if (student && !student.assignmentEdit && form.elements.topic.value === "comparison") form.elements.title.value = "Практика сравнений";
  if(student&&!student.assignmentEdit&&topic==="passive")form.elements.title.value="Практика пассива";
  if(student&&!student.assignmentEdit&&topic==="speaking")form.elements.title.value="Say · Tell · Speak · Talk";
  if(student&&!student.assignmentEdit&&topic==="infinitive")form.elements.title.value="Infinitive · -ing";
  if(student&&!student.assignmentEdit&&topic==="inversion")form.elements.title.value="Инверсия";
  if(student&&!student.assignmentEdit&&topic==="participles")form.elements.title.value="Причастия";
  if(student&&!student.assignmentEdit&&topic==="nouns")form.elements.title.value="Практика существительных";
  if(student&&!student.assignmentEdit&&topic==="reported")form.elements.title.value="Косвенная речь";
  if(student&&!student.assignmentEdit&&topic==="modals")form.elements.title.value="Практика модальных глаголов";
  const assigning=location.hash.startsWith('#assign/'),requested=decodeAnchor(location.hash.split('/')[assigning?3:2]||'');
  if(topic==='passive'&&(/^pv_D(?:[1-9]|10|11)$/.test(requested)||requested==='special')){
    const ids=requested==='special'?['pv_D3','pv_D4','pv_D5','pv_D6','pv_D7','pv_D8']:[requested];
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=ids.includes(input.value));
    setPracticeFormats(form,'all');
  }
  if(topic==='modals'&&/^mv_R(?:[1-9]|1[01])$/.test(requested)) {
    const ids=MODAL_TARGETS.filter(t=>'mv_'+t.rule===requested).map(t=>t.id);
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=ids.includes(input.value));
    setPracticeFormats(form,'all');
  }
  if(topic==='conditionals'&&state.manifest.construction_counts?.conditionals?.[requested]){
    form.elements.construction.value=requested;form.querySelector('#construction-filter').hidden=false;
    form.querySelectorAll('[name="tense"], [name="level"]').forEach(input=>input.checked=!input.disabled);setPracticeFormats(form,'all');
  }
  if(PRACTICE_TENSES.some(t=>t.id===requested)&&targetSection(requested)===topic) {
    form.querySelectorAll('[name="tense"]').forEach(input=>input.checked=topic==='comparison'?comparisonPracticeTargets([requested]).includes(input.value):topic==='reported'?reportedPracticeTargets([requested]).includes(input.value):topic==='nouns'?nounPracticeTargets([requested]).includes(input.value):topic==='speaking'?speakingPracticeTargets([requested]).includes(input.value):input.value===requested);
    form.querySelectorAll('[name="level"]').forEach(input=>input.checked=!input.disabled);
    setPracticeFormats(form,'all');
    // Topic picked in the search for this student: name the assignment after it and keep an older draft out of the way.
    if(student&&assigning){form.dataset.pickedTopic=requested;form.elements.title.value=PRACTICE_TENSES.find(t=>t.id===requested).label;}
  }
  if(typeof mountTopicFilter==='function')mountTopicFilter(form.querySelector('.practice-tenses'));
  if (account.user.role === "student") updateAvailable();
  else loadExercises().then(async()=>{if(form.isConnected){updateAvailable();if(typeof restoreTeacherLibraryDraft==='function')await restoreTeacherLibraryDraft(form);}}).catch(error=>{if(form.isConnected&&account.user?.role==='teacher')showError(error);});
}

function filteredExercises(form) {
  if (!state.exercises) return [];
  const levels = selectedLevels(form);
  const formats = selectedFormats(form);
  const tenses = selectedTenses(form);
  const pool = state.exercises.filter((item) => {
    const targets = exerciseTenses(item);
    return !item.retired && targets.length && targets.every(target => tenses.includes(target))
      && levels.includes(item.level) && formats.includes(item.type)
      && (!form.elements.construction?.value || item.tags?.includes(form.elements.construction.value))
      && (!form.assignmentAvailableIds || form.assignmentAvailableIds.has(item.id));
  });
  return form.assignmentAvailableIds ? uniqueAssignmentPool(pool) : pool;
}

function practiceCountError(form, minimum=Math.max(1,Number(form.elements.count.min)||1)) {
  const count=Number(form.elements.count.value);
  return Number.isInteger(count)&&count>=minimum&&count<=50?'':`Введите целое количество заданий от ${minimum} до 50.`;
}
function practiceFilterPayload(form) {
  return {topic:form.elements.topic.value,tenses:selectedTenses(form),levels:selectedLevels(form),types:selectedFormats(form),count:Number(form.elements.count.value),...(form.elements.construction?.value?{construction:form.elements.construction.value}:{})};
}
let previewSequence = 0;
async function previewStudentPractice(form) {
  const sequence=++previewSequence, owner=account.user?.id, filters=practiceFilterPayload(form);
  form.querySelector('[type=submit]').disabled=true;
  const output=form.querySelector('#available'), errorNode=form.querySelector('#practice-error');
  output.textContent='Подбираем задания…';errorNode.textContent='';
  localStorage.setItem(storageKey('practice-settings:'+filters.topic),JSON.stringify(filters));
  if(!filters.types.length){output.textContent='В тренировке: 0.';errorNode.textContent='Выберите хотя бы один формат.';return;}
  const countError=practiceCountError(form,1);
  if(countError){output.textContent='';errorNode.textContent=countError;return;}
  try {
    const result=await accountRequest('practice/preview',filters);
    if(sequence!==previewSequence||!form.isConnected||owner!==account.user?.id)return;
    output.textContent=`В тренировке: ${result.size}.`;
    const missing=result.missing.map(id=>PRACTICE_TENSES.find(t=>t.id===id)?.label||id);
    form.elements.count.min=String(filters.topic==='tenses'?Math.max(1,result.coverage):1);
    errorNode.textContent=practiceCountError(form)||(filters.topic==='tenses'&&missing.length?`Нет заданий для: ${missing.join(', ')}. Измените фильтры.`:'');
    let hint=form.querySelector('#count-hint');if(!hint){hint=document.createElement('small');hint.id='count-hint';form.elements.count.after(hint);}
    hint.textContent=filters.topic==='tenses'?`От ${Math.max(1,result.coverage)} до 50 — по заданию на каждое время. Итог: ${result.size}.`:`От 1 до 50. В наборе: ${result.size}.`;
    form.querySelector('[type=submit]').disabled=!result.canStart||!!errorNode.textContent;
    return result;
  } catch(error) {if(sequence===previewSequence&&form.isConnected&&owner===account.user?.id){output.textContent='';errorNode.textContent=error.message;}}
}
function updateAvailable() {
  const form = document.querySelector("#practice-form");
  if (!form) return;
  const topic = form.elements.topic?.value || "tenses";
  form.querySelectorAll("[data-section]").forEach(section => { section.hidden = section.dataset.section !== topic; });
  const tenses = selectedTenses(form);
  if(account.user?.role==='student') {void previewStudentPractice(form);return;}
  if (!state.exercises) return;
  const sectionPool = state.exercises.filter(item => !item.retired && (topic === 'mix' || exerciseSection(item) === topic));
  form.querySelectorAll('input[name="format"]').forEach(input=>{
    const total=sectionPool.filter(item=>item.type===input.value).length;
    input.disabled=!total;if(!total)input.checked=false;
    input.nextElementSibling.textContent=`${TYPE_LABELS[input.value]} · ${total}`;
  });
  form.querySelectorAll('[name="level"]').forEach(input=>{
    const total=sectionPool.filter(item=>item.level===input.value).length;
    input.disabled=!total;if(!total)input.checked=false;
    input.nextElementSibling.textContent=`${levelLabel(input.value)} · ${total.toLocaleString("ru-RU")}`;
  });
  const levels = selectedLevels(form);
  localStorage.setItem(storageKey("practice-settings:" + topic), JSON.stringify({ topic, tenses, levels, types: selectedFormats(form), count: form.elements.count.value }));
  const pool = filteredExercises(form), count = pool.length;
  const covered = new Set(pool.flatMap(exerciseTenses));
  const missing = PRACTICE_TENSES.filter(tense => tenses.includes(tense.id) && !covered.has(tense.id));
  const size = Math.min(count, topic !== "tenses" ? Number(form.elements.count.value) : Math.max(Number(form.elements.count.value), covered.size));
  form.elements.count.min=String(topic==='tenses'?Math.max(1,covered.size):1);
  const countError=practiceCountError(form);
  let hint=document.getElementById('count-hint');
  if(!hint){hint=document.createElement('small');hint.id='count-hint';form.elements.count.after(hint);}
  hint.textContent=countError?countError:topic==='tenses'?`От ${Math.max(1,covered.size)} до 50 — по заданию на каждое время. Итог: ${size}.`:`От 1 до 50. В наборе: ${size}.`;
  document.querySelector('#available').textContent=countError?`Доступно ${count.toLocaleString('ru-RU')}`:`Доступно ${count.toLocaleString('ru-RU')} · В тренировке ${size}`;
  document.querySelector('#practice-error').textContent=countError||(!levels.length?'Выберите хотя бы один уровень.':!tenses.length?'Выберите хотя бы одну тему.':!selectedFormats(form).length?'Выберите хотя бы один формат.':topic==='tenses'&&missing.length?`Нет заданий для: ${missing.map(t=>t.label).join(', ')}. Измените фильтры.`:'');
  form.querySelector("button[type=submit]").disabled = !!countError || count === 0 || (topic === "tenses" && missing.length > 0);
}

async function startSession(event) {
  event.preventDefault();
  if (!navigator.onLine) { toast(OFFLINE_PRACTICE_MESSAGE); return; }
  const form = event.currentTarget;
  const countError=practiceCountError(form);
  if(countError){form.querySelector('#practice-error').textContent=countError;return;}
  if(account.user?.role==='student') {
    const owner=account.user.id, originalRoute=location.hash,button=form.querySelector('[type=submit]');button.disabled=true;
    try {
      const started=await accountRequest('practice/start',practiceFilterPayload(form));
      if(account.user?.id!==owner||location.hash!==originalRoute)return;
      const saved=await accountRequest('practice/'+encodeURIComponent(started.id));
      if(account.user?.id!==owner||location.hash!==originalRoute)return;
      state.session={items:saved.items,...(typeof saved.contentOutdated==="boolean"?{contentOutdated:saved.contentOutdated}:{}),index:saved.index,answers:saved.answers,correct:saved.correct,checked:false,draft:saved.draft,remote:{id:saved.id,revision:saved.revision}};
      saveSession();location.hash='session';
    } catch(error){if(account.user?.id===owner&&form.isConnected){button.disabled=false;showAccountError('#practice-error',error);}}
    return;
  }
  if (account.user?.role !== "teacher") { location.hash="practice"; return; }
  const button = form.querySelector("button[type=submit]");
  const defaultLabel = form.dataset.assignmentStudent ? "Проверить набор" : "Начать тренировку →";
  const owner = account.user?.id, originalRoute = location.hash;
  button.disabled = true;
  button.textContent = "Готовим задания…";
  try { await loadExercises(); }
  catch (error) { if(account.user?.id!==owner||location.hash!==originalRoute)return; button.textContent = defaultLabel; updateAvailable(); showError(error); return; }
  if(account.user?.id!==owner||location.hash!==originalRoute)return;
  const pool = filteredExercises(form);
  const covered = new Set(pool.flatMap(exerciseTenses));
  const comparison = form.elements.topic?.value !== "tenses";
  if (!pool.length || (!comparison && selectedTenses(form).some(target => !covered.has(target)))) { button.textContent = defaultLabel; updateAvailable(); return; }
  const count = Math.min(comparison ? Number(form.elements.count.value) : Math.max(Number(form.elements.count.value), covered.size), pool.length);
  const selected = form.dataset.mix ? mixedPractice(pool, count) : balancedPractice(pool, count);
  if (form.dataset.assignmentStudent) {
    renderAssignmentPreview(form, selected);
    return;
  }
  let remote = null;
  if (account.user) {
    try { remote = await accountRequest("practice/start", { ids: selected.map(item => item.id) }); }
    catch (error) { button.disabled = false; button.textContent = "Начать тренировку →"; toast(error.message); return; }
  }
  state.session = { items: selected, index: 0, correct: 0, answers: [], checked: false, ...(remote ? { remote } : {}) };
  saveSession();
  location.hash = "session";
}

const stripSourceNumber = (text = "") => String(text).replace(/^\s*\d+\s*[.)]\s+/, "");
function displayPrompt(item) {
  if(['conditionals','inversion','participles'].includes(item?.topic)&&['match','sort','hunt','word_order'].includes(item.type))return [item.prompt,...(item.starts||item.sort_items||item.sentences||item.blocks||[])].join(' ');
  const generic = item?.type === "multiple_choice" && item.prompt === "Выберите грамматически корректное предложение.";
  const label = item?.summary || (generic ? item.options?.[item.correct_option_index] || item.answer : null);
  return stripSourceNumber(label || item?.prompt || "").replace(/\{\{(\d+):[^}]*}}/g, "___($1)");
}
function submittedDisplay(item, submitted) {
  if(item?.type==='hunt'&&Array.isArray(submitted))return 'Отмечены предложения: '+(submitted.flatMap((v,n)=>v==='1'?[n+1]:[]).join(', ')||'ни одного');
  if(item?.type==='hunt')return submitted==='1'?'Отмечено как неверное':'Не отмечено';
  if (Array.isArray(submitted)) return submitted.map(value=>submittedDisplay(item,value)).join(" · ");
  return stripSourceNumber(item?.options && Number.isInteger(Number(submitted)) && submitted !== "" && submitted !== null
    ? item.options[Number(submitted)] ?? submitted : submitted ?? "—");
}
let transientHistory = null;
function lightHistoryAttempt(attempt) {
  const pick = (value,keys) => Object.fromEntries(keys.filter(k=>value?.[k]!==undefined).map(k=>[k,value[k]]));
  return {...pick(attempt,['id','date','source','total','index','correct','score','maxScore','pending','levels','types','status']),answers:(attempt.answers||[]).map(answer=>({
    ...pick(answer,['id','correct','submitted']),
    fields:(answer.fields||[]).map(f=>pick(f,['submitted','correct','verified','diagnostic'])),
    item:{...pick(answer.item,['starts','endings','groups','sort_items','word_bank','sentences','fixes','blocks','source_format','id','type','prompt','summary','correct_option_index','options','answer','answer_text','explanation_ru','rule_refs','practice_tenses','tags','level','topic','cell']),
      ...(answer.item?.blanks ? {blanks:answer.item.blanks.map(b=>pick(b,['answer','explanation_ru','rule_refs','tense_or_construction','base_adjective']))} : {})}
  }))};
}
let toastTimer;
function toast(message) {
  let node = document.getElementById("toast");
  if (!node) { node = document.createElement("div"); node.id = "toast"; node.setAttribute("role", "status"); document.body.append(node); }
  node.textContent = String(message); node.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { node.hidden = true; }, 2300);
}
function inlineAnswers(item) {
  if(exerciseSection(item)==='modals'&&item.type==='modal_gap')return true;
  return !item.options && item.blanks?.length && (item.type === "context_cloze" || (item.type === "open_brackets" && (item.blanks.length > 1 || ["passive","reported","conditionals","inversion","participles"].includes(exerciseSection(item)))));
}
// Words the task already prints outside the brackets ("Often, Lucy (to host)") must not be asked for again.
function suppliedWordsFor(item,blank){
  const list=blank.supplied_words||[];
  if(!list.length||String(blank.base_verb||'').includes('/')||item.type!=='open_brackets')return list;
  const outside=new Set((String(item.prompt||'').replace(/\([^)]*\)/g,' ').toLowerCase().match(/[a-z']+/g))||[]);
  const answer=new Set(String(blank.answer||'').toLowerCase().match(/[a-z']+/g)||[]);
  const base=String(blank.base_verb||'').toLowerCase().replace(/^to\s+/,'').trim();
  return list.filter(w=>{const x=String(w).trim().toLowerCase();return !/^[a-z']+$/.test(x)||x===base||answer.has(x)||!outside.has(x);});
}
function blankCue(item, index) {
  const blank = item.blanks[index];
  const marker = item.type === "context_cloze"
    ? [...item.prompt.matchAll(/\{\{(\d+):([^}]+)}}/g)].find(m => Number(m[1]) === index + 1)?.[2]
    : [...item.prompt.matchAll(/\(([^)]+)\)/g)][index]?.[1];
  if(exerciseSection(item)==="speaking"){const choice=(marker||"say / tell / speak / talk").split("/").map(w=>w.trim()).filter(Boolean).join(" / ");return {verb:choice,words:[],display:choice};}
  const parts = (marker || "").split("/");
  const words = suppliedWordsFor(item,blank).length ? suppliedWordsFor(item,blank) : blank.supplied_words?.length ? [] : parts.length > 1 ? parts.slice(0,-1).map(w=>w.trim()).filter(Boolean) : [];
  const rawVerb=blank.base_adjective || blank.base_verb || parts.at(-1) || "Ответ";
  const verb = ["passive","reported"].includes(exerciseSection(item)) ? rawVerb.trim() : rawVerb.replace(/^to\s+/, "").trim();
  // Some banks already store the supplied words inside base_verb ("can / not / to catch"); do not print them twice.
  const segs = verb.split("/").map(w=>w.trim()).filter(Boolean), lowered = segs.map(w=>w.toLowerCase());
  const supplied = words.map(w=>String(w).trim().toLowerCase());
  if (supplied.length && supplied.every(w=>lowered.includes(w))) {
    const rest = segs.filter(w=>!supplied.includes(w.toLowerCase()));
    return { verb: rest.length ? rest.join(" / ") : segs.join(" / "), words, display: segs.join(" / ") };
  }
  return { verb, words, display: [...words, verb].join(" / ") };
}
const ANSWER_PREPOSITIONS=new Set(['in','on','at','by','with','for','of','from','under','into','over','about','against','through','off','up','out','after','away','down','across','around','behind','near','onto','upon']);
function prepositionBlanks(item){
  if(item.type!=='open_brackets')return [];
  const words=text=>String(text||'').toLowerCase().match(/[a-z']+/g)||[];
  return (item.blanks||[]).map((blank,index)=>{
    const cue=new Set(words([blank.base_verb,...(blank.supplied_words||[])].join(' ')));
    return words(blank.answer).some(word=>ANSWER_PREPOSITIONS.has(word)&&!cue.has(word))?index+1:0;
  }).filter(Boolean);
}
function prepositionHintFor(item){
  const need=prepositionBlanks(item);if(!need.length)return '';
  const total=(item.blanks||[]).length;
  if(total<=1||need.length===total)return total>1?' В каждом пропуске, кроме формы слова, в ответ входит предлог — впишите его тоже.':' Кроме формы слова, в ответ входит предлог — впишите его тоже.';
  return ` В ${need.length>1?'пропусках':'пропуске'} ${need.join(', ')} кроме формы слова в ответ входит предлог — впишите его тоже.`;
}
function choiceKind(item,blank){
  const options=String(blank.base_verb||'').split(' / ').map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(options.length<2||!['nouns','speaking'].includes(exerciseSection(item)))return '';
  if(options.includes(String(blank.answer||'').trim().toLowerCase()))return 'pick';
  if(exerciseSection(item)==='speaking'&&options.length===2&&options.every(x=>/^[a-z]+$/.test(x)))return 'verb';
  return '';
}
function choiceHintFor(item){
  if(item.type!=='open_brackets')return '';
  const kinds=(item.blanks||[]).map(b=>choiceKind(item,b)).filter(Boolean);
  if(!kinds.length)return '';
  const many=(item.blanks||[]).length>1;
  if(kinds.includes('verb'))return many?' Где в скобках два слова через «/», выберите один вариант и поставьте его в нужную форму.':' Выберите один из двух глаголов в скобках и поставьте его в нужную форму.';
  return many?' Где в скобках варианты через «/», выберите один и впишите только его.':' Выберите один вариант из скобок и впишите только его.';
}
function suppliedHintFor(item){
  if(item.type!=='open_brackets'||item.instruction_ru&&item.instruction_ru.trim()!=='Раскройте скобки.'||['passive','reported','speaking'].includes(exerciseSection(item)))return '';
  const w=[...new Set((item.blanks||[]).flatMap(b=>choiceKind(item,b)?[]:suppliedWordsFor(item,b)).map(x=>String(x).trim()).filter(Boolean))];
  return w.length?` Слова в скобках (${w.join(', ')}) тоже впишите в ответ, не только глагол.`:'';
}
function blankControl(item, index, inline = false) {
  if(exerciseSection(item)==='modals'&&item.blanks[index]?.modal_options?.length) {
    const options=shuffled(item.blanks[index].modal_options);
    return `<span class="${inline?'inline-blank':'field'}"><label for="blank-${index}" class="${inline?'blank-number':''}">${index+1}</label><select class="modal-answer-select" id="blank-${index}" data-answer-index="${index}" aria-label="Пропуск ${index+1}" lang="en"><option value="">Выберите…</option>${options.map(option=>`<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}</select><small class="field-correction" hidden></small></span>`;
  }
  const cue=blankCue(item,index), passive=['passive','reported','inversion','participles'].includes(exerciseSection(item));
  const hint=(passive||cue.words.length)&&inline?`<small class="passive-cue">(${escapeHtml(cue.display)})</small>`:cue.words.length?`<small class="supplied-note">В скобках: ${escapeHtml(cue.words.join(' / '))}. Используйте по инструкции задания.</small>`:'';
  return `<span class="${inline?'inline-blank':'field'}"><label for="blank-${index}" class="${inline?'blank-number':''}">${index+1}${inline?'':`. ${escapeHtml(cue.display)}`}</label><input class="answer-input" id="blank-${index}" data-answer-index="${index}" placeholder="${escapeHtml(cue.verb)}" aria-label="${index+1}. ${escapeHtml(cue.display)}" size="12" lang="en" autocomplete="off" spellcheck="false">${hint}<small class="field-correction" hidden></small></span>`;
}

function initialiseWordOrder(form,item) {
  if(item.type!=='word_order')return;
  const input=form.querySelector('[data-answer-index="0"]'),chosen=[];
  let remaining=input.value;
  for(let n=0;n<item.blocks.length&&remaining;n++){
    const ix=item.blocks.findIndex((b,i)=>!chosen.includes(i)&&(remaining===b||remaining.startsWith(b+' ')));
    if(ix<0)break;chosen.push(ix);remaining=remaining.slice(item.blocks[ix].length).trimStart();
  }
  const sync=()=>form.querySelectorAll('[data-word-block]').forEach(b=>b.disabled=!!state.session?.checked||chosen.includes(Number(b.dataset.wordBlock)));
  const box=form.querySelector('[data-word-chosen]'),undo=form.querySelector('[data-word-undo]');
  const draw=()=>{const done=!!state.session?.checked;if(box){box.innerHTML=chosen.map((i,pos)=>`<button class="button word-chip" type="button" data-chosen-pos="${pos}" aria-label="Убрать слово ${escapeHtml(item.blocks[i])}" ${done?'disabled':''}>${escapeHtml(item.blocks[i])} ×</button>`).join('');box.querySelectorAll('[data-chosen-pos]').forEach(c=>c.addEventListener('click',()=>{if(state.session?.checked)return;chosen.splice(Number(c.dataset.chosenPos),1);update();}));}if(undo)undo.disabled=done||!chosen.length;};
  const update=()=>{input.value=chosen.map(i=>item.blocks[i]).join(' ');input.dispatchEvent(new Event('input',{bubbles:true}));sync();draw();};
  sync();draw();form.querySelectorAll('[data-word-block]').forEach(b=>b.addEventListener('click',()=>{if(state.session?.checked)return;chosen.push(Number(b.dataset.wordBlock));update();}));
  form.querySelector('[data-word-reset]').addEventListener('click',()=>{if(state.session?.checked)return;chosen.length=0;update();});
  undo?.addEventListener('click',()=>{if(state.session?.checked||!chosen.length)return;chosen.pop();update();});
}

function resizeAnswerInput(input) {
  const size=Math.max(12,Array.from(input.value||'').length+2);
  input.size=size;
  if(!globalThis.CSS?.supports?.('field-sizing','content'))input.style.width=`${size}ch`;
}
function initialiseAnswerSizing(form) {
  form.querySelectorAll('.answer-input').forEach(input=>{
    resizeAnswerInput(input);
    input.addEventListener('input',()=>resizeAnswerInput(input));
  });
}
function renderPrompt(item) {
  if(item.type==='bank'){let n=0;return escapeHtml(item.prompt).replace(/___/g,()=>conditionalsSelect(item,n++,item.word_bank,true));}
  if(exerciseSection(item)==='modals'&&['modal_gap','context_cloze'].includes(item.type)) {
    let index=0;return escapeHtml(item.prompt).replace(/___/g,()=>blankControl(item,index++,true));
  }
  const prompt = stripSourceNumber(item.prompt);
  if (item.type === "context_cloze") {
    return escapeHtml(prompt).replace(/\{\{(\d+):([^}]+)}}/g, (_, number) => blankControl(item,Number(number)-1,true));
  }
  if (item.type === "open_brackets" && item.blanks?.length && !item.options) {
    let index = 0;
    return escapeHtml(prompt).replace(/\(([^)]+)\)/g, () => {
      const n = index++;
      return inlineAnswers(item) ? blankControl(item,n,true) : `<span class="blank-token">[${escapeHtml(blankCue(item,n).display)}]</span>`;
    });
  }
  if(item.error_fragment)return escapeHtml(prompt).replace(escapeHtml(item.error_fragment),'<mark class="exercise-error">'+escapeHtml(item.error_fragment)+'</mark>');
  return escapeHtml(prompt);
}

function enhanceSelect(select){
  if(select.dataset.csDone)return;select.dataset.csDone='1';
  document.querySelectorAll('.cs-list').forEach(l=>{if(l._select&&!l._select.isConnected)l.remove();});
  const wrap=document.createElement('div');wrap.className='cs-wrap';
  const btn=document.createElement('button');btn.type='button';btn.className='cs-btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
  const label=select.id&&document.querySelector(`label[for="${select.id}"]`);if(label&&label.id)btn.setAttribute('aria-labelledby',label.id);else btn.setAttribute('aria-label',select.getAttribute('aria-label')||'Выбор');
  const text=document.createElement('span');text.className='cs-text';btn.append(text);
  const list=document.createElement('ul');list.className='cs-list';list.setAttribute('role','listbox');list.hidden=true;
  select.classList.add('cs-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  select.after(wrap);wrap.append(btn);document.body.appendChild(list);
  let active=-1;
  const opts=()=>[...select.options];
  const sync=()=>{const o=select.selectedOptions[0];const empty=!select.value;text.textContent=o?o.textContent:'';btn.classList.toggle('is-empty',empty);btn.disabled=select.disabled;};
  const build=()=>{list.innerHTML='';opts().forEach((o,i)=>{const li=document.createElement('li');li.setAttribute('role','option');li.className='cs-opt'+(o.value?'':' is-placeholder');li.dataset.i=i;li.textContent=o.textContent;li.setAttribute('aria-selected',String(o.selected));li.addEventListener('mousedown',e=>e.preventDefault());li.addEventListener('click',()=>choose(i));list.append(li);});};
  const place=()=>{const r=btn.getBoundingClientRect();const room=window.innerHeight-r.bottom,above=r.top;const h=Math.min(list.scrollHeight,300);const up=room<h+16&&above>room;list.style.left=r.left+'px';list.style.width=r.width+'px';list.style.maxHeight=Math.max(120,Math.min(300,(up?above:room)-16))+'px';if(up){list.style.top='auto';list.style.bottom=(window.innerHeight-r.top+6)+'px';}else{list.style.bottom='auto';list.style.top=(r.bottom+6)+'px';}};
  const setActive=i=>{active=i;[...list.children].forEach((li,k)=>li.classList.toggle('is-active',k===i));list.children[i]?.scrollIntoView({block:'nearest'});};
  const close=(focus)=>{if(list.hidden)return;list.hidden=true;btn.setAttribute('aria-expanded','false');window.removeEventListener('scroll',place,true);window.removeEventListener('resize',place);document.removeEventListener('mousedown',outside,true);if(focus)btn.focus();};
  const outside=e=>{if(!list.contains(e.target)&&!btn.contains(e.target))close();};
  const open=()=>{if(btn.disabled)return;document.querySelectorAll('.cs-list:not([hidden])').forEach(l=>{if(l!==list)l.dispatchEvent(new Event('cs-close'));});build();list.hidden=false;btn.setAttribute('aria-expanded','true');place();setActive(Math.max(0,select.selectedIndex));window.addEventListener('scroll',place,true);window.addEventListener('resize',place);document.addEventListener('mousedown',outside,true);};
  const choose=i=>{const o=opts()[i];if(!o)return;select.value=o.value;sync();select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));close(true);};
  list.addEventListener('cs-close',()=>close());
  btn.addEventListener('click',()=>list.hidden?open():close());
  btn.addEventListener('keydown',e=>{
    if(['ArrowDown','ArrowUp','Enter',' '].includes(e.key)){e.preventDefault();if(list.hidden){open();return;}if(e.key==='ArrowDown')setActive(Math.min(list.children.length-1,active+1));else if(e.key==='ArrowUp')setActive(Math.max(0,active-1));else choose(active);}
    else if(e.key==='Escape'&&!list.hidden){e.preventDefault();close(true);}
    else if(e.key==='Tab')close();
  });
  new MutationObserver(()=>{sync();if(select.disabled)close();}).observe(select,{attributes:true,attributeFilter:['disabled']});
  list._select=select;if(label)label.addEventListener('click',()=>btn.click());
  select.addEventListener('input',sync);select.addEventListener('change',sync);
  sync();
}
function conditionalsSelect(item,n,values,inline=false){
  return `<span class="${inline?'inline-blank':'conditionals-select'}">${inline?`<label for="blank-${n}" class="blank-number">${n+1}</label>`:''}<select id="blank-${n}" data-answer-index="${n}" aria-label="${item.type==='match'?'Окончание':item.type==='sort'?'Группа':'Пропуск'} ${n+1}" lang="en"><option value="">Выберите…</option>${(item.type==='sort'?values:shuffled(values)).map(v=>`<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('')}</select>${item.type==='match'?'<span class="conditionals-selected" aria-live="polite"></span>':''}<small class="field-correction" hidden></small></span>`;
}

function acceptedFor(item, blankIndex = null) {
  const source = blankIndex === null ? item : item.blanks[blankIndex];
  const answer = Array.isArray(source.answer) ? source.answer[blankIndex] : source.answer;
  return [...new Set([answer, ...(source.accepted_answers || [])].filter(Boolean))];
}

function answerControls(item) {
  if(item.type==='match')return `<div class="conditionals-rows">${item.starts.map((start,n)=>`<div class="field"><label for="blank-${n}" lang="en">${escapeHtml(start)}</label>${conditionalsSelect(item,n,item.endings)}</div>`).join('')}</div>`;
  if(item.type==='sort')return `<div class="conditionals-rows">${item.sort_items.map((text,n)=>`<div class="field"><label for="blank-${n}" lang="en">${n+1}. ${escapeHtml(text)}</label>${conditionalsSelect(item,n,item.groups)}</div>`).join('')}</div>`;
  if(item.type==='hunt')return `<div class="conditionals-hunt" role="group" aria-label="Нажмите неверные предложения">${item.sentences.map((text,n)=>`<div class="field"><button class="button" type="button" data-hunt="${n}" aria-pressed="false" lang="en">${n+1}. ${escapeHtml(text)}</button><input type="hidden" data-answer-index="${n}" value="0"><small class="field-correction" hidden></small></div>`).join('')}</div>`;
  if(item.type==='bank')return '';
  if(item.type==='error_fix')return '<div class="field"><label for="answer">Ваше предложение</label><textarea class="answer-area" id="answer" rows="3" lang="en" autocomplete="off" spellcheck="false"></textarea><small class="field-correction" hidden></small></div>';
  if(item.type==='modal_fix')return '<div class="field"><label for="blank-0">Исправленное предложение</label><textarea class="answer-area" id="blank-0" data-answer-index="0" rows="3" lang="en" autocomplete="off" spellcheck="false"></textarea><small class="field-correction" hidden></small></div>';
  if((item.type==='active_to_passive'||item.type==='direct_to_reported'||item.type==='transformation')&&!item.prefix)return '<div class="field"><label for="blank-0">Ваше предложение</label><textarea class="answer-area" id="blank-0" data-answer-index="0" rows="3" lang="en" autocomplete="off" spellcheck="false"></textarea><small class="field-correction" hidden></small></div>';
  if(item.type==='word_order')return `<div class="field"><div class="word-blocks" role="group" aria-label="Слова для сборки">${item.blocks.map((b,n)=>`<button class="button" type="button" data-word-block="${n}">${escapeHtml(b)}</button>`).join('')}</div><label for="blank-0">Ваш порядок</label><input class="answer-input" id="blank-0" data-answer-index="0" readonly placeholder="Нажимайте слова по порядку" lang="en"><div class="word-chosen" data-word-chosen aria-live="polite"></div><small class="field-correction" hidden></small><button class="button" type="button" data-word-undo>Убрать последнее</button> <button class="button" type="button" data-word-reset>Сбросить</button></div>`;
  if(item.type==='translation_ru_en'&&item.blanks?.length)return '<div class="field"><label for="blank-0">Ваш перевод</label><textarea class="answer-area" id="blank-0" data-answer-index="0" rows="3" lang="en" autocomplete="off" spellcheck="false"></textarea><small class="field-correction" hidden></small></div>';

  if (item.options) {
    return `<fieldset class="choice-list"><legend>Выберите ответ</legend>${(exerciseSection(item)==='modals'?shuffled(item.options.map((option,index)=>({option,index}))):item.options.map((option,index)=>({option,index}))).map(({option,index}) => `<label><input type="radio" name="choice" value="${index}"> <span>${escapeHtml(stripSourceNumber(option))}</span></label>`).join("")}</fieldset>`;
  }
  if (inlineAnswers(item)) return "";
  if (item.blanks?.length) return `<div class="blank-list">${item.blanks.map((_,index)=>blankControl(item,index)).join("")}</div>`;
  return `<div class="field"><label for="answer">Ваш ответ</label><p class="subtle">Можно использовать полные и сокращённые формы. Сохраняйте смысл и ограничения задания. Вариант, который проверка не распознает, будет сохранён без автоматической оценки.</p><textarea class="answer-area" id="answer" rows="3" lang="en" autocomplete="off" spellcheck="false"></textarea></div>`;
}

function refsFor(item) {
  const refs = [...(item.rule_refs || []), ...(item.blanks || []).flatMap((blank) => blank.rule_refs || [])];
  return [...new Set(refs)];
}

function ruleLink(ref) {
  const aliases = { "future-simple-will--v1":"future-simple-will-v1", "future-continuous-will-be--v-ing":"future-continuous-will-be-v-ing", "future-perfect-simple-will-have--v3":"future-perfect-simple-will-have-v3", "future-perfect-continuous-will-have-been--v-ing":"future-perfect-continuous-will-have-been-v-ing", "инверсия-после-ограничительных-и-отрицательных-выражений":"18-маркированные-и-продвинутые-употребления", "7-by-и-untiltill":"7-by-и-until-till" };
  const [file, anchor] = ref.split("#");
  if (anchor && aliases[anchor]) ref = `${file}#${aliases[anchor]}`;
  const match = ref.match(/content\/(?:theory|tenses|comparison|passive|modals|reported-speech|nouns|speaking|infinitive|conditionals|inversion|participles)\/([^#]+?)(?:#(.+))?$/);
  if (!match) return "#theory/foundations";
  const route = THEORY_ROUTE_BY_FILE[match[1]] || "foundations";
  return `#theory/${route}${match[2] ? `/${match[2]}` : ""}`;
}

function restoreSession() {
  try { const s = JSON.parse(localStorage.getItem(storageKey("session"))); return s?.items?.length && s.index < s.items.length ? s : null; } catch { return null; }
}
function saveSession() {
  try { localStorage.setItem(storageKey("session"), JSON.stringify(state.session)); }
  catch { toast("Не удалось сохранить практику в браузере. Не закрывайте страницу."); }
}
// Expand contractions into complete grammatical forms; keep negation intact.
// Ambiguous 's / 'd are resolved only by matching an explicitly accepted answer.
function answerForms(value, ignoreCommas = false) {
  let text = normalise(value).replace(/\bcan not\b/g, "cannot");
  text = text.replace(/[‐‑]/g, "-").replace(/[\s.!?;]+$/g, "").trim();
  if (ignoreCommas && ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))))
    text = normalise(text.slice(1, -1)).replace(/[\s.!?;]+$/g, "").trim();
  if (ignoreCommas) text = text.replace(/,(?!\d)/g, " ").replace(/\s+/g, " ").trim();
  // Only reviewed spelling equivalents, never arbitrary word deletion or fuzzy similarity.
  const spellings = { cozy:"cosy", cozier:"cosier", coziest:"cosiest", color:"colour", colors:"colours", colored:"coloured", colorful:"colourful", neighborhood:"neighbourhood", neighborhoods:"neighbourhoods" };
  text = text.replace(/\b(?:cozy|cozier|coziest|color|colors|colored|colorful|neighborhood|neighborhoods)\b/g, word => spellings[word]);
  text = text.replace(/\b(well|better|best|good)-(informed|educated|designed|read|looking|off|known|lit)\b/g, "$1 $2")
    .replace(/\btime-consuming\b/g, "time consuming").replace(/\bcost-effective\b/g, "cost effective")
    .replace(/\bsecond-largest\b/g, "second largest");
  const negatives = { "won't": "will not", "can't": "cannot", "shan't": "shall not", "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "don't": "do not", "doesn't": "does not", "didn't": "did not", "wouldn't": "would not", "couldn't": "could not", "shouldn't": "should not", "mustn't": "must not", "needn't": "need not" };
  text = text.replace(/\b[a-z]+n't\b/g, word => negatives[word] || word);
  let forms = [text];
  const pattern = /\b(i|you|he|she|it|we|they|that|there|what|who|here)'(m|re|ve|ll|s|d)\b/;
  for (let pass = 0; pass < 16; pass++) {
    if (!forms.some(form => pattern.test(form))) break;
    forms = forms.flatMap(form => {
      const match = form.match(pattern);
      if (!match) return [form];
      const expansions = { m: ["am"], re: ["are"], ve: ["have"], ll: ["will"], s: ["is", "has"], d: ["had", "would"] }[match[2]];
      return expansions.map(aux => form.replace(pattern, `${match[1]} ${aux}`));
    });
    if (forms.length > 256) return []; // Bounded work on malformed/hostile input.
  }
  return [...new Set(forms.map(form => form.replace(/\b(would|could|should|must|might|may|will)'ve\b/g, "$1 have")))];
}
function standardAnswerNormal(s){const negatives={"isn't":"is not","aren't":"are not","wasn't":"was not","weren't":"were not","hasn't":"has not","haven't":"have not","hadn't":"had not","won't":"will not","can't":"cannot","couldn't":"could not","mustn't":"must not","shouldn't":"should not","wouldn't":"would not","mightn't":"might not","needn't":"need not","don't":"do not","doesn't":"does not","didn't":"did not","shan't":"shall not"};const spelling={"organizer":"organiser","organizers":"organisers","organized":"organised","organizing":"organising","labeler":"labeller","labelers":"labellers","labeled":"labelled","labeling":"labelling","cataloged":"catalogued","cataloging":"cataloguing","cataloger":"cataloguer","recognized":"recognised","digitized":"digitised","color":"colour","colored":"coloured","colors":"colours","center":"centre","centerpiece":"centrepiece","theater":"theatre","neighbor":"neighbour","neighbors":"neighbours","neighborhood":"neighbourhood","fiber":"fibre","fibers":"fibres","tire":"tyre","tires":"tyres","woolen":"woollen","molded":"moulded","artifact":"artefact","artifacts":"artefacts"};return s.normalize('NFKC').replace(/[’‘ʼ]/g,"'").replace(/[“”]/g,'"').toLowerCase().trim().replace(/\b(could|should|would|might|must|may)'ve\b/g,'$1 have').replace(/\b[a-z]+n't\b/g,x=>negatives[x]||x).replace(/\bcan not\b/g,'cannot').replace(/\b(dr|mr|mrs|ms|prof)\.(?=\s)/g,'$1').replace(/\b[a-z]+\b/g,x=>spelling[x]||x).replace(/[.!?\s]+$/,'').replace(/\s+/g,' ').trim()}
// «already» не влияет на проверку: ответ с ним и без него одинаково верен. Если «already» — единственное слово
// (задание «already или yet»), оно остаётся ответом и не стирается.
function alreadyLess(text) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const at = words.findIndex(word => word.replace(/[^a-z]/gi, '').toLowerCase() === 'already');
  // Убираем только одно «already»: «already already» — это уже лишнее слово, а не вариант записи.
  return at >= 0 && words.length > 1 ? [...words.slice(0, at), ...words.slice(at + 1)].join(' ') : String(text);
}
function conditionalsAnswerNormal(value){return String(value).normalize('NFKC').replace(/[’‘ʼ]/g,"'").toLowerCase().trim().replace(/[.!?;]+$/,'').replace(/\s+/g,' ').trim();}
function matchesField(item, submitted, index = null) {
  if(item.answer_profile==='conditionals-exact-v1')return acceptedFor(item,index).some(a=>conditionalsAnswerNormal(a)===conditionalsAnswerNormal(submitted));
  if(item.answer_profile==='modal-exact-v1')return acceptedFor(item,index).some(a=>{const x=modalAnswerNormal(a),y=modalAnswerNormal(submitted);return x===y||alreadyLess(x)===alreadyLess(y);});
  if(item.answer_profile==='english-standard-v2')return acceptedFor(item,index).some(a=>{const x=standardAnswerNormal(a),y=standardAnswerNormal(submitted);return x===y||alreadyLess(x)===alreadyLess(y);});

  const ignoreCommas = ["translation_ru_en", "transformation", "error_correction", "error_fix", "modal_fix"].includes(item.type);
  const forms = new Set(answerForms(submitted, ignoreCommas));
  const bare = new Set([...forms].map(alreadyLess));
  return acceptedFor(item, index).some(answer => answerForms(answer, ignoreCommas).some(form => forms.has(form) || bare.has(alreadyLess(form))));
}
function optionIsCorrect(item, submitted) {
  return (item.accepted_option_indices || [item.correct_option_index]).includes(submitted);
}
function needsReview(item) {
  if(item.answer_profile==='conditionals-exact-v1')return false;
  return item.type === "translation_ru_en" || (!item.blanks?.length && !item.options && ["transformation", "error_correction"].includes(item.type));
}

// Feedback is separate from grading. Only a single, unambiguous local change
// against the snapshot's accepted answers receives a specific explanation.
function diagnosticForms(item, value) {
  const forms = item.answer_profile === 'conditionals-exact-v1' ? [conditionalsAnswerNormal(value)] : item.answer_profile === 'modal-exact-v1' ? [modalAnswerNormal(value)] : item.answer_profile === 'english-standard-v2'
    ? [standardAnswerNormal(String(value))]
    : answerForms(value, ['translation_ru_en', 'transformation', 'error_correction', 'error_fix', 'modal_fix'].includes(item.type));
  if (forms.length > 16) return [];
  return forms.map(form => form.match(/[a-z]+(?:'[a-z]+)?|[^a-z\s]+/g) || []);
}
function diagnosticContext(item, index) {
  if (index === null) return '';
  const markers = [...String(item.prompt || '').matchAll(/\{\{(\d+):[^}]+}}|\([^()]*\)/g)];
  const marker = item.type === 'context_cloze' ? markers.find(m => Number(m[1]) === index + 1) : markers[index];
  return marker ? item.prompt.slice(0, marker.index) : '';
}
function diagnosticSubject(prefix) {
  // Simple clauses only. Never infer the subject from the last noun in a
  // complex phrase ("the box of books", relative clauses, collectives, etc.).
  const clause = prefix.replace(/^\s*\d+[.)]\s*/, '').split(/[.!?;]/).at(-1).trim();
  const match = clause.match(/^(I|[Yy]ou|[Hh]e|[Ss]he|[Ii]t|[Ww]e|[Tt]hey|(?:[Tt]he|[Mm]y|[Yy]our|[Hh]is|[Hh]er|[Oo]ur|[Tt]heir|[Tt]hese|[Tt]hose) [a-z]+|[A-Z][a-z]+)(?:\s+(?:always|usually|often|sometimes|never|already|just|still|currently|now))*$/);
  if (!match) return '';
  const subject = match[1], word = subject.toLowerCase().split(' ').at(-1);
  if (/^(?:team|family|staff|government|company|class|committee|council|audience|crew|jury|group|board|news|series|species|means|physics|mathematics|james|charles|chris|thomas|lucas|lewis|frances)$/.test(word)) return '';
  return subject;
}
function diagnosticThirdPerson(base) {
  if (base === 'have') return 'has';
  if (/[^aeiou]y$/.test(base)) return base.slice(0, -1) + 'ies';
  return base + (/(?:s|sh|ch|x|z|o)$/.test(base) ? 'es' : 's');
}
function diagnosticPastForms(base) {
  const irregular = {be:['was','were','been'],go:['went','gone'],do:['did','done'],have:['had'],see:['saw','seen'],come:['came'],get:['got','gotten'],make:['made'],take:['took','taken'],give:['gave','given'],write:['wrote','written'],read:['read'],say:['said'],tell:['told'],think:['thought'],know:['knew','known'],find:['found'],buy:['bought'],bring:['brought'],teach:['taught'],catch:['caught'],eat:['ate','eaten'],drink:['drank','drunk'],run:['ran'],begin:['began','begun'],speak:['spoke','spoken'],break:['broke','broken'],choose:['chose','chosen'],leave:['left'],feel:['felt'],keep:['kept'],meet:['met'],send:['sent'],build:['built'],lose:['lost'],pay:['paid'],put:['put'],cut:['cut'],let:['let'],set:['set'],sit:['sat'],stand:['stood'],sleep:['slept'],swim:['swam','swum'],wear:['wore','worn'],win:['won'],understand:['understood'],hear:['heard'],hold:['held'],lead:['led'],fall:['fell','fallen'],fly:['flew','flown'],grow:['grew','grown'],show:['showed','shown'],bear:['bore','born','borne']};
  if (irregular[base]) return irregular[base];
  if (/e$/.test(base)) return [base + 'd'];
  if (/[^aeiou]y$/.test(base)) return [base.slice(0, -1) + 'ied'];
  return [base + 'ed', ...(/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(base) ? [base + base.at(-1) + 'ed'] : [])];
}
function diagnosticChange(item, index, actual, expected, at, missing, correction) {
  const blank = index === null ? item : item.blanks[index];
  const prefix = diagnosticContext(item, index);
  const context = diagnosticForms(item, prefix).at(0) || [];
  const before = [...context, ...expected.slice(0, at)];
  const next = expected[at + 1];
  const wanted = expected[at], got = actual[at];
  const base = normalise(blank.base_verb || '').replace(/^(?:not\s+)?(?:to\s+)?/, '').split(' ')[0];
  const tense = blank.tense_or_construction || (item.practice_tenses || item.tags || []).join(' ');
  const subject = diagnosticSubject(prefix || expected.slice(0, at).join(' '));
  const result = (code, message) => ({version:1, code, message, correction});
  const stop = /[.!?…][”"’']?$/.test(correction) ? '' : '.'; // целое предложение уже со своим знаком
  const example = `Правильно: ${correction}${stop}`;
  if (!missing) {
    if ((wanted === 'been' && got === 'being') || (wanted === 'being' && got === 'been')) {
      const aux = before.filter(w => !/^(?:not|already|just|never|still|always|often)$/.test(w)).at(-1);
      if (wanted === 'been' && /^(?:have|has|had)$/.test(aux))
        return result('been-being', `После ${aux} в этой конструкции нужна третья форма be — been, а не being. ${example}`);
      if (wanted === 'being' && /^(?:am|is|are|was|were|be|been)$/.test(aux))
        return result('been-being', `В этой длительной конструкции после ${aux} нужна форма being, а не been. ${example}`);
    }
    const bridge = before.slice(before.lastIndexOf('did') + 1).filter(w => !/^(?:not|already|just|ever|never|really|usually|often)$/.test(w));
    const afterDid = before.slice(-6).includes('did') && (bridge.length === 0 ||
      bridge.length === 1 && /^(?:i|you|he|she|it|we|they)$/.test(bridge[0]) ||
      bridge.length === 2 && /^(?:the|a|an|my|your|his|her|our|their)$/.test(bridge[0]) && /^[a-z]+$/.test(bridge[1]));
    if (afterDid && (!base || wanted === base) && (diagnosticPastForms(wanted).includes(got) || diagnosticThirdPerson(wanted) === got))
      return result('after-did', `После did или did not используется начальная форма глагола: ${wanted}, а не ${got}. Прошедшее время уже выражено словом did. ${example}`);
    const agreementGroup = ['am is are', 'was were', 'has have', 'do does'].find(group => group.split(' ').includes(wanted) && group.split(' ').includes(got));
    if (agreementGroup) {
      if (agreementGroup === 'was were' && /\b(?:if|wish|as though)\b/.test(before.join(' '))) return null;
      const rule = {'am is are':'Am используется с I, is — с he/she/it, are — с you/we/they и подлежащим во множественном числе.',
        'was were':'Was используется с I/he/she/it, were — с you/we/they и подлежащим во множественном числе.',
        'has have':'Has используется с he/she/it, have — с I/you/we/they и подлежащим во множественном числе.',
        'do does':'Does используется с he/she/it, do — с I/you/we/they и подлежащим во множественном числе.'}[agreementGroup];
      return result('agreement', `Форма ${got} не согласуется с подлежащим${subject ? ` «${subject}»` : ''}. ${rule} Здесь нужна форма ${wanted}. ${example}`);
    }
    if (/(?:^|\s)present_simple(?:\s|$)/.test(tense) && base && base !== 'be' &&
        ((wanted === base && got === diagnosticThirdPerson(base)) || (wanted === diagnosticThirdPerson(base) && got === base))) {
      const plural = subject && (/^(?:we|they)$/i.test(subject) || /(?:s|children|people|men|women)$/i.test(subject));
      const reason = wanted === base
        ? `${plural ? `«${subject}» — множественное число. ` : ''}Окончание -s в Present Simple добавляется с he/she/it и подлежащим в третьем лице единственного числа; здесь оно не нужно.`
        : `В Present Simple с he/she/it и подлежащим в третьем лице единственного числа к глаголу добавляется -s или -es.`;
      return result('agreement', `${reason} Правильно: ${subject && expected.length === 1 ? subject + ' ' : ''}${correction}${stop}`);
    }
    return null;
  }
  // A missing copula ("She happy") is not labelled a missing auxiliary.
  const participle = next && (next === 'been' || next === 'being' ||
    (base && (diagnosticPastForms(base).includes(next) || /ing$/.test(next))));
  const isAuxiliary = /^(?:am|is|are|was|were|be|been)$/.test(wanted) && participle ||
    /^(?:has|have|had)$/.test(wanted) && /perfect/.test(tense) && participle ||
    /^(?:do|does|did)$/.test(wanted) && (next === 'not' || base && expected.slice(at + 1).includes(base)) ||
    /^(?:will|would)$/.test(wanted) && /future/.test(tense) && (next === base || /^(?:be|have)$/.test(next));
  if (isAuxiliary)
    return result('missing-auxiliary', `Пропущен вспомогательный глагол ${wanted}. В этом предложении нужна полная глагольная форма. ${example}`);
  return null;
}
function diagnoseField(item, submitted, index = null) {
  if (item.grading_mode === 'teacher' || needsReview(item)) return null;
  const answers = item.options
    ? (item.accepted_option_indices || [item.correct_option_index]).map(n => item.options[n])
    : acceptedFor(item, index);
  const value = item.options ? item.options[submitted] : submitted;
  if (typeof value !== 'string' || value.length > 2000 || answers.length > 32) return null;
  const actualForms = diagnosticForms(item, value);
  const candidates = [];
  for (const correction of answers) for (const expected of diagnosticForms(item, correction)) for (const actual of actualForms) {
    if (Math.abs(expected.length - actual.length) > 1) continue;
    let at = 0;
    while (at < expected.length && expected[at] === actual[at]) at++;
    if (at === expected.length && at === actual.length) return null;
    const missing = expected.length === actual.length + 1;
    if (!missing && expected.length !== actual.length) continue;
    const remainder = actual.slice(at + (missing ? 0 : 1));
    if (expected.slice(at + 1).join(' ') !== remainder.join(' ')) continue;
    const diagnostic = diagnosticChange(item, index, actual, expected, at, missing, correction);
    const auxiliary = /^(?:am|is|are|was|were|be|been|being|has|have|had|do|does|did|will|would|can|could|shall|should|may|might|must)$/;
    // An unrelated alternative (e.g. "getting washed" beside "being washed")
    // does not contradict a precise morphology diagnosis. Competing auxiliary
    // changes or insertions do: "has" -> accepted "have" OR "had" is ambiguous.
    if (diagnostic || missing || auxiliary.test(expected[at]) && auxiliary.test(actual[at]))
      candidates.push({diagnostic, change:[missing, expected[at], missing ? '' : actual[at]].join('|')});
  }
  const first = candidates[0];
  return first?.diagnostic && candidates.every(d => d.diagnostic && d.change === first.change && d.diagnostic.code === first.diagnostic.code) ? first.diagnostic : null;
}
function fieldResults(item, submitted) {
  const values = Array.isArray(submitted) ? submitted : [submitted];
  if(item.grading_mode==='teacher')return values.map(value=>({submitted:value,correct:false,verified:false}));
  return values.map((value, i) => {
    const correct = item.options ? optionIsCorrect(item, value) : matchesField(item, value, item.blanks?.length ? i : null);
    const verified = correct || !needsReview(item);
    const diagnostic = !correct && verified ? diagnoseField(item, value, item.blanks?.length ? i : null) : null;
    return { submitted: value, correct, verified, ...(diagnostic ? {diagnostic} : {}) };
  });
}

function exerciseInstructionMarkup(item) {
  if(item.type==='error_fix')return '<p class="exercise-instruction">'+escapeHtml(item.instruction_ru||'Если есть ошибка, исправьте её. Если ошибки нет, перепишите предложение без изменений.')+'</p>';
  if(exerciseSection(item)==='reported')return '<p class="exercise-instruction">'+escapeHtml(item.instruction_ru||'Выполните задание.')+'</p>'+(item.context_ru?'<p class="reported-context" lang="ru">'+escapeHtml(item.context_ru)+'</p>':'');
  const instruction=(item.instruction_ru||({open_brackets:'Раскройте скобки.',translation_ru_en:'Переведите предложение на английский.',active_to_passive:'Преобразуйте предложение в пассив.'}[item.type])||'Впишите ответ или выберите вариант.').trim()+suppliedHintFor(item)+choiceHintFor(item)+prepositionHintFor(item);
  const sentences=instruction.split(/(?<=[.!?])\s+/),main=sentences.shift();
  const extra=sentences.join(' ');
  const guidance=item.type==='open_brackets'&&exerciseSection(item)==='tenses'?'Если подлежащее дано внутри скобок, включите его в ответ. Не повторяйте подлежащее, уже напечатанное вне скобок. Отрицание сохраняйте; наречия используйте по инструкции задания.':'';
  return `<p class="exercise-instruction">${escapeHtml(main)}</p>${extra||guidance?`<details class="exercise-instruction-details"><summary>Подробности выполнения</summary>${extra?`<p>${escapeHtml(extra)}</p>`:''}${guidance?`<p>${escapeHtml(guidance)}</p>`:''}</details>`:''}`;
}
// Mark one unambiguous textual change from the server's concrete diagnosis.
function fieldErrorFragmentMarkup(field) {
  if(field.correct||field.verified===false||!field.diagnostic?.correction||typeof field.submitted!=='string')return '';
  const actual=field.submitted.trim().split(/\s+/).filter(Boolean),expected=field.diagnostic.correction.trim().split(/\s+/).filter(Boolean);
  let first=0,last=0;
  while(first<actual.length&&first<expected.length&&normalise(actual[first])===normalise(expected[first]))first++;
  while(last<actual.length-first&&last<expected.length-first&&normalise(actual.at(-1-last))===normalise(expected.at(-1-last)))last++;
  const different=actual.length-first-last,wanted=expected.length-first-last;
  if(!((different===1&&wanted===1)||(different===0&&wanted===1)))return '';
  const before=actual.slice(0,first).map(escapeHtml).join(' '),after=last?actual.slice(-last).map(escapeHtml).join(' '):'';
  return `<span class="field-error-fragment">Ваш ответ: <span lang="en">${before}${before?' ':''}<mark>${different?escapeHtml(actual[first]):'<span lang="ru">[пропуск]</span>'}</mark>${after?' ':''}${after}</span></span>`;
}

function renderSession() {
  if (!account.user || (account.user.role === "student" && !state.session?.remote)) { location.hash="practice"; return; }
  syncRouteNav();
  const session = state.session;
  if (!session?.items.length) { location.hash = "practice"; return; }
  if(!session.checked && session.remote && session.items.slice(session.index).some(item=>!item.options&&!item.blanks?.length&&item.type!=='error_fix')){renderAutomaticUpgrade(session);return;}
  const item = session.items[session.index];
  document.title = `Задание ${session.index + 1} из ${session.items.length} — Grammar NOEON`;
  app.innerHTML = `<section class="session">
    ${sessionContentOutdated(session, item) ? '<p class="verb-only-note">Эта тренировка сохранена до редакторских исправлений. <a href="#practice">Начните новую тренировку</a>, чтобы получить обновлённые задания. Старый результат сохранён.</p>' : ""}
    <div class="practice-rule-bar"><button class="button" type="button" id="practice-rule" aria-controls="practice-reference" aria-expanded="false">Правило</button></div>
    <div class="session-top"><h1 class="session-title">Задание ${session.index + 1} из ${session.items.length}</h1><span>Верно: ${session.correct}</span></div>
    <div class="progress" style="--n:${session.items.length}" data-seg="${session.items.length<=12?1:0}" role="progressbar" aria-label="Прогресс тренировки" aria-valuemin="0" aria-valuemax="${session.items.length}" aria-valuenow="${session.index + (session.checked ? 1 : 0)}"><span style="width:${((session.index + (session.checked ? 1 : 0)) / session.items.length) * 100}%"></span></div>
    <article class="exercise-card">
      <div class="exercise-meta"><span class="pill" data-level="${escapeHtml(item.level||"")}">${escapeHtml(levelLabel(item.level))}</span><span class="pill">${escapeHtml(TYPE_LABELS[item.type] || item.type)}</span></div>
      ${item.title ? `<h2>${escapeHtml(item.title)}</h2>` : ""}
      ${session.draftConflict?.index===session.index?`<section class="draft-conflict" role="status"><p>Ответ в аккаунте изменился в другой вкладке или на другом устройстве. Ваш несохранённый ввод: <strong>${escapeHtml(submittedDisplay(item,session.draftConflict.submitted))}</strong></p><button class="button" type="button" id="restore-local-draft">Восстановить мой ввод</button> <button class="button" type="button" id="keep-server-draft">Оставить ответ из аккаунта</button></section>`:""}
      ${exerciseInstructionMarkup(item)}
      <form id="answer-form"><div class="prompt" lang="${item.type === "translation_ru_en" ? "ru" : "en"}">${renderPrompt(item)}</div>
      ${item.prefix&&item.type!=='word_order'?`<p class="rewrite-prefix" lang="en">${escapeHtml(item.prefix)} …</p>`:''}
      ${answerControls(item)}<div class="actions"><button class="button primary" type="submit">${item.grading_mode==='teacher'?'Отправить перевод':'Проверить ответ'}</button><button class="button" type="button" id="pause-session">Завершить</button></div></form>
      ${session.remote ? '<p id="save-status" class="subtle" role="status">Тренировка в вашем аккаунте</p>' : ""}<div id="feedback" aria-live="polite"></div>
    </article>
  </section>`;
  mountPracticeReference(session);
  if(typeof mountTaskIssueButton==='function')mountTaskIssueButton(document.querySelector('.exercise-card'),{practiceId:session.remote?.id,index:session.index},'head');
  document.querySelector("#answer-form").addEventListener("submit", checkAnswer);
  const form = document.querySelector("#answer-form");
  const value = session.checked ? session.answers[session.index]?.submitted : session.draft;
  if (value !== undefined && value !== null) {
    if (item.options) { const c = form.querySelector(`input[value="${Number(value)}"]`); if(c) c.checked = true; }
    else if(item.blanks?.length) form.querySelectorAll("[data-answer-index]").forEach((c,i) => c.value = value[i] || "");
    else form.querySelector("#answer").value = value;
  }
  initialiseAnswerSizing(form);
  initialiseWordOrder(form,item);
  form.querySelectorAll('.conditionals-select select').forEach(enhanceSelect);
  form.querySelectorAll('.conditionals-select select').forEach(select=>{const show=()=>{const node=select.parentElement.querySelector('.conditionals-selected');if(node)node.textContent=select.value;};show();select.addEventListener('input',show);});
  form.querySelectorAll('[data-hunt]').forEach(button=>{
    const input=form.querySelector(`[data-answer-index="${button.dataset.hunt}"]`);button.setAttribute('aria-pressed',String(input.value==='1'));
    button.addEventListener('click',()=>{if(session.checked)return;input.value=input.value==='1'?'0':'1';button.setAttribute('aria-pressed',String(input.value==='1'));input.dispatchEvent(new Event('input',{bubbles:true}));});
  });
  form.addEventListener("input", () => { session.draft = getSubmitted(item, form); if(session.remote) scheduleAccountDraft(session, item, form); else saveSession(); });
  document.getElementById('restore-local-draft')?.addEventListener('click',()=>{
    session.draft=session.draftConflict.submitted;delete session.draftConflict;saveSession();renderSession();
    scheduleAccountDraft(session,item,document.querySelector('#answer-form'));
  });
  document.getElementById('keep-server-draft')?.addEventListener('click',()=>{delete session.draftConflict;saveSession();renderSession();});
  if(session.checked) showFeedback(item, session.answers[session.index].correct);
  document.querySelector("#pause-session").addEventListener("click", pauseSession);
  form.addEventListener("keydown", event => {
    if (session.checked || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (item.options && /^[1-4]$/.test(event.key)) {
      const radio = form.querySelector(`input[name="choice"][value="${Number(event.key)-1}"]`);
      if (radio) { event.preventDefault(); radio.checked = true; radio.dispatchEvent(new Event("input", {bubbles:true})); }
    }
    if (event.key === "Enter" && event.target.matches("input, textarea")) {
      event.preventDefault();
      const inputs = [...form.querySelectorAll("[data-answer-index], #answer")];
      const next = inputs[inputs.indexOf(event.target)+1];
      if (next) next.focus({preventScroll:true}); else form.requestSubmit();
    }
  });
  requestAnimationFrame(() => {
    if (state.session !== session || !form.isConnected) return;
    if (session.checked) { revealAnswerFeedback(session); return; }
    window.scrollTo({top:0,behavior:"instant"});
    if (!session.checked) form.querySelector("input, textarea, select")?.focus({preventScroll:true});
  });
}

function sessionContentOutdated(session, item) {
  if (typeof session.contentOutdated === "boolean") return session.contentOutdated;
  const current = state.exercises?.find(candidate => candidate.id === item.id);
  if (current) return current.content_version !== item.content_version;
  // Old cached sessions predate the level field. Fresh snapshots retain their
  // own version even when another record in the same section was edited.
  return !item.level;
}

function getSubmitted(item, form) {
  if (item.options) {
    const checked = form.elements.choice?.value;
    return checked === undefined || checked === "" ? null : Number(checked);
  }
  if (item.blanks?.length) return [...form.querySelectorAll("[data-answer-index]")].map((input) => input.value);
  return form.querySelector("#answer").value;
}

function evaluate(item, submitted) {
  if (submitted === null || (Array.isArray(submitted) ? submitted.some((x) => !x.trim()) : !String(submitted).trim())) return null;
  if(item.grading_mode==='teacher')return false;
  if (item.options) return optionIsCorrect(item, submitted);
  if (item.blanks?.length) return submitted.length === item.blanks.length && submitted.every((value, index) => matchesField(item, value, index));
  return matchesField(item, submitted);
}

function correctAnswer(item) {
  if (item.answer_text) return stripSourceNumber(item.answer_text);
  if (Array.isArray(item.answer)) return item.answer.map(stripSourceNumber).join(" · ");
  if (item.answer) return stripSourceNumber(item.answer);
  return item.blanks?.map((blank, index) => `${index + 1}. ${blank.answer}`).join(" · ") || "—";
}

function errorExplanations(fields = []) {
  // Render stored diagnostics only: opening a historical report must not run a
  // newer diagnosis against old grades. Unverified/manual/skipped fields stay neutral.
  const details = fields.flatMap((field, index) => !field.correct && field.verified === true && !field.skipped && !field.manual_review && field.diagnostic?.version === 1 && typeof field.diagnostic.message === 'string'
    ? [`<li${fields.length > 1 ? ` value="${index + 1}"` : ''}>${escapeHtml(field.diagnostic.message)}</li>`] : []);
  if (!details.length) return '';
  return `<div class="error-explanation"><p><strong>Что исправить</strong></p><${fields.length > 1 ? 'ol' : 'ul'}>${details.join('')}</${fields.length > 1 ? 'ol' : 'ul'}></div>`;
}
function explanations(item, fields = []) {
  const detailedBlanks = (item.blanks || []).filter((blank) => blank.explanation_ru);
  const details = detailedBlanks.map((blank, index) => `<li><strong>${index + 1}. ${escapeHtml(blank.answer)}</strong> — ${escapeHtml(blank.explanation_ru)}</li>`).join("");
  const fixes=item.type==='hunt'?`<ol class="hunt-fixes">${Object.entries(item.fixes||{}).map(([n,text])=>`<li value="${Number(n)+1}" lang="en">${escapeHtml(text)}</li>`).join('')}</ol>`:'';
  const general = `${escapeHtml(item.explanation_ru || "")}${fixes}${details ? `<details><summary>Разбор каждого пропуска</summary><ul>${details}</ul></details>` : ""}`;
  const specific = errorExplanations(fields);
  return specific ? `${specific}<details><summary>Общее правило</summary>${general}</details>` : general;
}

// The wish to discuss a task usually comes right after seeing the result.
function mountAskAfterAnswer(feedback, session) {
  if(typeof mountTaskIssueButton==='function')mountTaskIssueButton(feedback.firstElementChild,{practiceId:session.remote?.id,index:session.index});
}
async function checkAnswer(event) {
  event.preventDefault();
  if (!account.user || (account.user.role === "student" && !state.session?.remote)) { location.hash="practice"; return; }
  const session = state.session;
  if (session.checked) return;
  const item = session.items[session.index];
  const submitted = getSubmitted(item, event.currentTarget);
  let correct = session.remote ? ((Array.isArray(submitted) ? submitted : [submitted]).some(value => value === null || !String(value).trim()) ? null : false) : evaluate(item, submitted);
  const feedback = document.querySelector("#feedback");
  if (correct === null) { feedback.innerHTML = `<div class="feedback wrong"><h2 class="feedback-title">Нужен ответ</h2><p>Заполните все поля или выберите вариант.</p></div>`; return; }
  let serverAnswer = null;
  if (session.remote) {
    const button = document.querySelector('#answer-form button[type="submit"]');
    button.disabled = true;
    try {
      await flushAccountDraft(session);
      const result = await accountRequest(`practice/${session.remote.id}/check`, { index: session.index, revision: session.remote.revision, submitted });
      if (state.session !== session) return;
      serverAnswer = result.answer; correct = serverAnswer.correct; session.remote.revision = result.revision;
      const status = document.querySelector('#save-status');
      if(status)status.textContent='';
    } catch(error) { button.disabled = false; feedback.innerHTML = `<div class="feedback wrong"><p>${escapeHtml(error.message)}</p><p>Ответ остался в браузере. Проверьте соединение и повторите отправку.</p></div>`; return; }
  }
  session.checked = true;delete session.draftPending;delete session.draftConflict;
  if (correct) session.correct += 1;
  session.answers.push(serverAnswer || { id: item.id, correct, submitted, fields: fieldResults(item, submitted), item: JSON.parse(JSON.stringify(item)), checker: 3 });
  if (serverAnswer) session.items[session.index] = serverAnswer.item;
  saveSession();
  showFeedback(serverAnswer?.item || item, correct);
  document.querySelector("#next-question")?.focus({preventScroll:true});
  revealAnswerFeedback(session);
}

function revealAnswerFeedback(session) {
  const feedback = document.querySelector('#feedback');
  requestAnimationFrame(() => {
    if (state.session !== session || !session.checked || !feedback?.isConnected || document.querySelector('#feedback') !== feedback) return;
    const explanation = feedback.querySelector('.explanation');
    (explanation || feedback).scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
}

function pauseSession() {
  if (!state.session?.answers.length) { location.hash = "practice"; return; }
  saveSession();
  const dialog = document.createElement("dialog"); dialog.className = "pause-dialog";
  dialog.setAttribute("aria-labelledby","pause-title");
  dialog.innerHTML = '<h2 id="pause-title">Завершить сейчас?</h2><p>Тренировка сохранится. Вы сможете продолжить её с этого места.</p><div class="actions"><button class="button" data-stay>Продолжить тренировку</button><button class="button primary" data-leave>Сохранить и выйти</button></div>';
  document.body.append(dialog);
  dialog.querySelector('[data-stay]').addEventListener('click',()=>dialog.close());
  dialog.querySelector('[data-leave]').addEventListener('click',()=>{dialog.close();location.hash='practice';});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true}); dialog.showModal();
}
async function ruleTitle(ref) {
  const modal=ruleLink(ref).match(/^#theory\/modals(?:\/(.*))?$/);
  if(modal)return MODAL_RULE_TITLES[decodeAnchor(modal[1]||'')]||'Modal Verbs';
  const passive=ruleLink(ref).match(/^#theory\/passive(?:\/(.*))?$/);
  if(passive)return PASSIVE_RULE_TITLES[decodeAnchor(passive[1]||'')]||'Passive Voice';

  const parts=ruleLink(ref).slice(1).split('/'), entry=state.theory.find(t=>t.id===parts[1]);
  let title=entry?.title || "Открыть правило";
  try {
    if(entry && parts[2]) {
      let md=ruleMarkdownCache.get(entry.file);
      if(!md) { const response=await fetch(entry.file);if(!response.ok)throw new Error();md=await response.text();ruleMarkdownCache.set(entry.file,md); }
      const h=markdownHeadings(md).find(h=>h.id===decodeAnchor(parts.slice(2).join('/')));
      if(h)title=md.split(/\r?\n/)[h.index].replace(/^#+\s+/, '').replace(/\s+#+$/, '');
    }
  } catch {}
  return title;
}
async function labelRuleLinks(container, item) {
  const links=new Map(refsFor(item).map(ref=>[ruleLink(ref),ref]));
  const labels=await Promise.all([...links].map(async([href,ref])=>`<a class="button" data-rule-ref="${escapeHtml(ref)}" href="${escapeHtml(href)}">${escapeHtml(await ruleTitle(ref))}</a>`));
  if(container.isConnected)container.innerHTML=labels.join('');
}
function showFeedback(item, correct) {
  const session=state.session, feedback=document.querySelector('#feedback'), form=document.querySelector('#answer-form');
  const answer=session.answers[session.index], fields=answer.fields;
  form.querySelectorAll('input, textarea, select, button[type="submit"], button[data-word-block], button[data-word-reset], button[data-word-undo], button[data-chosen-pos], button[data-hunt]').forEach(control=>control.disabled=true);
  form.querySelector('[type=submit]').hidden=true;
  fields.forEach((field,index)=>{
    if(item.options) {
      form.querySelectorAll('.choice-list label').forEach(label=>{
        const i=Number(label.querySelector('input').value);
        label.classList.toggle('answer-correct',optionIsCorrect(item,i));
        label.classList.toggle('answer-wrong',i===Number(field.submitted)&&!field.correct&&field.verified!==false);
      });
    } else {
      const control=form.querySelector(`[data-answer-index="${index}"]`) || form.querySelector('#answer');
      if(!control)return;
      if(item.type==='hunt')form.querySelector(`[data-hunt="${index}"]`)?.classList.add(field.correct?'answer-correct':'answer-wrong');
      control.classList.add(field.verified===false?'answer-pending':field.correct?'answer-correct':'answer-wrong');
      control.setAttribute('aria-invalid',String(!field.correct&&field.verified!==false));
      if(!field.correct&&field.verified!==false) {
        let note=control.parentElement.querySelector('.field-correction');
        if(!note){note=document.createElement('small');note.className='field-correction';control.after(note);}
        note.hidden=false;note.textContent=item.type==='hunt'?(item.blanks[index].answer==='1'?'Нужно отметить: здесь есть ошибка.':'Это предложение верное.'):'Верный вариант: '+stripSourceNumber(item.blanks?.[index]?.answer || correctAnswer(item));
        const fragment=fieldErrorFragmentMarkup(field);
        if(fragment&&!control.parentElement.querySelector('.field-error-fragment'))note.insertAdjacentHTML('beforebegin',fragment);
        note.id=`correction-${index}`;control.setAttribute('aria-describedby',note.id);
      }
    }
  });
  const pending=fields.some(f=>f.verified===false), right=fields.filter(f=>f.correct).length, partial=right>0&&right<fields.length;
  const outcome=pending?'pending':partial?'partial':correct?'ok':'wrong';
  document.querySelectorAll('.exercise-card').forEach(card=>{card.classList.remove('result-ok','result-partial','result-wrong');if(outcome!=='pending')card.classList.add('result-'+outcome);});
  const progress=document.querySelector('.session .progress');
  if(progress){progress.setAttribute('aria-valuenow',String(session.index+1));progress.querySelector('span').style.width=`${(session.index+1)/session.items.length*100}%`;}
  document.querySelector('.session-top span:last-child').textContent=`Верно: ${session.correct}`;
  if(item.grading_mode==='teacher'){
    feedback.innerHTML='<div class="feedback pending"><h2>Перевод сохранён для проверки</h2><p>Оценка появится после проверки. Завершите тренировку — затем перевод появится в очереди преподавателя. До его решения ответ не влияет на процент.</p><button id="next-question" class="button primary" type="button">'+(session.index+1===session.items.length?'Завершить сессию →':'Далее')+'</button></div>';
    feedback.querySelector('#next-question').addEventListener('click',nextQuestion);mountAskAfterAnswer(feedback,session);feedback.querySelector('#next-question').focus({preventScroll:true});return;
  }
  const full=`<p>Один из верных вариантов: <strong lang="en">${escapeHtml(correctAnswer(item))}</strong></p>`;
  const detail=item.type==='context_cloze'?`<ol class="cloze-results">${fields.map((f,i)=>`<li value="${i+1}">${escapeHtml(stripSourceNumber(item.blanks[i].answer))}${!f.correct?` (ваш ответ: ${escapeHtml(f.submitted)})`:''}</li>`).join('')}</ol><details><summary>Полный текст</summary>${full}</details>`:!correct&&!item.options&&fields.length===1?'':full;
  feedback.innerHTML=`<div class="feedback ${pending?'pending':partial?'partial':correct?'':'wrong'}"><h2 class="feedback-title">${partial?`Верно ${right} из ${fields.length}`:correct?'✓ Верно':pending?'Ответ требует отдельной проверки':'× Ответ нужно исправить'}</h2>${detail}${pending?'<p>Ответ сохранён без автоматической оценки. Обсудите его с преподавателем.</p>':''}<div class="explanation">${explanations(item, fields)}</div>${item.review_note_ru?`<details><summary>Редакторская заметка</summary><p>${escapeHtml(item.review_note_ru)}</p></details>`:''}<div class="rule-links"></div><div class="actions"><button id="next-question" class="button primary" type="button">${session.index+1===session.items.length?'Завершить сессию →':'Далее'}</button></div></div>`;
  void labelRuleLinks(feedback.querySelector('.rule-links'),item);
  document.querySelector('#next-question').addEventListener('click',nextQuestion);
  mountAskAfterAnswer(feedback,session);
  document.querySelector('#next-question').focus({preventScroll:true});
}

function nextQuestion() {
  const session = state.session;
  if (!session?.checked) return;
  if (session.index + 1 < session.items.length) {
    session.index += 1;
    session.checked = false;
    delete session.draft;
    saveSession();
    renderSession();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if(!session.remote) {
  const attempt = { answers: session.answers, score: session.answers.flatMap(a => a.fields).filter(f => f.correct).length, maxScore: session.answers.flatMap(a => a.fields).filter(f => f.verified !== false).length, pending: session.answers.flatMap(a => a.fields).filter(f => f.verified === false).length, date: new Date().toISOString(), total: session.items.length, correct: session.correct, levels: [...new Set(session.items.map((x) => x.level || "archive"))], types: [...new Set(session.items.map((x) => x.type))] };
  const history = readHistory();
  history.unshift(attempt);
  const entries = history.slice(0, 50).map(lightHistoryAttempt);
  try { localStorage.setItem(storageKey("history"), JSON.stringify(entries)); transientHistory = null; }
  catch { transientHistory = {key:storageKey("history"),entries}; toast("Не удалось сохранить историю в браузере. Результат доступен до закрытия страницы."); }
  }
  state.session = null;
  saveSession();
  location.hash = session.remote?.id ? "results/"+encodeURIComponent(session.remote.id) : "results";
}

function readHistory() {
  if (transientHistory?.key === storageKey("history")) return transientHistory.entries;
  try { return JSON.parse(localStorage.getItem(storageKey("history")) || "[]"); }
  catch { return []; }
}

function renderResults() {
  syncRouteNav();
  const history=readHistory();
  app.innerHTML=`<h1 class="sr-only">Результаты</h1>${history.length?'<p class="subtle">Нажмите на тренировку, чтобы открыть подробности.</p>':'<p>Пока нет завершённых тренировок.</p>'}${history.map((attempt,n)=>`<details class="legacy-work"><summary><strong>Тренировка ${history.length-n}</strong><span>${escapeHtml(new Date(attempt.date).toLocaleDateString('ru-RU'))} · ${attempt.score??attempt.correct}/${attempt.maxScore??attempt.total}</span></summary>${reportMarkup(attempt,'Тренировка')}</details>`).join('')}`;
  if(history.length)bindPracticeReport();
}

function showError(error) {
  console.error(error);
  app.innerHTML = `<div class="error-card"><h2>Не удалось загрузить страницу</h2><p>${escapeHtml(error.message)}</p><button id="retry-page" class="button" type="button">Повторить</button></div>`;
  document.querySelector("#retry-page").addEventListener("click", () => location.reload());
}

let currentAppRoute = typeof location !== "undefined" ? location.hash || "#home" : null;
let previousAppRoute = null;
async function route() {
  const nextRoute = location.hash || "#home";
  if (currentAppRoute !== nextRoute) { previousAppRoute = currentAppRoute; currentAppRoute = nextRoute; }
  syncScreenChrome();
  const restoreTop=restoreScrollOnRoute ? screenScrollPositions.get(nextRoute)||0 : null;
  restoreScrollOnRoute=false;
  const nextParts = location.hash.slice(1).split("/").filter(Boolean);
  syncRouteNav();
  if (nextParts[0] === "theory" && nextParts[1] === openedTheory && document.querySelector(".theory-content")) {
    syncTheoryNavigation(nextParts);
    if(restoreTop!==null)window.scrollTo({top:restoreTop,behavior:"instant"});else if(nextParts[2]&&nextParts[2]===THEORY_MAP_ANCHORS[nextParts[1]])document.getElementById(nextParts[2])?.scrollIntoView({block:'start',behavior:'instant'});else if(nextParts[2]&&typeof RK!=='undefined'&&RK.has(nextParts[1]))revealRulePage(nextParts[1],decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='conditionals'){const a=decodeAnchor(nextParts.slice(2).join('/'));if(a==='cd-mirror'||!a)(a?document.getElementById('cd-mirror'):document.querySelector('.theory-content'))?.scrollIntoView({block:'start'});else revealConditionalsAnchor(document.querySelector('.theory-content'),a);}else if(nextParts[1]==='participles')revealParticiplesAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='inversion')revealInversionAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='infinitive')revealInfinitiveGerundAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='speaking')revealSpeakingVerbsAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='nouns')revealNounsAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='modals')revealModalAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else if(nextParts[1]==='passive')revealPassiveAnchor(document.querySelector('.theory-content'),decodeAnchor(nextParts.slice(2).join('/')));else scrollTheory(nextParts);
    syncScreenChrome();return;
  }
  openedTheory = null;
  if(typeof NoeonThemed!=="undefined")NoeonThemed.clear();
  if(typeof disposeAssessment!=="undefined"){disposeAssessment?.();disposeAssessment=null;}
  disposeTenseMap?.();
  if (ruleModal?.dialog.open) ruleModal.dialog.close();
  disposePracticeReference();
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const parts = location.hash.replace(/^#/, "").split("/").filter(Boolean);
  const section = parts[0] || "home";
  const titles = {"teacher-library":"Библиотека наборов","task-issues":"Разбор с учителем",tests:"Тесты","test-preview":"Просмотр теста","test-attempt":"Проверочный тест",home:"Сегодня",grammar:"Темы",practice:"Практика",session:"Задание",results:"Результаты",report:"Отчёт",student:"Ученик",notifications:"Уведомления","review-queue":"Проверка переводов",students:"Ученики",profile:"Профиль",join:"Приглашение",reset:"Новый пароль",assign:"Назначить задание",edit:"Редактировать задание"};
  document.title = `${titles[section] || "Grammar NOEON"} — Grammar NOEON`;
  // Анимация входа стартует сразу (на заглушке), а не после загрузки данных, иначе готовый экран «подпрыгивает».
  app.classList.remove('viewin');void app.offsetWidth;app.classList.add('viewin');
  try {
    if (section === "home") await renderHome();
    else if (section === "students") await renderStudents();
    else if (section === "teacher-library") await renderTeacherLibrary();
    else if (section === "task-issues") await renderTaskIssues(parts[1] || "");
    else if (section === "notifications") await renderNotifications();
    else if (section === "review-queue") await renderReviewQueue();
    else if (section === "report") await renderAssignmentReport(parts[1] || "",parts[2] || "");
    else if (section === "work") await renderWorkDetails(parts[1] || "");
    else if (section === "student-work") await renderWorkDetails(parts[2] || "",parts[1] || "");
    else if (section === "grammar") renderGrammar(parts[1]);
    else if (section === "theory") await renderTheory(parts);
    else if (section === "practice") await renderPractice();
    else if (section === "tests" && parts[1] === "themed") await NoeonThemed.library(app,parts[2] || "");
    else if (section === "tests") await renderAssessmentCatalog(ASSESSMENT_SECTIONS[parts[1]]?parts[1]:'comparison',parts[2] || '');
    else if (section === "test-preview") await renderAssessmentPreview(parts[1]);
    else if (section === "test-attempt") await renderAssessmentAttempt(parts[1]);
    else if (section === "session") { if(account.user?.role === "student") await renderStudentSession(); else renderSession(); }
    else if (section === "results") { if (account.user && parts[1]) await renderOwnReport(parts[1]); else if (account.user) await renderAccountResults(); else renderResults(); }
    else if (section === "profile") await renderProfile();
    else if (section === "join") await renderJoin(parts[1] || "");
    else if (section === "reset") await renderReset(parts[1] || "");
    else if (section === "student") await renderStudentAccount(parts[1] || "");
    else if (section === "assign" && !parts[1]) await renderAssignStart();
    else if (section === "assign") await renderAssignmentForm(parts[1] || "", parts[2]);
    else if (section === "edit") await renderAssignmentEditor(parts[1] || "",parts[2] || "");
    else { location.hash = "home"; }
  } catch (error) { showError(error); }
  syncScreenChrome();
  if(restoreTop!==null)requestAnimationFrame(()=>window.scrollTo({top:restoreTop,behavior:'instant'}));
  if(section!=='notifications'&&typeof refreshNotifications==='function')void refreshNotifications();
}

const screenScrollPositions = new Map();
let restoreScrollOnRoute = false;
function syncRoleNav() {
  if(typeof document.getElementById!=='function')return;
  const nav=document.getElementById('main-nav');if(!nav)return;
  let students=nav.querySelector('[data-nav="students"]');
  if(account.user?.role==='teacher'&&!students) {
    students=document.createElement('a');students.href='#students';students.dataset.nav='students';
    students.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5"/></svg><span>Ученики</span>';
    nav.insertBefore(students,nav.querySelector('[data-nav="results"]'));
  } else if(account.user?.role!=='teacher')students?.remove();
}
function screenBackFallback() {
  const p=location.hash.slice(1).split('/');
  if(['student','assign','edit'].includes(p[0]))return p[0]==='student'?'#students':'#student/'+(p[1]||'');
  if(p[0]==='report'||p[0]==='student-work')return '#student/'+(p[1]||'');
  if(['teacher-library','task-issues'].includes(p[0]))return '#profile';
  if(p[0]==='theory')return '#grammar/'+grammarSectionForTheory(p[1]);
  if(p[0]==='session')return '#practice';
  if(p[0]==='practice')return '#grammar/'+(p[1]||'');
  if(p[0]==='grammar')return '#grammar';
  if(['tests','test-preview','test-attempt'].includes(p[0])){
    const topic=p[0]==='test-attempt'&&typeof assessmentTopic!=='undefined'?assessmentTopic:p[0]==='tests'?(p[1]||'comparison'):assessmentSection(p[1]);
    return account.user?.role==='teacher'?'#tests/'+topic:'#practice';
  }
  return '#'+(p[0]==='work'?'results':'profile');
}
function screenBack() {
  restoreScrollOnRoute=true;
  if(previousAppRoute && history.length>1)history.back();else location.hash=screenBackFallback();
}
function themeSettingsMarkup() {
  return '<section id="theme-settings" class="account-section"><h2>Оформление</h2><fieldset class="theme-options"><legend>Тема приложения</legend>'+[['auto','Авто'],['light','Светлая'],['dark','Тёмная']].map(([value,label])=>`<label><input type="radio" name="app-theme" value="${value}"><span>${label}</span></label>`).join('')+'</fieldset><p class="subtle">Авто — как в настройках устройства.</p><fieldset class="theme-options"><legend>Стиль</legend>'+[['paper','Бумага'],['notebook','Тетрадь']].map(([value,label])=>`<label><input type="radio" name="app-style" value="${value}"><span>${label}</span></label>`).join('')+'</fieldset><p class="subtle">«Бумага» — чистый белый лист с чёрными кнопками. «Тетрадь» — фон в клетку, поля и зелёные кнопки.</p><fieldset class="theme-options"><legend>Экран практики</legend>'+[['a','Бумага и чернила'],['b','Игровой'],['c','Тёмный фокус'],['d','Тетрадь']].map(([value,label])=>`<label><input type="radio" name="app-practice" value="${value}"><span>${label}</span></label>`).join('')+'</fieldset><p class="subtle">Как выглядят задания: «Бумага и чернила» — спокойная карточка; «Игровой» — яркие объёмные кнопки; «Тёмный фокус» — тёмный экран без лишнего; «Тетрадь» — линованный лист и пометки учителя. Настройка действует на этом устройстве.</p></section>';
}
function syncScreenChrome() {
  if(typeof document.getElementById!=='function')return;
  const title=document.getElementById('screen-title');if(!title)return;
  const parts=location.hash.slice(1).split('/'), route=parts[0]||'home';
  document.body.dataset.screen=route;
  const roots=['home','grammar','results','profile','students'];
  const root=roots.includes(route)&&!parts[1];
  document.body.dataset.root=root?'1':'0';
  document.getElementById('screen-back').hidden=root;
  document.querySelector('.site-header .brand').hidden=route!=='home';
  title.hidden=route==='home';
  const names={'teacher-library':'Библиотека наборов','task-issues':'Разбор',tests:'Тесты','test-preview':'Просмотр теста','test-attempt':'Проверочный тест',home:'Сегодня',grammar:'Темы',results:'Результаты',profile:'Профиль',students:'Ученики',student:'Ученик',theory:'Теория',practice:'Практика',report:'Отчёт',work:'Работа','student-work':'Работа ученика',notifications:'Уведомления','review-queue':'Проверка переводов',assign:'Назначить задание',edit:'Изменить задание',join:'Приглашение',reset:"Новый пароль"};
  const short={reported:'Косвенная речь',foundations:'Основы',present:'Present',past:'Past',future:'Future',contrasts:'Сопоставления',comparison:'Сравнения',passive:'Пассив',modals:'Модальные глаголы',conditionals:'Conditionals',inversion:'Инверсия',participles:'Причастия'};
  const text=route==='session'?document.title.replace(' — Grammar NOEON',''):route==='theory'?short[parts[1]]||'Теория':route==='results'&&parts[1]?'Отчёт':route==='grammar'&&parts[1]?GRAMMAR_SECTIONS[parts[1]]?.title||'Грамматика':names[route]||'Grammar NOEON';
  if(title.textContent!==text)title.textContent=text;
  if(route==='profile'&&!document.getElementById('theme-settings')) {
    app.insertAdjacentHTML('beforeend',themeSettingsMarkup());
    app.querySelectorAll('[name="app-theme"]').forEach(input=>input.addEventListener('change',()=>window.NoeonTheme.set(input.value)));
    app.querySelectorAll('[name="app-style"]').forEach(input=>input.addEventListener('change',()=>window.NoeonTheme.setStyle?.(input.value)));
    app.querySelectorAll('[name="app-practice"]').forEach(input=>input.addEventListener('change',()=>window.NoeonTheme.setPractice?.(input.value)));
  }
  app.querySelectorAll('[name="app-theme"]').forEach(input=>input.checked=input.value===window.NoeonTheme.get());
  app.querySelectorAll('[name="app-style"]').forEach(input=>input.checked=input.value===(window.NoeonTheme.getStyle?.()||'paper'));
  app.querySelectorAll('[name="app-practice"]').forEach(input=>input.checked=input.value===(window.NoeonTheme.getPractice?.()||'a'));
  const theme=document.getElementById('theme-toggle'), dark=document.documentElement.dataset.theme==='dark';
  theme.textContent=dark?'☀':'☾';theme.setAttribute('aria-label',dark?'Включить светлую тему':'Включить тёмную тему');
  syncRoleNav();
}
function initialiseChrome() {
  history.scrollRestoration='manual';
  document.getElementById('screen-back').addEventListener('click',screenBack);
  document.getElementById('theme-toggle').addEventListener('click',()=>window.NoeonTheme.toggle());
  window.addEventListener('noeon-theme-change',syncScreenChrome);
  window.addEventListener('scroll',()=>screenScrollPositions.set(currentAppRoute,window.scrollY),{passive:true});
  let chromeFrame=0;
  new MutationObserver(()=>{if(!chromeFrame)chromeFrame=requestAnimationFrame(()=>{chromeFrame=0;syncScreenChrome();});}).observe(app,{childList:true});
  syncScreenChrome();
}

async function fetchBankManifest() {
  try { return await fetchJson("data/exercises/index.json"); }
  catch (error) {
    if (typeof caches !== "undefined") {
      const names = await caches.keys();
      // The service worker handles normal offline navigation; this also covers a failed fetch.
      for (const name of names.filter(name => name.startsWith("grammar-")).reverse()) {
        const response = await (await caches.open(name)).match("/data/exercises/index.json");
        if (response?.ok) return response.json();
      }
    }
    throw error;
  }
}

async function initialise() {
  try {
    // Вход проверяем параллельно с загрузкой данных. Если вход уже был известен на этом устройстве,
    // экран рисуется сразу, не дожидаясь сервера; иначе (первый запуск) ждём ответа.
    const hint = readAuthHint();
    if (hint) applyAuthHint(hint);
    const verified = account.verifying = initialiseAccount(Boolean(hint));
    [state.manifest, state.theory] = await Promise.all([
      fetchBankManifest(),
      fetchJson("data/theory.json"),
    ]);
    if (!hint) await verified;
    initialiseChrome();
    verified.then(async changed => {
      if (hint && changed && typeof route === "function") await route();
      if (typeof initialiseNotifications === 'function') initialiseNotifications();
    }).catch(() => {});
    window.addEventListener("storage", async event => {
      if (event.key !== "noeon-auth-event") return;
      clearTimeout(account.draftTimer); account.draftTimer = null;
      account.user = null; account.csrf = null; state.exercises = null;
      await initialiseAccount();
      location.hash = "profile";
      await route();
    });
    app.addEventListener("click", event => {
      const link = event.target.closest("[data-rule-ref]");
      if (!link) return;
      event.preventDefault();
      openRule(link.dataset.ruleRef);
    });
    window.addEventListener("hashchange", route);
    window.addEventListener("beforeprint", () => { if (!document.getElementById('print-report')) prepareReportPrint(document.querySelector('.practice-report')); });
    window.addEventListener("afterprint", () => document.getElementById('print-report')?.remove());
    await route();
  } catch (error) { showError(error); }
}

if (typeof module !== "undefined") module.exports = { normalise, slugify, TYPE_LABELS, THEORY_ROUTE_BY_FILE, evaluate, fieldResults, answerForms, markdownHeadings, ruleLink, displayPrompt, lightHistoryAttempt };
if (typeof module === "undefined") { initialise(); }
