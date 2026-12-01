import { curriculum } from "./content.js";
import { hybridTopics } from "./hybrid.js";
import { serverlessTopics } from "./serverless.js";
import { categories, domains, examGuide, lessonsByService } from "./syllabus.js";
import { conceptNotes, serviceNotes } from "./study-notes.js";
import { courseModules, courseLinks, courseTitle, courseSource } from "./course.js";
import { themes, topicStartingPoints } from "./course-navigation.js";
import { mountPractice } from "./practice.js";
import { mountLabs } from "./labs.js";
import { mountSavedLinks } from "./saved-links.js";
import { vpcTraces } from "./vpc-traces.js";

const iconAliases = { serverless: "lambda", s3protect: "s3", s3events: "s3", ddbscale: "dynamodb", streams: "dynamodb", reliability: "sqs" };
const icons = new Set(["vpc","routes","igw","nat","nacl","endpoints","peering","logs","ec2","alb","rds","s3",
  "lambda","fargate","api","dynamodb","aurora","sqs","sns","eventbridge","step","kinesis","analytics","auth","edge","observe","sam",
  "vpn","dx","tgw","resolver","clientvpn"]);
const $ = selector => document.querySelector(selector);
const escapeText = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function storageKey(module) {
  return "cloud-atlas:saa-c03:" + module.root + ":v1";
}

function readProgress(module) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(module)));
    return { studied: {}, scenarios: {}, flash: {}, ...saved };
  } catch {
    return { studied: {}, scenarios: {}, flash: {} };
  }
}

const state = { id: "vpc", tab: "learn", answer: null, picks: [], revealed: false, zoom: 1, x: 0, y: 0, view: "lesson" };
const viewport = $("#viewport");
const camera = $("#camera");
const topicBrowser = $("#topic-browser");
let compact = false;
let vpcView = "trace";
let activeTrace = "website";
const expandedGroups = new Map();
function icon(id, symbol = "◇") {
  const asset = iconAliases[id] ?? id;
  return icons.has(asset)
    ? '<span class="icon"><img src="./assets/aws/' + asset + '.png" alt="" width="26" height="26"></span>'
    : '<span class="icon fallback" aria-hidden="true">' + escapeText(symbol) + '</span>';
}

const overviewPositions = {
  vpc: [380, 235], cidr: [121, 72], subnets: [380, 58], routes: [635, 72],
  igw: [650, 194], nat: [650, 315], sg: [118, 194], nacl: [118, 316],
  endpoints: [634, 432], peering: [380, 442], logs: [120, 432], vpn: [380, 332]
};
const extraEdges = [["cidr","subnets"],["subnets","routes"],["routes","igw"],["igw","nat"],
  ["sg","nacl"],["nacl","logs"],["nat","endpoints"]];
function relatedTo(id) {
  const topic = lookup.get(id);
  const incoming = module.topics.filter(item => item.related.includes(id)).map(item => item.id);
  return [...new Set([...topic.related, ...incoming, ...courseLinks(id)])];
}

function renderTopics() {
  const query = $("#search").value.trim().toLowerCase();
  const groups = query ? modules.map(item => [item.name, item, item.topics.filter(t =>
    [t.title, t.subtitle, t.explanation, t.group, ...(t.details ?? []).map(section => section.title)]
      .join(" ").toLowerCase().includes(query))]) :
    [...new Set(module.topics.map(topic => topic.group))].map(group =>
      [group, module, module.topics.filter(topic => topic.group === group)]);
  $("#topics").innerHTML = groups.map(([group, owner, matches]) => {
    if (!matches.length) return "";
    const key = owner.root + ":" + group;
    const open = query || matches.some(topic => topic.id === state.id) || expandedGroups.get(key);
    const saved = owner === module ? progress : readProgress(owner);
    return '<details class="nav-group" data-group="' + escapeText(key) + '"' + (open ? " open" : "") +
      '><summary><span>' + escapeText(group) + '</span><span class="nav-count">' + matches.length + '</span></summary>' + matches.map(topic =>
      '<button type="button" data-topic="' + topic.id + '"' + (topic.id === state.id ? ' aria-current="true"' : '') + '>' +
      icon(topic.id, topic.symbol) + '<span>' + escapeText(topic.title) + '</span>' +
      (saved.studied[topic.id] ? '<span class="check" aria-label="studied">✓</span>' : '') + '</button>'
    ).join("") + '</details>';
  }).join("") || '<p class="empty">No matching topics.</p>';
}

function drawLine(from, to, kind) {
  const [x, y] = from;
  const dx = to[0] - x;
  const dy = to[1] - y;
  return '<span aria-hidden="true" class="edge ' + kind + '" style="left:' + x +
    'px;top:' + y + 'px;width:' + Math.hypot(dx, dy) + 'px;transform:rotate(' + Math.atan2(dy, dx) + 'rad)"></span>';
}

function fitMap() {
  if (viewport.hidden) return;
  const fit = Math.min(viewport.clientWidth / (compact ? 400 : 760), viewport.clientHeight / (compact ? 606 : 500));
  camera.style.transform = 'translate(-50%,-50%) translate(' + state.x + 'px,' + state.y + 'px) scale(' + fit * state.zoom + ')';
  $("#zoom-reset").textContent = Math.round(state.zoom * 100) + "%";
}

