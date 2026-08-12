import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const EVENT_ID = "95fceff3-0f8f-463d-8515-fcedcf865550";
const EVENT_URL = `https://tryout.pahamify.com/event/${EVENT_ID}#`;
const API_URL = "https://api-jarvis.pahamify.com/exam/graphql";
const ROOT = path.resolve(import.meta.dirname, "..");
const SESSION_DIR = path.join(ROOT, "session", "pahamify-event-95fceff3");
const WORK_DIR = path.join(ROOT, "working", "pahamify_event_95fceff3");
const PROGRESS_PATH = path.join(SESSION_DIR, "scrape-status.json");

await fs.mkdir(WORK_DIR, { recursive: true });

async function writeProgress(status, extra = {}) {
  await fs.writeFile(
    PROGRESS_PATH,
    JSON.stringify({ status, updatedAt: new Date().toISOString(), ...extra }, null, 2),
    "utf8",
  );
}

function parseMaybeJson(value, fallback) {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function decodeEntities(value) {
  const entities = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    ndash: "–",
    mdash: "—",
    hellip: "…",
    rsquo: "’",
    lsquo: "‘",
    rdquo: "”",
    ldquo: "“",
  };
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (full, name) => entities[name.toLowerCase()] ?? full);
}

function extractMedia(html) {
  const result = [];
  const regex = /<(?:img|audio|source)[^>]+(?:src|href)=["']([^"']+)["']/gi;
  for (const match of String(html ?? "").matchAll(regex)) result.push(match[1]);
  return result;
}

