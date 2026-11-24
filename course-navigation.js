export const themes = [
  { id: "basics", title: "AWS basics", intro: "Start with how AWS is organized and how people and workloads get access.", chapters: [
    ["start", "Understand Regions, Availability Zones, and how AWS capacity works."],
    ["iam", "Choose between users, roles, temporary credentials, and permission policies."]
  ] },
  { id: "compute", title: "Compute & scaling", intro: "Choose how applications run, handle more traffic, and survive failures.", chapters: [
    ["ec2", "Choose instances, access settings, purchasing options, and capacity."],
    ["ec2plus", "Understand IP addresses, placement groups, network interfaces, and hibernation."],
    ["scaling", "Compare load balancers, health checks, and Auto Scaling policies."],
    ["containers", "Decide when to use ECS, EKS, ECR, or Fargate."],
    ["classic", "Build a resilient web tier, share sessions, and plan deployments."]
  ] },
  { id: "networking", title: "Networking & delivery", intro: "Trace traffic from the user through AWS and into a client’s network.", chapters: [
    ["dns", "Choose DNS records, routing policies, health checks, and private DNS."],
    ["edgecourse", "Compare edge caching with global traffic acceleration."],
    ["vpcdeep", "Design subnets, private routing, VPNs, Direct Connect, and hybrid DNS."]
  ] },
  { id: "data", title: "Storage & databases", intro: "Match the storage or database to the workload’s access pattern, recovery needs, and cost.", chapters: [
    ["blockfile", "Choose instance storage, EBS block volumes, or shared EFS files."],
    ["s3storage", "Get comfortable with buckets, objects, replication, and storage classes."],
    ["s3ops", "Work through lifecycle rules, events, performance, and usage visibility."],
    ["s3security", "Choose encryption, retention, and private access controls for S3."],
    ["storageplus", "Compare FSx, Storage Gateway, Transfer Family, and DataSync."],
    ["relational", "Distinguish failover, read scaling, connection pooling, and caching."],
    ["databases", "Compare relational, key-value, document, graph, and time-series workloads."]
  ] },
  { id: "serverless", title: "Serverless & messaging", intro: "Follow an API request or event through managed AWS services.", chapters: [
    ["messaging", "Choose a queue, fan-out topic, replayable stream, or message broker."],
    ["serverdeep", "Understand Lambda, DynamoDB, API Gateway, Step Functions, and Cognito."],
    ["serverarch", "Apply serverless patterns to uploads, web delivery, and microservices."]
  ] },
  { id: "security", title: "Security & operations", intro: "Protect workloads, give teams the right access, and find out what happened.", chapters: [
    ["identity", "Apply account guardrails and federated workforce access."],
    ["security", "Compare KMS, Secrets Manager, WAF, Shield, and security findings."],
    ["monitoring", "Distinguish metrics, logs, audit events, and configuration findings."],
    ["operations", "Automate repeatable deployments and monitor spending."]
  ] },
  { id: "analytics", title: "Analytics & machine learning", intro: "Recognize which managed service fits a data pipeline or ML problem.", chapters: [
    ["analytics", "Compare Athena, Redshift, Glue, Lake Formation, and streaming tools."],
    ["ml", "Choose managed services for documents, speech, images, and custom models."]
  ] },
  { id: "practice", title: "Recovery & exam practice", intro: "Practice tradeoffs that combine several services or exam requirements.", chapters: [
    ["recovery", "Compare recovery targets, migration options, and backup controls."],
    ["patterns", "Practice cross-service decisions for events, caching, and resilience."],
    ["wellarchitected", "Review design tradeoffs using AWS Well-Architected."],
    ["exam", "Practice reading constraints, eliminating choices, and managing exam time."]
  ] }
];

export const topicStartingPoints = {
  dynamodb: "dynamodb", ddb: "dynamodb", s3: "s3", lambda: "lambda", vpc: "vpc",
  vpn: "vpn", "site to site vpn": "vpn", "client vpn": "clientvpn",
  "direct connect": "dx", sqs: "sqs", sns: "sns", iam: "course-iam",
  kms: "course-security-1", cloudfront: "course-edgecourse-1", ec2: "course-ec2",
  "kms rotation": "course-security-1", "object lock": "course-s3security-3",
  "cross account s3": "course-identity-2", "assume role": "course-identity-2",
  "active directory": "course-identity-3", "ad connector": "course-identity-3",
  "vpc sharing": "course-vpcdeep-4", "aws ram": "course-vpcdeep-4",
  "lambda layers": "course-serverdeep-2", "lambda cold starts": "course-serverdeep-2",
  "lambda proxy": "course-serverdeep-7", "rds proxy": "course-serverdeep-4",
  "pilot light": "course-recovery-1", "warm standby": "course-recovery-1",
  "backup and restore": "course-recovery-1", "multi site": "course-recovery-1", multisite: "course-recovery-1",
  "shared responsibility": "course-start-1", rpo: "course-recovery-1", rto: "course-recovery-1"
};