function renderVpcTrace() {
  const trace = vpcTraces[activeTrace];
  $("#vpc-trace").innerHTML = '<div class="trace-modes" aria-label="Traffic paths">' +
    Object.entries(vpcTraces).map(([id,value]) => '<button type="button" class="secondary" data-trace="' + id +
      '" aria-pressed="' + (id === activeTrace) + '">' + escapeText(value.title) + '</button>').join("") +
    '</div><p>' + escapeText(trace.intro) + '</p><ol class="route-steps">' +
    trace.steps.map(([id,title,description], index) => {
      const inside = icon(id, "◎") + '<span><strong>' + escapeText(title) + '</strong><small>' + escapeText(description) + '</small></span>';
      return '<li>' + (index ? '<div class="route-connector"><span>' + escapeText(trace.connectors[index - 1]) +
        '</span><b aria-hidden="true"></b></div>' : '') + (lookup.has(id)
        ? '<button type="button" class="route-node" aria-pressed="' + (state.id === id) + '" data-topic="' + id + '">' + inside + '</button>'
        : '<div class="route-node">' + inside + '</div>') + '</li>';
    }).join("") + '</ol><p class="route-return">' + escapeText(trace.followup) + '</p>' +
    (trace.lab ? '<a class="trace-lab" href="#' + trace.lab + '">Trace the connection in the lab</a>' : '');
}

function renderMap() {
  if (state.view !== "lesson") return;
  const current = lookup.get(state.id);
  const vpc = module.root === "vpc";
  const trace = vpc && vpcView === "trace";
  $(".map-view-switch").hidden = !vpc;
  document.querySelectorAll("[data-map-view]").forEach(button => button.setAttribute("aria-pressed", button.dataset.mapView === vpcView));
  $("#vpc-trace").hidden = !trace;
  $(".zoom").hidden = trace;
  viewport.hidden = trace;
  $("#map-selection").textContent = current.title;
  $("#open-notes").firstChild.textContent = current.chapterOverview ? "Chapter outline " : "Exam notes ";
  if (trace) {
    $("#map-title").textContent = "Follow VPC traffic";
    $("#map-count").textContent = "Choose a path and follow the labeled connections";
    renderVpcTrace();
    return;
  }
  compact = viewport.clientWidth < 520;
  viewport.classList.toggle("compact", compact);
  const overview = module.pins.includes(state.id);
  const related = relatedTo(state.id);
  const mapRelated = related.filter(id => moduleByTopic.get(id) === module).slice(0, 10);
  const visible = overview ? module.pins.map(id => lookup.get(id)) : [current, ...mapRelated.map(id => lookup.get(id))];
  let positions = overview ? module.positions : { [state.id]: [380, 250] };
  if (compact) {
    const anchor = overview ? module.root : state.id;
    positions = { [anchor]: [200, 52] };
    visible.filter(topic => topic.id !== anchor).forEach((topic, index) => {
      positions[topic.id] = [index % 2 ? 300 : 100, 143 + Math.floor(index / 2) * 82];
    });
  } else if (!overview) {
    const perimeter = [[380,65],[635,70],[647,183],[647,308],[632,430],
      [380,438],[118,430],[105,308],[105,183],[125,70]];
    mapRelated.forEach((id, index) => {
      positions[id] = perimeter[Math.floor(index * perimeter.length / mapRelated.length)];
    });
  }
  $("#map-title").textContent = overview ? module.mapTitle : current.title + " connections";
  $("#map-count").textContent = overview ? module.topics.length + " topics in this module" : related.length + " related topics";
  const anchor = overview ? module.root : state.id;
  const lines = visible.filter(t => t.id !== anchor).map(t =>
    drawLine(positions[anchor], positions[t.id], state.id === anchor ? "active-edge" : "secondary-edge"));
  if (overview) module.edges.forEach(([a,b]) => lines.push(drawLine(positions[a], positions[b], "secondary-edge")));
  if (overview && state.id !== anchor) {
    related.filter(id => id in positions).forEach(id => lines.push(drawLine(positions[state.id], positions[id], "active-edge")));
  }
  camera.innerHTML = lines.join("") + visible.map(topic => {
    const [x,y] = positions[topic.id];
    const selected = topic.id === state.id;
    const connected = related.includes(topic.id);
    return '<button type="button" class="node' + (selected ? ' selected' : connected ? ' connected' : '') + '" data-topic="' + topic.id +
      '" aria-pressed="' + selected + '" style="left:' + x + 'px;top:' + y + 'px">' +
      icon(topic.id, topic.symbol) + '<span><strong>' + escapeText(topic.title) + '</strong><small>' +
      escapeText(topic.subtitle) + '</small></span></button>';
  }).join("");
  fitMap();
}

const topicPaths = {
  vpc: [["vpc","VPC address range"],["subnets","Public & private subnets"],["ec2","App resources"]],
  cidr: [["vpc","10.0.0.0/16"],["subnets","10.0.2.0/24"],["ec2","10.0.2.14"]],
  subnets: [["vpc","One Region"],["subnets","Private subnet · AZ A"],["subnets","Private subnet · AZ B"]],
  routes: [["ec2","Private instance"],["routes","Longest matching route"],["endpoints","S3 endpoint"]],
  igw: [[null,"Shopper"],["igw","Internet gateway"],["alb","Public load balancer"]],
  nat: [["ec2","Private instance"],["nat","Public NAT gateway"],["igw","Internet gateway"]],
  sg: [["alb","Load balancer group"],["sg","Application group"],["rds","Database group"]],
  nacl: [[null,"HTTPS request"],["nacl","Inbound allow"],["nacl","Outbound reply check"]],
  endpoints: [["ec2","Private instance"],["endpoints","Gateway endpoint"],["s3","Amazon S3"]],
  peering: [["vpc","VPC A"],["peering","Direct peering"],["vpc","VPC B"]],
  logs: [["ec2","Network interface"],["logs","Flow log record"],["s3","Log destination"]]
};