function htmlToText(html) {
  let value = String(html ?? "");
  value = value.replace(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi, "\n[GAMBAR: $1]\n");
  value = value.replace(/<(?:audio|source)[^>]+src=["']([^"']+)["'][^>]*>/gi, "\n[AUDIO: $1]\n");
  value = value.replace(/<\s*br\s*\/?\s*>/gi, "\n");
  value = value.replace(/<\/(?:p|div|li|tr|h[1-6])\s*>/gi, "\n");
  value = value.replace(/<li[^>]*>/gi, "• ");
  value = value.replace(/<[^>]+>/g, "");
  value = decodeEntities(value);
  return value
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function flattenContent(value) {
  if (Array.isArray(value)) return value.map(flattenContent).filter(Boolean).join("\n");
  if (value && typeof value === "object") return JSON.stringify(value);
  return htmlToText(value);
}

function normalizeChoices(value) {
  if (!Array.isArray(value)) return [];
  return value.map((choice) => flattenContent(choice));
}

function extractEventFromNetwork(ndjson) {
  for (const line of ndjson.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const record = JSON.parse(line);
    if (!String(record.requestPostData ?? "").includes("getEventById")) continue;
    const response = JSON.parse(record.body);
    if (response?.data?.item?.EventId === EVENT_ID) return response.data.item;
  }
  throw new Error("Event payload was not found in the inspected network log");
}

await writeProgress("connecting");
const browser = await chromium.connectOverCDP("http://127.0.0.1:9223");
const context = browser.contexts()[0];
let page = context.pages().find((item) => item.url().includes("tryout.pahamify.com"));
if (!page) page = await context.newPage();

if (!page.url().includes("/question/")) {
  await page.goto(EVENT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
  await page.waitForTimeout(5_000);
  await page.locator(".module-item .base-card-wrapper").first().click({ timeout: 30_000 });
  await page.waitForURL(/\/question\//, { timeout: 60_000 });
}

await writeProgress("capturing_authenticated_request");
let resolveHeaders;
const headersPromise = new Promise((resolve) => {
  resolveHeaders = resolve;
});
const requestListener = async (request) => {
  if (request.url() !== API_URL) return;
  if (!String(request.postData() ?? "").includes("getQuestionDetail")) return;
  resolveHeaders(await request.allHeaders());
};
page.on("request", requestListener);
await page.reload({ waitUntil: "domcontentloaded", timeout: 120_000 });
const capturedHeaders = await Promise.race([
  headersPromise,
  new Promise((_, reject) => setTimeout(() => reject(new Error("Authenticated request was not captured")), 30_000)),
]);
page.off("request", requestListener);

await page.goto(EVENT_URL, { waitUntil: "domcontentloaded", timeout: 120_000 });
await page.waitForTimeout(2_000);

const requestHeaders = {};
for (const [name, value] of Object.entries(capturedHeaders)) {
  const key = name.toLowerCase();
  if (["authorization", "content-type", "accept", "x-api-key", "x-client-version"].includes(key)) {
    requestHeaders[key] = value;
  }
}
requestHeaders["content-type"] = "application/json";
requestHeaders.accept = "application/json";

if (!requestHeaders.authorization) {
  const cookies = await context.cookies("https://tryout.pahamify.com");
  const vuexCookie = cookies.find((cookie) => cookie.name === "vuex");
  if (!vuexCookie) throw new Error("Pahamify authentication cookie was not found");
  const state = JSON.parse(decodeURIComponent(vuexCookie.value));
  requestHeaders.authorization = state.auth.token;
}

const networkText = await fs.readFile(path.join(SESSION_DIR, "network-event.ndjson"), "utf8");
const event = extractEventFromNetwork(networkText);
const tryout = event.Tryouts[0];
const sessionSettings = parseMaybeJson(tryout.SettingSession, []);
const mandatoryCount = Number.parseInt(sessionSettings[0]?.SessionModuleCount ?? "3", 10);

const modules = tryout.Modules.map((module, index) => ({
  moduleId: module.ModuleId,
  moduleName: module.ModuleName,
  subject: module.ModuleName.replace(/^.*?\s+-\s+/, ""),
  category: index < mandatoryCount ? "Wajib" : "Pilihan",
  durationSeconds: module.Duration,
  questionIds: module.Questions
    .slice()
    .sort((a, b) => a.Order - b.Order)
    .map((question) => question.QuestionTestId),
}));

const queue = modules.flatMap((module) =>
  module.questionIds.map((questionId, index) => ({ ...module, questionId, questionNumber: index + 1 })),
);

const query = `
  query ($questionId: String!) {
    item: getQuestionDetail(qid: $questionId) {
      Section
      QuestionContent
      ChoiceArray
      QuestionTestId
      Meta
      Type
    }
  }
`;

const results = new Array(queue.length);
let completed = 0;
let failed = 0;

async function fetchQuestion(task, index) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await context.request.post(API_URL, {
        headers: requestHeaders,
        data: { query, variables: { questionId: task.questionId } },
        timeout: 60_000,
      });
      const text = await response.text();
      const payload = JSON.parse(text);
      if (!response.ok() || payload.errors || !payload?.data?.item) {
        throw new Error(`HTTP ${response.status()}: ${text.slice(0, 500)}`);
      }

      const item = payload.data.item;
      const questionParts = parseMaybeJson(item.QuestionContent, [item.QuestionContent]);
      const choiceRaw = parseMaybeJson(item.ChoiceArray, []);
      const meta = parseMaybeJson(item.Meta, {});
      const questionHtml = Array.isArray(questionParts)
        ? questionParts.map((part) => String(part ?? "")).join("\n")
        : String(questionParts ?? "");
      const choiceHtmlParts = Array.isArray(choiceRaw) ? choiceRaw : [];
      const mediaUrls = [
        ...extractMedia(questionHtml),
        ...choiceHtmlParts.flatMap((choice) => extractMedia(JSON.stringify(choice))),
      ];
      if (meta.AudioFileUrl) mediaUrls.push(meta.AudioFileUrl);

      results[index] = {
        eventId: EVENT_ID,
        eventName: event.EventName,
        eventYear: event.Year,
        resultReady: Boolean(event.IsResultReady),
        tryoutId: tryout.TryoutId,
        moduleId: task.moduleId,
        moduleName: task.moduleName,
        subject: task.subject,
        category: task.category,
        durationMinutes: Math.round(task.durationSeconds / 60),
        questionNumber: task.questionNumber,
        questionId: item.QuestionTestId,
        section: item.Section,
        type: item.Type,
        questionText: flattenContent(questionParts),
        questionHtml,
        choices: normalizeChoices(choiceRaw),
        choicesRawJson: JSON.stringify(choiceRaw),
        metaJson: JSON.stringify(meta),
        mediaUrls: [...new Set(mediaUrls)].join("\n"),
        audioUrl: meta.AudioFileUrl ?? "",
        answer: "",
        answerStatus: event.IsResultReady
          ? "Tidak dikembalikan oleh endpoint soal"
          : "Belum tersedia — hasil tryout belum dirilis",
        solution: "",
        sourceUrl: EVENT_URL,
      };
      completed += 1;
      if (completed % 25 === 0 || completed === queue.length) {
        console.log(`PROGRESS ${completed}/${queue.length}`);
        await writeProgress("scraping", { completed, total: queue.length, failed });
      }
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }

  failed += 1;
  completed += 1;
  results[index] = {
    ...task,
    eventId: EVENT_ID,
    eventName: event.EventName,
    eventYear: event.Year,
    resultReady: Boolean(event.IsResultReady),
    tryoutId: tryout.TryoutId,
    questionText: "",
    questionHtml: "",
    choices: [],
    choicesRawJson: "[]",
    metaJson: "{}",
    mediaUrls: "",
    audioUrl: "",
    answer: "",
    answerStatus: "Gagal mengambil soal",
    solution: "",
    sourceUrl: EVENT_URL,
    error: String(lastError?.message ?? lastError),
  };
}

await writeProgress("scraping", { completed: 0, total: queue.length, failed: 0 });
let nextIndex = 0;
const workers = Array.from({ length: 4 }, async () => {
  while (true) {
    const index = nextIndex;
    nextIndex += 1;
    if (index >= queue.length) break;
    await fetchQuestion(queue[index], index);
    await new Promise((resolve) => setTimeout(resolve, 125));
  }
});
await Promise.all(workers);

const output = {
  scrapedAt: new Date().toISOString(),
  event: {
    eventId: event.EventId,
    eventName: event.EventName,
    eventType: event.EventType,
    year: event.Year,
    isResultReady: Boolean(event.IsResultReady),
    tryoutId: tryout.TryoutId,
    fromDate: tryout.FromDate,
    toDate: tryout.ToDate,
    sessions: sessionSettings,
    sourceUrl: EVENT_URL,
  },
  modules,
  questions: results,
};

await fs.writeFile(path.join(WORK_DIR, "scraped_questions.json"), JSON.stringify(output, null, 2), "utf8");
await writeProgress(failed ? "completed_with_errors" : "completed", {
  completed,
  total: queue.length,
  failed,
  output: path.join(WORK_DIR, "scraped_questions.json"),
});
console.log(JSON.stringify({ completed, total: queue.length, failed }, null, 2));
process.exit(failed ? 4 : 0);

