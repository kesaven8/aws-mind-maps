# Cloud Atlas

Cloud Atlas is my personal mind map for studying for and passing the AWS Certified Solutions Architect – Associate (SAA-C03) exam. It runs in the browser and offers guided VPC networking and Serverless modules and a searchable syllabus with the four exam domains and AWS’s listed in-scope services. The syllabus includes short study notes and opens a full lesson where one is available.

The course map adds 30 chapters with 115 original, exam-focused lessons cross-referenced to pages 1–879 of the supplied v49 course deck. Lesson pages cite the ranges for review and link to AWS documentation. The slide deck and its images are kept outside the site.

Search the Course Map for KMS rotation, Object Lock, cross-account S3, Active Directory, VPC sharing, Lambda cold starts, Lambda layers, Lambda proxy, RDS Proxy, or pilot light. These lessons include step-by-step diagrams and links to the relevant AWS documentation.

Exam practice offers 20-question mixed diagnostics, an optional 40-minute timer, explanation of each answer choice, and a review queue by exam task. First-attempt history and active sessions are saved in the browser. The VPC, S3, and SQS troubleshooting labs simulate configuration changes locally.

## Website preview

![Serverless study map showing how AWS Lambda, API Gateway, S3, SQS, and other services fit into a managed application](docs/screenshots/serverless.png)

| Course map | VPC networking | Exam practice |
| --- | --- | --- |
| [![Course map with guided study, topic categories, and lesson search](docs/screenshots/course-map.png)](docs/screenshots/course-map.png) | [![VPC walkthrough tracing an HTTPS request through a public load balancer to a private app and database](docs/screenshots/vpc-networking.png)](docs/screenshots/vpc-networking.png) | [![Exam practice dashboard with a mixed diagnostic, review queue, and performance by domain](docs/screenshots/exam-practice.png)](docs/screenshots/exam-practice.png) |

## Run locally

### Docker Compose

With Docker Desktop running in Linux container mode, run this from the project folder.

```powershell
docker compose up --build -d
```

Open [Cloud Atlas](http://localhost:8080/). Compose builds the `cloud-atlas:local` image and binds it to localhost. To use another port, set `$env:CLOUD_ATLAS_PORT = "8081"` in PowerShell before starting Compose. Run `docker compose down` to stop the container.

Progress stays in the browser. Open the same hostname and port each time to keep using that browser’s saved progress.

### Python preview

From this directory, run `python -m http.server 8000` and visit [the local app](http://localhost:8000). The app uses native browser modules and requires no dependency installation or build step.

## Publish on GitHub Pages

Push the app files to the target repository. Under **Settings → Pages**, choose **Deploy from a branch** and select `main` and `/ (root)`. Asset links are relative, so the app works under a repository path. GitHub needs a source branch before Pages can publish the site.

## Add study content

`content.js`, `hybrid.js`, and `serverless.js` define lessons. Each topic includes an explanation, worked example, original scenario, flash quiz, AWS documentation link and related topic IDs. `app.js` defines module maps and worked traffic paths. `syllabus.js` records the exam domains, task summaries, and in-scope service entries, with links to available lessons. Keep topic IDs stable for shared links and browser progress.

`course-sections-a.js` through `course-sections-c.js` hold the lesson ranges, decisions, and explanations. `course.js` builds the chapter maps. `course-practice.js` contains selected multiple-response questions, supplemental notes, and worked diagrams.

`practice-questions-a.js` and `practice-questions-b.js` hold the independent diagnostic bank. `practice-data.js` composes mixed sets and schedules review. `labs.js` implements exercises and `vpc-traces.js` describes the directed paths on the VPC map.

Progress and quiz results are stored in the learner’s browser. The sample architecture is illustrative and creates no AWS resources.

## Sources and assets

- [AWS Certified Solutions Architect – Associate exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03.html)
- [Amazon VPC User Guide](https://docs.aws.amazon.com/vpc/latest/userguide/)
- [Choosing an AWS serverless service](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-serverless-service.html)
- [AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), July 2026 release. Selected, unmodified assets appear in the study diagrams. AWS retains its rights in these assets.