function flow(steps, isList = false) {
  return '<ol class="flow' + (isList ? ' layers' : '') + '">' + steps.map(([id,label]) =>
    '<li>' + icon(id, lookup.get(id)?.symbol || "◎") + '<span>' + escapeText(label) + '</span></li>'
  ).join("") + '</ol>';
}

function renderExamDetails(sections) {
  return sections.map(({ title, paragraphs, diagrams, table, code, sources }) => {
    const comparison = table ? '<div class="exam-table" tabindex="0" role="region" aria-label="' + escapeText(title) + '"><table><thead><tr>' +
      table[0].map(label => '<th scope="col">' + escapeText(label) + '</th>').join("") + '</tr></thead><tbody>' +
      table.slice(1).map(([label, ...cells]) => '<tr><th scope="row">' + escapeText(label) + '</th>' +
        cells.map(cell => '<td>' + escapeText(cell) + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>' : "";
    return '<section class="exam-detail"><h3>' + escapeText(title) + '</h3>' +
      (paragraphs ?? []).map(paragraph => '<p>' + escapeText(paragraph) + '</p>').join("") +
      (diagrams ?? []).map(([caption, steps]) => '<figure><figcaption>' + escapeText(caption) + '</figcaption>' + flow(steps) + '</figure>').join("") +
      comparison + (code ? '<pre tabindex="0"><code>' + escapeText(code) + '</code></pre>' : '') +
      (sources?.length ? '<ul class="exam-sources">' + sources.map(([label, url]) => '<li><a href="' + escapeText(url) +
        '" target="_blank" rel="noopener">' + escapeText(label) + '</a></li>').join("") + '</ul>' : '') + '</section>';
  }).join("");
}

function renderLesson() {
  const t = lookup.get(state.id);
  $("#lesson-header").innerHTML = '<div class="lesson-icon">' + icon(t.id, t.symbol) + '</div><div><div class="eyebrow">' +
    escapeText(t.group) + '</div><h2 tabindex="-1">' + escapeText(t.title) + '</h2></div>';
  $(".tabs").hidden = Boolean(t.chapterOverview);
  document.querySelectorAll("[data-tab]").forEach(button => {
    const active = button.dataset.tab === state.tab;
    button.setAttribute("aria-selected", active);
    button.tabIndex = active ? 0 : -1;
  });
  const lesson = $("#lesson");
  lesson.setAttribute("aria-labelledby", t.chapterOverview ? "lesson-header" : "tab-" + state.tab);

  if (state.tab === "scenario") {
    const answered = state.answer !== null;
    const practice = t.practice;
    const options = practice?.options ?? t.options;
    const correct = practice?.answers ?? [t.answer];
    const chosen = practice ? state.picks : [state.answer];
    const passes = answered && chosen.length === correct.length && chosen.every(index => correct.includes(index));
    lesson.innerHTML = '<div class="eyebrow">ORIGINAL EXAM-STYLE QUESTION</div><h3>' + escapeText(practice?.question ?? t.question) +
      '</h3>' + (practice ? '<p>Choose ' + correct.length + ' answers, then check them.</p>' : '') +
      '<div class="answers">' + options.map((option,index) =>
        '<button type="button" class="answer ' + (answered && correct.includes(index) ? "correct" : "") +
        (answered && chosen.includes(index) && !correct.includes(index) ? " incorrect" : "") + '" data-answer="' +
        index + '"' + (practice ? ' aria-pressed="' + chosen.includes(index) + '"' : '') +
        (answered ? ' aria-disabled="true"' : '') + '><b>' + String.fromCharCode(65 + index) +
        '</b><span>' + escapeText(option) + '</span></button>'
      ).join("") + '</div>' + (practice && !answered ? '<button class="primary" data-action="check" ' +
        (chosen.length === correct.length ? '' : 'disabled') + '>Check answers</button>' : '') +
      '<div id="feedback" aria-live="polite" tabindex="-1">' +
      (answered ? '<div class="callout"><strong>' + (passes ? "Correct" : "Review the correct answer") +
        '</strong><p>' + escapeText(practice?.rationale ?? t.rationale) + '</p></div><button class="secondary" data-action="retry">Try again</button>' : '') + '</div>';
    return;
  }

  if (state.tab === "flash") {
    lesson.innerHTML = '<div class="eyebrow">ACTIVE RECALL</div><div class="flash-card"><h3>' + escapeText(t.flash) +
      '</h3><div id="flash-feedback" tabindex="-1" aria-live="polite">' + (state.revealed ?
        '<p>' + escapeText(t.recall) + '</p>' : '<p>Say your answer before revealing it.</p>') + '</div></div>' +
      (state.revealed ? '<div class="flash-actions"><button class="primary" data-action="known">I knew it</button><button class="secondary" data-action="again">Review again</button></div>' :
        '<button class="primary" data-action="reveal">Reveal answer</button>') +
      '<p class="recall-status" role="status">' + (progress.flash[t.id] === "known" ? "Recall recorded." :
        progress.flash[t.id] === "again" ? "Saved for review." : "") + '</p>';
    return;
  }

  const links = relatedTo(t.id);
  const diagram = t.path ?? topicPaths[t.id];
  const courseNotes = t.chapterOverview
    ? '<ol class="chapter-outline">' + module.topics.slice(1).map(item => '<li><button type="button" data-topic="' +
      item.id + '"><span>' + escapeText(item.title) + '</span><span>' + escapeText(item.pages) + '</span></button></li>').join("") + '</ol>'
    : '<div class="exam-decision"><strong>What to choose</strong><p>' + escapeText(t.decision ?? t.summary) +
      '</p></div><h3>Why it fits</h3><p>' + escapeText(t.course ? t.explanation : t.rationale) + '</p>' +
      (t.focus ? '<details class="background"><summary>What else to watch for</summary><p>' + escapeText(t.focus) + '</p></details>' : '') +
      (t.distractor ? '<p class="exam-trap"><strong>Common distractor</strong> ' + escapeText(t.distractor) + '</p>' :
        '<details class="background"><summary>How it works</summary><p>' + escapeText(t.explanation) + '</p></details>') +
      '<div class="callout"><strong>' + (t.course ? "Spot the requirement" : "Worked example") + '</strong><p>' +
      escapeText(t.example) + '</p>' + (diagram ? flow(diagram, t.id === "subnets") : "") + '</div>';
  lesson.innerHTML = courseNotes + (!t.chapterOverview && t.details ? renderExamDetails(t.details) : '') +
    (t.pages ? '<p class="source-pages">' + courseSource + ' · pages ' + escapeText(t.pages) + '</p>' : '') +
    (links.length ? '<h3>Related topics</h3><div class="related">' +
      links.map(id => '<button type="button" data-topic="' + id + '">' + escapeText(lookup.get(id).title) + '</button>').join("") +
      '</div>' : '') + '<div class="lesson-actions">' + (t.chapterOverview ? "" : '<button class="primary" data-action="study">' +
    (progress.studied[t.id] ? "✓ Studied" : "Mark as studied") + '</button>') +
    '<a href="' + t.source + '" target="_blank" rel="noopener">AWS docs ↗</a></div>';
}

function renderProgress() {
  const topics = module.topics.filter(topic => !topic.chapterOverview);
  const learned = topics.filter(t => progress.studied[t.id]).length;
  const correct = topics.filter(t => progress.scenarios[t.id]).length;
  const recalled = topics.filter(t => progress.flash[t.id] === "known").length;
  $("#progress").innerHTML = '<span class="progress-dot"></span><span>' + learned + '/' + topics.length +
    ' studied</span><span aria-hidden="true">⌄</span>';
  $("#progress-detail").innerHTML = '<strong>' + escapeText(module.name) + ' progress</strong><span>' + learned + '/' + topics.length +
    ' topics studied</span><span>' + correct + '/' + topics.length + ' scenarios solved</span><span>' + recalled +
    '/' + topics.length + ' flash answers recalled</span>';
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey(module), JSON.stringify(progress));
  } catch {
    $("#progress-detail").setAttribute("title", "Browser storage is unavailable. Progress lasts for this session.");
  }
  renderProgress();
}

