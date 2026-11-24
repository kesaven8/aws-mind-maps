export const addedPractice = {
  "course-scaling-1": {
    question: "A public web app must continue serving users if one Availability Zone fails, and new requests must avoid unhealthy instances. Which two actions meet these requirements?",
    options: ["Distribute the application fleet across at least two Availability Zones", "Assign a public IP to each application instance", "Use a load balancer with target health checks", "Keep all application instances in the same Availability Zone", "Use a larger instance type for the only web server"],
    answers: [0, 2],
    rationale: "Multiple Availability Zones remove dependence on one zone. Health checks let the load balancer stop routing new requests to unhealthy targets. Instance size and public IPs do not solve either requirement."
  },
  "course-s3security-1": {
    question: "A bucket must reject uploads that explicitly request an unapproved encryption method and deny calls over plaintext HTTP. Which two controls address these requirements?",
    options: ["Use a lifecycle rule to transition newly uploaded objects", "Use a bucket policy statement to reject the disallowed encryption header", "Enable static website hosting", "Use a bucket policy deny when aws:SecureTransport is false", "Enable versioning to enforce the expected encryption request headers"],
    answers: [1, 3],
    rationale: "Use separate policy conditions for the encryption request and transport. Default encryption applies at rest but does not itself reject a client’s explicitly disallowed encryption header or prohibit HTTP."
  },
  "course-vpcdeep-6": {
    question: "A private EC2 app must reach a client inventory server over an encrypted AWS Site-to-Site VPN. The route to the client exists. Which two additional checks confirm that TCP 443 can complete?",
    options: ["The client network has return routing to the AWS app subnet", "The EC2 instance has an Elastic IP", "The private subnet also routes the client CIDR to an internet gateway", "The client firewall permits the app subnet to reach inventory on TCP 443", "The inventory server is published in a public hosted zone"],
    answers: [0, 3],
    rationale: "The server must be allowed to receive the connection, and its replies need a route back to the AWS source. The private VPN path needs neither public addressing for the application nor a public DNS entry."
  },
  "course-serverdeep-1": {
    question: "An SQS-driven billing function must handle duplicate messages safely and protect a database that can only support a small number of concurrent workers. Which two actions help?",
    options: ["Increase concurrency without an upper bound", "Use an idempotency key such as the order ID", "Remove the SQS visibility timeout", "Reprocess duplicates and reconcile customer charges manually", "Configure a suitable SQS event source maximum concurrency"],
    answers: [1, 4],
    rationale: "An idempotency key protects the business operation against duplicate delivery. Event source maximum concurrency limits concurrency from that queue so the database can keep up."
  },
  "course-recovery-2": {
    question: "A migration from a self-managed database to a different database engine must minimize write downtime. The application can switch over after the target catches up. Which two steps are appropriate?",
    options: ["Convert incompatible schema objects and validate them on the target", "Share a source snapshot and expect the new engine to read it", "Use a full load followed by change data capture", "Disable all source writes for the entire migration window", "Copy only backup metadata and cut over before validation"],
    answers: [0, 2],
    rationale: "Schema conversion gives the destination compatible objects. Full load moves existing rows and change data capture keeps the target current while the source remains active before cutover."
  }
};

