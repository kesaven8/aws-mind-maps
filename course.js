import { sectionsA } from "./course-sections-a.js";
import { sectionsB } from "./course-sections-b.js";
import { sectionsC } from "./course-sections-c.js";
import { addedPractice, decisionDiagrams, focusNotes } from "./course-practice.js";
import { examDetails } from "./course-exam-details.js";

export const courseTitle = "SAA-C03 course map";
export const courseSource = "Course slides v49";
export const courseChapters = [];

for (const line of (sectionsA + sectionsB + sectionsC).trim().split("\n")) {
  if (!line.trim()) continue;
  if (line.startsWith("@")) {
    const [slug, name, pages, doc] = line.slice(1).split("|");
    courseChapters.push({ root: "course-" + slug, name, pages,
      source: "https://docs.aws.amazon.com/" + doc, topics: [] });
  } else {
    const chapter = courseChapters.at(-1);
    const [pages, title, prompt, decision, distractor, explanation] = line.split("|");
    const id = chapter.root + "-" + (chapter.topics.length + 1);
    chapter.topics.push({ id, title, pages, prompt, decision, distractor, explanation });
  }
}

const linkPairs = [
  ["course-iam-3", "auth"], ["course-ec2-3", "sg"], ["course-scaling-2", "igw"],
  ["course-relational-2", "aurora"], ["course-dns-3", "resolver"], ["course-dns-3", "course-vpcdeep-6"],
  ["course-s3storage-1", "s3"], ["course-s3storage-2", "s3protect"], ["course-s3ops-2", "s3events"],
  ["course-edgecourse-1", "edge"], ["course-messaging-1", "sqs"], ["course-messaging-2", "sns"],
  ["course-messaging-3", "kinesis"], ["course-containers-1", "fargate"], ["course-serverdeep-1", "lambda"],
  ["course-serverdeep-5", "dynamodb"], ["course-serverdeep-6", "streams"], ["course-serverdeep-7", "step"],
  ["course-serverdeep-7", "api"], ["course-serverarch-2", "serverless"], ["course-analytics-1", "analytics"],
  ["course-monitoring-4", "observe"], ["course-vpcdeep-1", "routes"], ["course-vpcdeep-2", "nat"],
  ["course-vpcdeep-3", "nacl"], ["course-vpcdeep-4", "endpoints"], ["course-vpcdeep-6", "vpn"],
  ["course-vpcdeep-6", "dx"], ["course-vpcdeep-6", "resolver"], ["course-vpcdeep-7", "tgw"],
  ["course-vpcdeep-9", "vpc"], ["course-patterns-1", "eventbridge"], ["course-operations-1", "sam"],
  ["course-recovery-1", "course-wellarchitected-1"], ["course-blockfile-4", "course-classic-3"],
  ["course-relational-3", "course-serverdeep-4"], ["course-serverdeep-8", "auth"],
  ["course-iam-3", "course-identity-2"], ["course-identity-2", "course-s3security-1"],
  ["course-identity-2", "course-security-1"], ["s3protect", "course-s3security-3"],
  ["course-identity-3", "course-vpcdeep-6"], ["vpc", "course-vpcdeep-4"],
  ["lambda", "course-serverdeep-2"], ["api", "course-serverdeep-4"],
  ["course-serverdeep-4", "course-serverdeep-7"]
];

export function courseLinks(id) {
  return linkPairs.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : []);
}

const overviewPositions = [[390,55],[635,80],[645,195],[645,310],[626,423],
  [390,445],[128,423],[111,310],[111,195],[128,80]];

export const courseModules = courseChapters.map(chapter => {
  const start = chapter.topics[0];
  const entries = chapter.topics.map((row, index, rows) => {
    const alternatives = rows.filter(other => other !== row).map(other => other.distractor);
    const options = [row.decision, row.distractor, ...alternatives.slice(0, 2)];
    const shift = (index + Number(row.pages.split("-")[0])) % options.length;
    const randomized = options.slice(shift).concat(options.slice(0, shift));
    const related = [chapter.root, ...rows.filter((_, i) => Math.abs(i - index) === 1).map(item => item.id)];
    return {
      id: row.id, title: row.title, group: "Chapter lessons", subtitle: "Slides " + row.pages,
      symbol: "◇", pages: row.pages, course: true, summary: row.decision, explanation: row.explanation,
      decision: row.decision, distractor: row.distractor, example: row.prompt,
      question: row.prompt + " Which choice best meets the requirements?",
      options: randomized, answer: randomized.indexOf(row.decision), rationale: row.explanation,
      flash: row.prompt + " What would you choose, and why?", recall: row.decision + ". " + row.explanation,
      source: chapter.source, related, path: decisionDiagrams[row.id], focus: focusNotes[row.id],
      practice: addedPractice[row.id], details: examDetails[row.id]
    };
  });
  const root = {
    ...entries[0], id: chapter.root, title: chapter.name, group: "Chapter overview",
    subtitle: "Slides " + chapter.pages, pages: chapter.pages,
    summary: start.decision, related: entries.map(item => item.id), chapterOverview: true
  };
  const positions = { [chapter.root]: [380, 236] };
  entries.forEach((topic, index) => {
    positions[topic.id] = overviewPositions[Math.floor(index * overviewPositions.length / entries.length)];
  });
  return {
    ...chapter, title: chapter.name, category: "Course slides · " + chapter.pages,
    intro: "Work through the decisions in this chapter, or jump to a topic on the map.",
    mapTitle: "Chapter map", topics: [root, ...entries], pins: Object.keys(positions),
    positions, edges: [], course: true
  };
});