const vpcLab = {
  shoppers: { label: "Shopper visits", path: [[null,"Shopper"],["igw","Internet gateway"],["alb","Public load balancer"],["ec2","Private app"],["rds","Private database"]],
    caption: "The public load balancer receives the shopper’s HTTPS request. It forwards the request to an app instance using its private address. Only the app tier can reach the database port." },
  updates: { label: "App downloads updates", path: [["ec2","Private app"],["routes","Private route table"],["nat","Public NAT gateway"],["igw","Internet gateway"],[null,"Package repository"]],
    caption: "The app initiates an IPv4 connection. Its default route uses the public NAT gateway, which translates its source address and sends traffic out through the internet gateway." },
  invoices: { label: "App saves an invoice", path: [["ec2","Private app"],["routes","S3 prefix-list route"],["endpoints","S3 gateway endpoint"],["s3","Amazon S3"]],
    caption: "The S3 route wins over the default route. The app reaches S3 privately through its gateway endpoint without using the internet gateway or NAT gateway." },
  hybrid: { label: "App calls client inventory", path: [["ec2","Private app · 10.0.2.14"],["routes","172.16.10.0/24 route"],["vpn","Site-to-Site VPN"],[null,"Client server · 172.16.10.25"]],
    caption: "The private app uses the specific route for 172.16.10.0/24. The client network permits TCP 443 to its inventory server and routes the reply back to 10.0.0.0/16 through the tunnel." },
  dns: { label: "Resolve client hostname", path: [["ec2","Look up inventory.corp.example"],["resolver","Outbound forwarding rule"],["vpn","Private connection"],[null,"Client DNS returns 172.16.10.25"]],
    caption: "The Resolver rule forwards queries for corp.example to the client’s DNS server over the private link. After it receives the IP address, the app makes a separate HTTPS connection to the inventory server." },
  failover: { label: "Client link fails over", path: [["vpc","AWS app VPC"],["tgw","Transit gateway"],["vpn","VPN backup route"],[null,"Client network"]],
    caption: "Direct Connect normally carries the traffic. When the primary connection fails, the routing design selects the VPN path. The client’s return routing must also select a working path. Test failover and recovery on both sides." }
};
const serverlessLab = {
  checkout: { label: "Take an order", path: [["auth","Sign in"],["api","POST /orders"],["lambda","Validate and save"],["dynamodb","Store order"]],
    caption: "API Gateway checks the caller’s token and invokes Lambda. Lambda validates the order, saves it to DynamoDB, and returns the ID. The shopper can use that ID to check progress." },
  photo: { label: "Process a photo", path: [["s3","Upload source image"],["s3events","Filter object event"],["sqs","Buffer event"],["lambda","Generate thumbnail"],["s3","Save to output prefix"]],
    caption: "An upload generates a notification that goes to SQS. A worker resizes the image when capacity is available. Use a different output prefix and a source-only notification filter to avoid recursive processing." },
  invoice: { label: "Generate an invoice", path: [["dynamodb","Order stored"],["streams","Item change"],["lambda","Create PDF"],["s3","Save invoice"]],
    caption: "DynamoDB Streams gives the worker a change record after the order is saved. The worker generates the invoice asynchronously. Use the order ID as an idempotency key so retries do not create extra invoices." }
};
const vpcTopics = [...curriculum.topics, ...hybridTopics];
const serverlessPositions = {
  serverless: [380,235], api: [121,72], auth: [380,58], lambda: [635,72], fargate: [650,194],
  s3: [650,315], dynamodb: [634,432], sqs: [380,442], eventbridge: [120,432], step: [118,316], observe: [118,194]
};
const modules = [
  { root: "vpc", name: "VPC Networking", title: "VPC study map", category: "Networking & content delivery",
    intro: "Follow traffic through AWS and across a client’s on-premises network.", mapTitle: "Network overview",
    topics: vpcTopics, pins: Object.keys(overviewPositions), positions: overviewPositions, edges: extraEdges,
    labTitle: "How an online store uses a VPC", lab: vpcLab },
  { root: "serverless", name: "Serverless", title: "Serverless study map", category: "Managed applications on AWS",
    intro: "Follow an order, a file upload, or an event through managed AWS services.", mapTitle: "Serverless architecture overview",
    topics: serverlessTopics, pins: Object.keys(serverlessPositions), positions: serverlessPositions,
    edges: [["auth","api"],["api","lambda"],["lambda","fargate"],["lambda","s3"],["lambda","dynamodb"],["eventbridge","step"],["sqs","eventbridge"]],
    labTitle: "How an online store runs on serverless AWS", lab: serverlessLab },
  ...courseModules
];
const lookup = new Map(modules.flatMap(item => item.topics.map(topic => [topic.id, topic])));
const moduleByTopic = new Map(modules.flatMap(item => item.topics.map(topic => [topic.id, item])));
const chaptersByRoot = new Map(courseModules.map(item => [item.root, item]));
const themeByRoot = new Map(themes.flatMap(theme => theme.chapters.map(([slug]) => ["course-" + slug, theme])));
const resumeKey = "cloud-atlas:saa-c03:resume";
let module = modules[0];
let progress = readProgress(module);
let activeTheme = themes[0];
let lastTopic;
try {
  lastTopic = localStorage.getItem(resumeKey);
} catch {
  lastTopic = null;
}