export const decisionDiagrams = {
  "course-iam-3": [["ec2","Application"],["auth","Temporary role credentials"],["s3","Private object access"]],
  "course-scaling-1": [[null,"Client requests"],["alb","Load balancer health checks"],["subnets","Healthy targets across AZs"]],
  "course-relational-3": [["lambda","Concurrent functions"],["rds","RDS Proxy connection pool"],["rds","Database"]],
  "course-dns-3": [["ec2","Application DNS query"],["resolver","Outbound forwarding"],["vpn","Private link"],[null,"Client DNS server"]],
  "course-classic-1": [[null,"Internet client"],["alb","Public load balancer"],["ec2","Private stateless app fleet"]],
  "course-classic-2": [["alb","Load balancer"],["ec2","Private app fleet"],["rds","Shared database"]],
  "course-edgecourse-1": [[null,"Viewer"],["edge","CloudFront"],["s3","Private S3 origin"]],
  "course-s3ops-2": [["s3","Object uploaded"],["eventbridge","Match event rule"],["lambda","Invoke selected processor"]],
  "course-messaging-2": [[null,"New order event"],["sns","Topic fan-out"],["sqs","Independent consumer queues"]],
  "course-serverdeep-4": [["lambda","VPC-attached function"],["rds","RDS Proxy"],["rds","Private database"]],
  "course-serverarch-1": [["auth","Check identity and ownership"],["api","Return scoped upload permission"],["s3","Client uploads file directly"]],
  "course-analytics-5": [["kinesis","Ingest source events"],["kinesis","Process windows in Flink"],["s3","Write processed data"]],
  "course-monitoring-3": [[null,"AWS API call"],["observe","CloudTrail audit event"],["eventbridge","Rule sends matching event"]],
  "course-security-5": [[null,"HTTP request"],["edge","CloudFront with AWS WAF"],["alb","Protected application origin"]],
  "course-vpcdeep-6": [["ec2","Private AWS app"],["routes","Client CIDR route"],["vpn","Site-to-Site IPsec tunnel"],[null,"Client inventory server"]],
  "course-vpcdeep-7": [[null,"Client network"],["vpn","VPN attachment"],["tgw","Transit Gateway route tables"],["vpc","Authorized VPC attachments"]],
  "course-recovery-2": [[null,"Source database"],["rds","Full load and change capture"],["rds","Validate target and cut over"]]
};

export const focusNotes = {
  "course-ec2plus-1": "An Elastic IP is regional. Look for questions that distinguish a persistent address from a private address, a DNS name, or an IP tied to a replacement instance.",
  "course-blockfile-1": "Snapshot Archive trades faster availability for cheaper long-term retention. Recycle Bin can recover eligible deleted snapshots within its configured retention. Fast Snapshot Restore addresses initialization latency in selected AZs.",
  "course-relational-2": "Aurora’s writer and reader endpoints serve different traffic. A custom endpoint can select a subset of instances. Aurora ML integrations and Babelfish are compatibility decisions, not default requirements.",
  "course-dns-2": "Simple routing generally returns records without making health decisions for them. Multivalue routing can return several healthy answers; it does not replace an application load balancer.",
  "course-s3storage-3": "S3 Express One Zone uses directory buckets for low-latency access within one Availability Zone. One Zone resilience is a separate tradeoff from the retrieval tiers of S3 Glacier.",
  "course-s3security-1": "SSE-KMS invokes KMS and needs the necessary key permissions. S3 Bucket Keys can reduce KMS request costs for suitable SSE-KMS workloads.",
  "course-edgecourse-1": "Geo restriction controls eligible locations, invalidation clears cached objects before expiry, and origin access controls whether a viewer can skip the distribution and fetch directly.",
  "course-messaging-1": "Set the visibility timeout based on the worker’s processing time and allow for retries. A visibility timeout is different from a delay queue that hides newly enqueued messages.",
  "course-containers-2": "A service needs a stable orchestration target and appropriate load balancer registration. Shared NFS files and S3-backed file integrations have different behavior and availability requirements.",
  "course-serverdeep-7": "Private REST APIs use an interface VPC endpoint and access policies. A direct integration can publish to a supported AWS service without an extra Lambda function.",
  "course-monitoring-2": "CloudWatch alarms react to thresholds. EventBridge rules react to matched events. A CloudTrail event can supply the event, and a CloudWatch alarm can be another event source.",
  "course-vpcdeep-2": "A regional NAT gateway can expand across active AZs. A traditional zonal design often uses one NAT gateway per active AZ and routes within each AZ.",
  "course-vpcdeep-6": "VPN CloudHub is a hub-and-spoke VPN pattern for multiple client sites. Plan unique site prefixes and supported BGP routing where sites must communicate through the hub.",
  "course-vpcdeep-8": "Native IPv6 outbound access uses an IPv6 route. Reaching an IPv4-only service from an IPv6-only workload is a separate translation problem.",
  "course-recovery-3": "Review restore testing and account or Region isolation for a backup plan. Vault Lock protects retained backups; a snapshot alone does not prove the workload can be restored within its RTO."
};