function renderLab(mode) {
  const labModes = module.lab;
  const path = labModes[mode];
  $(".lab-modes").innerHTML = Object.entries(labModes).map(([id,item]) => '<button type="button" data-lab="' + id +
    '" aria-pressed="' + (mode === id) + '">' + item.label + '</button>').join("");
  $("#lab-diagram").innerHTML = flow(path.path);
  $("#lab-caption").textContent = path.caption;
}

function renderLessonNav() {
  const index = module.topics.findIndex(topic => topic.id === state.id);
  const chapterIndex = courseModules.indexOf(module);
  const previous = module.topics[index - 1] ?? (chapterIndex > 0 ? courseModules[chapterIndex - 1].topics.at(-1) : null);
  const next = module.topics[index + 1] ?? (chapterIndex >= 0 ? courseModules[chapterIndex + 1]?.topics[0] : null);
  const control = (topic, label, glyph) => topic ?
    '<button type="button" class="lesson-step" data-sequence="' + topic.id + '"><span class="step-arrow" aria-hidden="true">' +
    glyph + '</span><span><small>' + label + '</small><strong>' + escapeText(topic.title) + '</strong></span></button>' :
    '<span></span>';
  $("#lesson-nav").innerHTML = control(previous, "Previous", "←") +
    '<span class="lesson-position">' + (index === 0 && module.course ? "Chapter overview" : module.course
      ? index + " / " + (module.topics.length - 1) : (index + 1) + " / " + module.topics.length) +
    '</span>' + control(next, "Next", "→");
}

function focusSection(section, target) {
  $(section).scrollIntoView({ block: "start", behavior: "instant" });
  $(target).focus({ preventScroll: true });
}

function chooseTopic(id, origin) {
  if (!lookup.has(id)) return;
  const oldModule = module;
  const returning = state.view !== "lesson";
  const oldId = state.id;
  state.view = "lesson";
  if (id !== state.id || returning || origin === "init") {
    module = moduleByTopic.get(id);
    if (module.root === "vpc" && (origin === "init" || oldModule !== module || returning || origin === "nav")) {
      vpcView = id === "vpc" ? "trace" : "topics";
    }
    if (module !== oldModule) {
      progress = readProgress(module);
      $("#search").value = "";
    }
    const keepCamera = origin !== "overview" && oldModule === module && module.pins.includes(oldId) && module.pins.includes(id);
    if (!keepCamera) Object.assign(state, { zoom: 1, x: 0, y: 0 });
    Object.assign(state, { id, tab: origin === "sequence" && !lookup.get(id).chapterOverview ? state.tab : "learn",
      answer: null, picks: [], revealed: false });
    activeTheme = themeByRoot.get(module.root) ?? activeTheme;
    if (!lookup.get(id).chapterOverview) {
      lastTopic = id;
      try { localStorage.setItem(resumeKey, id); } catch { /* Resume remains available in this session. */ }
    }
    if (origin !== "init" && origin !== "hash" && location.hash !== "#" + id) {
      history.pushState(null, "", "#" + id);
    }
    renderModuleHeader();
    renderTopics();
    renderMap();
    renderLessonNav();
    renderLesson();
    renderProgress();
    if (returning || module !== oldModule) window.scrollTo({ top: 0, behavior: "instant" });
    if (module.lab && (module !== oldModule || returning || origin === "init")) renderLab(Object.keys(module.lab)[0]);
    if (origin === "map" || origin === "nav") {
      (camera.hidden || viewport.hidden ? $("#vpc-trace") : camera)
        .querySelector('[data-topic="' + id + '"]')?.focus({ preventScroll: true });
    }
    if (origin === "sequence") focusSection("#study-map", "#map-title");
    if (origin === "lesson") focusSection("#study-notes", "#lesson-header h2");
  } else if (origin === "overview") {
    Object.assign(state, { zoom: 1, x: 0, y: 0 });
    fitMap();
  }
}

function renderModuleHeader() {
  const studying = state.view === "lesson";
  if (!studying && topicBrowser.open) topicBrowser.close();
  const linksDialog = $("#links-screen dialog");
  if (state.view !== "links" && linksDialog.open) linksDialog.close();
  $("#workspace").hidden = !studying;
  $("#syllabus-screen").hidden = state.view !== "syllabus";
  $("#course-screen").hidden = state.view !== "course";
  $("#practice-screen").hidden = state.view !== "practice";
  $("#labs-screen").hidden = state.view !== "labs";
  $("#links-screen").hidden = state.view !== "links";
  $("#progress").hidden = !studying;
  $("#progress-detail").hidden = true;
  $("#progress").setAttribute("aria-expanded", "false");
  const active = studying ? (module.course ? "course" : module.root) : state.view;
  document.querySelectorAll(".module-nav a").forEach(link => {
    if (link.hash === "#" + active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const viewTitle = { course: courseTitle, syllabus: "Exam syllabus", practice: "Exam practice", labs: "Troubleshooting labs", links: "Saved links" };
  document.title = "Cloud Atlas · " + (studying ? module.title : viewTitle[state.view]);
  $("#chapter").value = module.root;
  $("#module-category").textContent = module.category;
  $("#module-title").textContent = module.title;
  $("#module-intro").textContent = module.intro;
  $(".lab").hidden = !module.lab;
  $("#lab-title").textContent = module.labTitle ?? "";
}

function renderCatalog() {
  const query = $("#catalog-search").value.trim().toLowerCase();
  const all = Object.values(categories).flat();
  let count = 0;
  $("#catalog").innerHTML = Object.entries(categories).map(([category, entries]) => {
    const matches = entries.filter(name => (name + " " + category + " " + serviceNotes[name]).toLowerCase().includes(query));
    if (!matches.length) return "";
    count += matches.length;
    return '<section class="catalog-group"><h3>' + escapeText(category) + '</h3><ul>' + matches.map(name => {
      const id = lessonsByService[name];
      return '<li><div><strong>' + escapeText(name) + '</strong><p>' + escapeText(serviceNotes[name]) + '</p></div>' +
        (id ? '<a href="#' + id + '" aria-label="Open lesson for ' + escapeText(name) + '">Lesson</a>' : "") + '</li>';
    }).join("") + '</ul></section>';
  }).join("") || '<p>No services match your search.</p>';
  $("#catalog-count").textContent = count + " of " + all.length + " listed entries";
}

function showSyllabus() {
  state.view = "syllabus";
  renderModuleHeader();
  $("#domains").innerHTML = domains.map(([title, weight, tasks], index) =>
    '<details><summary><span>' + escapeText(title) + '</span><strong>' + weight + '%</strong></summary><ol>' +
    tasks.map(([task, description, ids], taskIndex) => '<li><strong>' + (index + 1) + '.' + (taskIndex + 1) + ' ' +
      escapeText(task) + '</strong><p>' + escapeText(description) + '</p><div class="domain-links">' +
      ids.map(id => '<a href="#' + id + '">' + escapeText(lookup.get(id).title) + '</a>').join("") + '</div></li>').join("") +
    '</ol><a class="domain-source" href="' + examGuide + 'solutions-architect-associate-03-domain' + (index + 1) +
    '.html" target="_blank" rel="noopener">Official task details</a></details>'
  ).join("") + '<p><a href="' + examGuide + 'saa-03-in-scope-services.html" target="_blank" rel="noopener">Official in-scope service list</a></p>';
  $("#concept-notes").innerHTML = Object.entries(conceptNotes).map(([name, note]) =>
    '<div><dt>' + escapeText(name) + '</dt><dd>' + escapeText(note) + '</dd></div>').join("");
  renderCatalog();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function renderTheme() {
  $("#course-themes").innerHTML = themes.map(theme =>
    '<button type="button" data-theme="' + theme.id + '" aria-pressed="' + (theme === activeTheme) + '">' +
    '<span>' + escapeText(theme.title) + '</span><span>' + theme.chapters.length + '</span></button>'
  ).join("");
  $("#course-chapters").innerHTML = '<h3 id="theme-heading">' + escapeText(activeTheme.title) + '</h3><p>' +
    escapeText(activeTheme.intro) + '</p><ul class="chapter-list">' + activeTheme.chapters.map(([slug, description]) => {
      const item = chaptersByRoot.get("course-" + slug);
      return '<li><a href="#' + item.root + '"><span><strong>' + escapeText(item.name) + '</strong><span class="chapter-description">' +
        escapeText(description) + '</span></span><span class="chapter-meta">' + (item.topics.length - 1) +
        ' lessons <span aria-hidden="true">→</span></span></a></li>';
    }).join("") + '</ul>';
}

function renderCourseSearch() {
  const words = text => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const includes = (list, term) => list.some(word => word === term || (term.length > 3 && word.startsWith(term)));
  const terms = words($("#course-search").value);
  const searching = terms.length > 0;
  $("#course-browser").hidden = searching;
  $("#course-results").hidden = !searching;
  if (!searching) return;
  const preferred = lookup.get(topicStartingPoints[terms.join(" ")]);
  const titleTerms = preferred && terms.length === 1 && !words(preferred.title).includes(terms[0])
    ? words(preferred.title).filter(word => word !== "amazon" && word !== "aws") : terms;
  const matches = modules.flatMap(item => item.topics.flatMap(topic => {
    if (topic === preferred) return [];
    const names = [topic.title, ...(topic.details ?? []).map(section => section.title)].map(words);
    const text = words([item.name, topic.explanation, topic.focus, topic.decision].join(" ")).concat(names.flat());
    if (!terms.every(term => includes(text, term)) && !titleTerms.every(term => includes(text, term))) return [];
    const direct = names.some(name => terms.every(term => includes(name, term)) || titleTerms.every(term => includes(name, term)));
    return [{ topic, item, direct }];
  }));
  const list = entries => '<ul class="chapter-list">' + entries.map(({topic,item}) =>
    '<li><a href="#' + topic.id + '"><span><strong>' + escapeText(topic.title) + '</strong><span class="chapter-description">' +
    escapeText(item.name) + (topic.pages ? ' · pages ' + escapeText(topic.pages) : "") +
    '</span></span><span class="chapter-meta" aria-hidden="true">→</span></a></li>').join("") + '</ul>';
  const group = (label, entries, collapse) => entries.length ? (collapse ? '<details class="search-extra"><summary>' +
    label + ' (' + entries.length + ')</summary>' + list(entries) + '</details>' :
    '<section class="search-group"><h3>' + label + '</h3>' + list(entries) + '</section>') : "";
  $("#course-results").innerHTML = preferred || matches.length
    ? group("Start here", preferred ? [{ topic: preferred, item: moduleByTopic.get(preferred.id) }] : [], false) +
      group("Focused lessons", matches.filter(item => item.direct), false) +
      group("Also covered in", matches.filter(item => !item.direct), Boolean(preferred || matches.some(item => item.direct)))
    : '<p class="result-count">No matching chapters or lessons. Try a service name or a shorter search.</p>';
}

function showCourse() {
  state.view = "course";
  renderModuleHeader();
  const last = lookup.get(lastTopic);
  const first = courseModules[0].topics[1];
  $("#course-jump").innerHTML = '<div><span class="course-path-label">' + (last ? "LAST OPENED" : "NEW TO AWS?") +
    '</span><strong>' + escapeText(last ? last.title : "Begin with AWS foundations") + '</strong><p>' +
    (last ? escapeText(moduleByTopic.get(last.id).name) : "Learn the basics, then use Next to build on them.") +
    '</p></div><a class="primary" href="#' + (last?.id ?? first.id) + '">' + (last ? "Continue studying" : "Start guided study") +
    ' <span aria-hidden="true">→</span></a>';
  renderTheme();
  renderCourseSearch();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function readRoute(origin) {
  const hash = location.hash.slice(1);
  if (hash === "links") {
    state.view = "links";
    renderModuleHeader();
    showSavedLinks();
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (hash === "practice" || ["labs","lab-vpc","lab-s3","lab-sqs"].includes(hash)) {
    state.view = hash === "practice" ? "practice" : "labs";
    renderModuleHeader();
    if (state.view === "practice") showPractice();
    else showLab(hash);
    window.scrollTo({ top: 0, behavior: "instant" });
  } else if (hash === "syllabus") showSyllabus();
  else if (lookup.has(hash)) chooseTopic(hash, origin);
  else showCourse();
}

function selectTab(button) {
  state.tab = button.dataset.tab;
  renderLesson();
  button.focus();
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.sequence) chooseTopic(button.dataset.sequence, "sequence");
  if (button.dataset.topic) {
    if (button.closest("#camera") && suppressMapClick) return;
    const origin = button.closest("#camera") || button.closest("#vpc-trace") ? "map" : button.closest("#topics") ? "nav" : "lesson";
    if (origin === "nav") topicBrowser.close();
    chooseTopic(button.dataset.topic, origin);
  }
  if (button.dataset.tab) selectTab(button);
  if (button.dataset.lab) {
    renderLab(button.dataset.lab);
    document.querySelector('[data-lab="' + button.dataset.lab + '"]').focus({ preventScroll: true });
  }
  if (button.dataset.answer !== undefined && state.answer === null) {
    const topic = lookup.get(state.id);
    const selected = Number(button.dataset.answer);
    if (topic.practice) {
      if (state.picks.includes(selected)) state.picks = state.picks.filter(value => value !== selected);
      else if (state.picks.length < topic.practice.answers.length) state.picks.push(selected);
      else return;
      renderLesson();
      $('[data-answer="' + selected + '"]').focus({ preventScroll: true });
    } else {
      state.answer = selected;
      if (state.answer === topic.answer) progress.scenarios[state.id] = true;
      saveProgress();
      renderLesson();
      $("#feedback").focus();
    }
  }
  const action = button.dataset.action;
  if (action === "check") {
    const correct = lookup.get(state.id).practice.answers;
    if (state.picks.length !== correct.length) return;
    state.answer = true;
    if (state.picks.every(index => correct.includes(index))) progress.scenarios[state.id] = true;
    saveProgress();
    renderLesson();
    $("#feedback").focus();
  }
  if (action === "retry") {
    state.answer = null;
    state.picks = [];
    renderLesson();
    $(".answer").focus();
  }
  if (action === "study") {
    progress.studied[state.id] = !progress.studied[state.id];
    saveProgress();
    renderTopics();
    renderLesson();
    $('[data-action="study"]').focus();
  }
  if (action === "reveal") {
    state.revealed = true;
    renderLesson();
    $("#flash-feedback").focus();
  }
  if (action === "known" || action === "again") {
    progress.flash[state.id] = action;
    state.revealed = false;
    saveProgress();
    renderLesson();
    $('[data-action="reveal"]').focus();
  }
});

$(".tabs").addEventListener("keydown", event => {
  const tabs = [...document.querySelectorAll("[data-tab]")];
  const active = tabs.indexOf(event.target);
  const keys = { ArrowRight: (active+1)%tabs.length, ArrowLeft: (active+tabs.length-1)%tabs.length, Home: 0, End: tabs.length-1 };
  if (!(event.key in keys) || active < 0) return;
  event.preventDefault();
  selectTab(tabs[keys[event.key]]);
});

$("#search").addEventListener("input", renderTopics);
$("#topics").addEventListener("click", event => {
  const summary = event.target.closest("summary");
  if (summary && !$("#search").value.trim()) {
    expandedGroups.set(summary.parentElement.dataset.group, !summary.parentElement.open);
  }
});
$("#browse-topics").addEventListener("click", () => {
  $("#search").value = "";
  renderTopics();
  topicBrowser.showModal();
});
$("#chapter").innerHTML = [["Interactive deep dives", modules.filter(item => !item.course)],
  ...themes.map(theme => [theme.title, theme.chapters.map(([slug]) => chaptersByRoot.get("course-" + slug))])]
  .map(([label, items]) => '<optgroup label="' + label + '">' + items.map(item =>
    '<option value="' + item.root + '">' + escapeText(item.name) + '</option>').join("") + '</optgroup>').join("");
$("#chapter").addEventListener("change", event => chooseTopic(event.currentTarget.value, "chapter"));
$("#course-search").addEventListener("input", renderCourseSearch);
$("#course-themes").addEventListener("click", event => {
  const button = event.target.closest("[data-theme]");
  if (!button) return;
  activeTheme = themes.find(theme => theme.id === button.dataset.theme);
  renderTheme();
  $('#course-themes [data-theme="' + activeTheme.id + '"]').focus();
});
$("#catalog-search").addEventListener("input", renderCatalog);
$("#overview").addEventListener("click", () => chooseTopic(module.root, "overview"));
$("#open-notes").addEventListener("click", () => focusSection("#study-notes", "#lesson-header h2"));
$("#back-to-map").addEventListener("click", () => focusSection("#study-map", "#map-title"));
$(".map-view-switch").addEventListener("click", event => {
  const button = event.target.closest("[data-map-view]");
  if (!button) return;
  vpcView = button.dataset.mapView;
  renderMap();
});
$("#vpc-trace").addEventListener("click", event => {
  const button = event.target.closest("[data-trace]");
  if (!button) return;
  activeTrace = button.dataset.trace;
  renderVpcTrace();
  $('#vpc-trace [data-trace="' + activeTrace + '"]').focus({ preventScroll: true });
});
$("#progress").addEventListener("click", event => {
  const detail = $("#progress-detail");
  detail.hidden = !detail.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!detail.hidden));
});
function zoom(amount) {
  state.zoom = Math.min(2.4, Math.max(.75, state.zoom + amount));
  fitMap();
}
$("#zoom-in").addEventListener("click", () => zoom(.2));
$("#zoom-out").addEventListener("click", () => zoom(-.2));
$("#zoom-reset").addEventListener("click", () => {
  Object.assign(state, { zoom: 1, x: 0, y: 0 });
  fitMap();
});

let drag;
let suppressMapClick = false;
viewport.addEventListener("pointerdown", event => {
  if (event.button !== 0 || event.target.closest("button")) return;
  drag = { x: event.clientX - state.x, y: event.clientY - state.y };
  suppressMapClick = false;
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener("pointermove", event => {
  if (!drag) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  if (Math.abs(state.x - x) + Math.abs(state.y - y) > 2) suppressMapClick = true;
  state.x = x;
  state.y = y;
  fitMap();
});
function endDrag() {
  drag = null;
  setTimeout(() => { suppressMapClick = false; }, 0);
}
viewport.addEventListener("lostpointercapture", endDrag);
window.addEventListener("hashchange", () => readRoute("hash"));
new ResizeObserver(() => {
  if (viewport.hidden) return;
  if (compact !== (viewport.clientWidth < 520)) renderMap();
  else fitMap();
}).observe(viewport);

const showPractice = mountPractice($("#practice-screen"), escapeText);
const showLab = mountLabs($("#labs-screen"), escapeText);
const showSavedLinks = mountSavedLinks($("#links-screen"), escapeText);
readRoute("init");
