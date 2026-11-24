const docs = "https://docs.aws.amazon.com/";

export const examDetails = {
  "course-security-1": [{
    title: "KMS rotation and older ciphertext",
    paragraphs: [
      "With automatic or on-demand rotation, the key ID, ARN, and policy stay the same. KMS uses the newest key material for new cryptographic operations and selects the matching historical material for decryption. With S3 envelope encryption, the KMS key protects data keys and the data keys encrypt the objects. Rotation leaves existing ciphertext and encrypted data keys in place.",
      "Manual rotation creates a replacement KMS key and repoints a customer alias or updates the application to use the new key. Resources configured with the old key ARN still target the old key. Keep the old key usable for older ciphertext until the data has been migrated or retired."
    ],
    diagrams: [
      ["Before rotation", [["auth", "One KMS key ARN · material v1"], ["s3", "Object A · data key wrapped by v1"]]],
      ["After rotation", [["auth", "Same KMS key ARN · v2 is current"], ["s3", "New data keys use v2 · object A still decrypts with v1"]]]
    ],
    table: [
      ["Mechanism", "Exam cue"],
      ["Automatic", "Symmetric customer managed keys with AWS-generated material support a schedule of 90 to 2,560 days. The default is 365 days when enabled without a period. AWS managed keys rotate annually on their own schedule."],
      ["On demand", "Rotate an eligible symmetric customer managed key immediately. AWS-generated material is supported. Imported material is supported after importing new material for the rotation."],
      ["Manual", "Replace keys when in-place rotation is unavailable, such as asymmetric keys, HMAC keys, or keys in custom key stores."]
    ],
    sources: [
      ["AWS KMS key rotation", docs + "kms/latest/developerguide/rotate-keys.html"],
      ["Automatic rotation periods", docs + "kms/latest/APIReference/API_EnableKeyRotation.html"]
    ]
  }],
  "course-s3security-3": [{
    title: "S3 Object Lock retention modes and legal holds",
    paragraphs: [
      "Object Lock gives a write-once, read-many (WORM) guarantee for protected versions in a versioned general purpose bucket. Enable it on a new or existing bucket. Once enabled, Object Lock stays enabled and versioning stays on. Bucket defaults apply to new versions unless the request supplies its own retention settings.",
      "A legal hold and retention can both apply to a version. Removing the hold leaves any active retention in force. Bypassing governance leaves an active legal hold in force. For event-driven retention, S3 can start a fixed retention window when an event hold is released."
    ],
    table: [
      ["Protection", "How long", "Who can change it"],
      ["Governance mode", "Until the retention date", "A principal with the underlying action permission and s3:BypassGovernanceRetention can bypass it with x-amz-bypass-governance-retention:true."],
      ["Compliance mode", "Until the retention date", "Even the account root user cannot delete the protected version or shorten its retention. Authorized users can extend it."],
      ["Legal hold", "Until explicitly removed", "A principal with s3:PutObjectLegalHold can set or remove it. Use it when the release date is unknown."]
    ],
    diagrams: [
      ["Overwrite the same key", [["s3", "invoice.pdf v1 is locked"], ["s3", "PUT creates v2"], ["s3", "v1 remains locked"]]],
      ["Delete without a version ID", [["s3", "invoice.pdf has a protected version"], ["s3", "DELETE adds a delete marker"], ["s3", "Protected version remains in version history"]]]
    ],
    sources: [["S3 Object Lock modes and delete behavior", docs + "AmazonS3/latest/userguide/object-lock.html"]]
  }],
  "course-identity-2": [{
    title: "Account A reads a private bucket in Account B",
    paragraphs: [
      "In this example, Account A (111111111111) runs an application as AppRole. Account B (222222222222) owns the bucket example-b-reports. B creates ReadReportsRole. Its trust policy determines who can assume the role. Its permissions policy determines what the resulting role session can do.",
      "The app uses its existing workload credentials to call STS AssumeRole with the ARN of B’s role. STS returns an access key, secret access key, and session token with an expiration. The app signs GetObject with those temporary credentials. S3 sees a role session in B. For a bucket and objects owned by B, the role’s S3 allow is generally sufficient unless a policy denies or restricts the request."
    ],
    diagrams: [["Assume a role in the bucket owner’s account", [["ec2", "Account A · AppRole"], ["auth", "STS checks A’s allow and B’s trust"], ["auth", "Temporary ReadReportsRole session in B"], ["s3", "GetObject from B’s reports prefix"]]]],
    sources: [["IAM cross-account role walkthrough", docs + "IAM/latest/UserGuide/tutorial_cross-account-with-roles.html"]]
  }, {
    title: "Account A policy attached to AppRole",
    paragraphs: ["Allow only the target role. AppRole itself gets its initial credentials through its own service trust, such as ec2.amazonaws.com for an EC2 role attached through an instance profile."],
    code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "sts:AssumeRole",
    "Resource": "arn:aws:iam::222222222222:role/ReadReportsRole"
  }]
}`
  }, {
    title: "Account B trust policy for ReadReportsRole",
    paragraphs: ["Trust the specific workload role in A as the principal."],
    code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {"AWS": "arn:aws:iam::111111111111:role/AppRole"},
    "Action": "sts:AssumeRole"
  }]
}`
  }, {
    title: "Account B permissions policy for ReadReportsRole",
    paragraphs: ["Grant GetObject on object ARNs. Add ListBucket only if the application needs to discover keys. ListBucket uses the bucket ARN and can be scoped with an s3:prefix condition."],
    code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::example-b-reports/reports/*"
  }]
}`
  }, {
    title: "Direct bucket access and SSE-KMS",
    paragraphs: [
      "With direct access, the app keeps its Account A identity. A’s identity policy and B’s bucket policy both allow the S3 operation for AppRole. This approach skips STS role switching. S3 access is an IAM and resource policy decision. The app still needs a network path to the S3 endpoint, such as an S3 gateway endpoint for private subnets. An applicable endpoint policy or explicit deny can block access.",
      "For an SSE-KMS GetObject, authorize kms:Decrypt on the key for the principal actually making the call. With a customer managed key in B and a B role session, the key policy can allow the role directly or delegate to B’s IAM policies. For direct access by AppRole in A, use a customer managed key and allow the role through both B’s key policy and A’s IAM policy. The AWS managed aws/s3 key cannot be shared with A’s principal. Writing with SSE-KMS requires kms:GenerateDataKey, and multipart uploads also require kms:Decrypt."
    ],
    diagrams: [["Keep Account A credentials", [["ec2", "A · AppRole has an S3 allow"], ["s3", "B · bucket policy allows AppRole"], ["auth", "SSE-KMS only · KMS also checks key access"]]]],
    sources: [
      ["Amazon S3 SSE-KMS permissions", docs + "AmazonS3/latest/userguide/UsingKMSEncryption.html"],
      ["Cross-account KMS key policies", docs + "kms/latest/developerguide/key-policy-modifying-external-accounts.html"]
    ]
  }],
  "course-identity-3": [{
    title: "Use on-premises Microsoft Active Directory with AWS",
    paragraphs: [
      "Start with network reachability. Connect the VPC to the corporate network using Site-to-Site VPN or Direct Connect. Configure routes in both directions, DNS for the AD domains, and the required directory traffic through security groups and firewalls. For a forest trust, configure DNS forwarding and set the trust direction so the resource domain trusts the domain where users live.",
      "For workforce access to AWS accounts, configure Microsoft AD as the IAM Identity Center identity source, sync the users and groups you need, and assign permission sets to those groups per AWS account. Identity Center provisions the corresponding IAM roles. For Windows sign-in or SMB file permissions, domain membership and AD group permissions govern the Windows resource."
    ],
    table: [
      ["Pattern", "When it fits"],
      ["AD Connector", "Use existing corporate credentials with supported AWS services. The connector forwards directory requests to on-premises domain controllers without copying the directory. Authentication depends on connectivity to those controllers."],
      ["AWS Managed Microsoft AD and trust", "Run an AWS-managed directory in the VPC and allow corporate users to authenticate to supported AWS-hosted resources through a trust. AWS manages the cloud domain controllers. The trusted on-premises accounts stay in their home directory."],
      ["Self-managed AD on EC2", "Extend the existing domain with replica domain controllers on EC2 when you need operating-system or directory control. Your team manages replication, patching, monitoring, and recovery."]
    ],
    diagrams: [
      ["AD Connector authentication", [["ec2", "Supported AWS service"], ["auth", "AD Connector in VPC"], ["vpn", "VPN or Direct Connect"], ["auth", "On-premises AD authenticates user"]]],
      ["AWS-managed domain with a trust", [["ec2", "AWS domain-joined workload"], ["auth", "AWS Managed Microsoft AD"], ["vpn", "Trust over hybrid network"], ["auth", "Corporate AD holds user identities"]]]
    ],
    sources: [
      ["AD Connector", docs + "directoryservice/latest/admin-guide/directory_ad_connector.html"],
      ["Managed Microsoft AD trusts", docs + "directoryservice/latest/admin-guide/ms_ad_setup_trust.html"],
      ["IAM Identity Center and Microsoft AD", docs + "singlesignon/latest/userguide/manage-your-identity-source-ad.html"]
    ]
  }],
  "course-vpcdeep-4": [{
    title: "VPC sharing with AWS Resource Access Manager",
    paragraphs: [
      "The network account owns a nondefault VPC and shares selected subnets through AWS RAM with accounts or organizational units in the same AWS Organization. Enable sharing with AWS Organizations in RAM first. Participants select those subnet IDs when deploying supported resources, such as EC2, RDS, or VPC-attached Lambda.",
      "The network account manages subnets, route tables, NACLs, gateways, and VPC endpoints. Participants manage their application resources and can create security groups and ENIs they own. Traffic between participants uses routing within the shared VPC, subject to security groups and NACLs. Application ownership and billing stay with each participant. Use AZ IDs when coordinating subnet placement across accounts because an AZ name can map to different zones."
    ],
    diagrams: [
      ["Central network ownership", [["vpc", "Network account owns VPC and routes"], ["subnets", "AWS RAM shares selected subnets"], ["ec2", "App accounts deploy and own their workloads"]]]
    ],
    table: [
      ["Requirement", "Choose"],
      ["Several accounts place workloads in one centrally managed VPC", "Share subnets with AWS RAM."],
      ["Two independently owned VPCs need direct private routing", "Use VPC peering for compatible CIDRs."],
      ["Many distinct VPCs and on-premises networks need a routing hub", "Use Transit Gateway."]
    ],
    sources: [
      ["VPC subnet sharing", docs + "vpc/latest/userguide/vpc-sharing.html"],
      ["Owner and participant responsibilities", docs + "vpc/latest/userguide/vpc-share-limitations.html"]
    ]
  }],
  "course-serverdeep-2": [{
    title: "Lambda cold starts and concurrency",
    paragraphs: [
      "A cold start occurs when Lambda needs a new execution environment, such as after a deployment, idle capacity being reclaimed, or a traffic burst. Lambda prepares the runtime and code and runs initialization before the handler. When it reuses an environment, the next invocation can go straight to the handler and can reuse an SDK client or connection created during initialization. Persist request state externally because environment reuse is opportunistic.",
      "Keep dependencies and initialization work small. Measure initialization separately from handler time. If an API needs predictable latency, configure provisioned concurrency on the version or alias receiving traffic and size it for expected demand. Requests above the configured capacity can spill over to on-demand environments if concurrency is available."
    ],
    diagrams: [
      ["Cold invocation", [[null, "Request needs new environment"], ["lambda", "Load runtime and code"], ["lambda", "Run initialization"], ["lambda", "Run handler"]]],
      ["Warm invocation", [[null, "Request gets existing environment"], ["lambda", "Run handler"]]]
    ],
    table: [
      ["Feature", "What it does"],
      ["Reserved concurrency", "Reserves a share of account concurrency for the function and caps its simultaneous executions. Use it to protect a downstream service."],
      ["Provisioned concurrency", "Keeps a paid allocation of initialized environments ready on a published version or alias. Use it for latency-sensitive traffic."],
      ["SnapStart", "Restores a snapshot of an initialized published version for supported configurations. It has different compatibility rules and cannot be combined with provisioned concurrency on that version."]
    ],
    sources: [
      ["Lambda execution environment lifecycle", docs + "lambda/latest/dg/lambda-runtime-environment.html"],
      ["Lambda SnapStart", docs + "lambda/latest/dg/snapstart.html"]
    ]
  }, {
    title: "Lambda ZIP packages, layers, and container images",
    paragraphs: [
      "A function ZIP contains your handler code and can include its dependencies. A Lambda layer is a separate versioned ZIP for shared libraries, extensions, or a custom runtime. Attach a specific layer version ARN. Lambda extracts layers under /opt. Use the runtime’s expected folder layout, such as python/ for a Python layer, and build native dependencies for the Lambda OS and target CPU architecture.",
      "A ZIP function supports up to five layers. Direct uploads are limited to 50 MB zipped, and S3 can supply larger ZIPs. The total unzipped function content, including layers and custom runtimes, must fit within 250 MB. For a container-image function, bundle dependencies into the ECR image. The image has a 10 GB uncompressed limit and uses its own image layers."
    ],
    diagrams: [
      ["ZIP deployment", [["lambda", "Function ZIP · handler and local dependencies"], [null, "Versioned layer ZIPs · shared libraries"], ["lambda", "Handler runs and can load libraries from /opt"]]]
    ],
    sources: [
      ["Lambda layers and versions", docs + "lambda/latest/dg/chapter-layers.html"],
      ["Lambda deployment quotas", docs + "lambda/latest/dg/gettingstarted-limits.html"]
    ]
  }],
  "course-serverdeep-4": [{
    title: "RDS Proxy pools database connections",
    paragraphs: [
      "A burst can create many Lambda execution environments, each trying to open a database connection. Point the function at the RDS Proxy endpoint. The proxy pools and reuses backend database connections, which reduces connection churn and helps when the database fails over. Session state can pin a client to a database connection and reduce reuse.",
      "Use private network connectivity. Allow the Lambda security group to reach the proxy on the database port, and allow the proxy security group to reach the database. Configure supported database authentication with Secrets Manager or IAM, depending on the chosen proxy configuration. Use concurrency controls if the database also needs protection from too many simultaneous queries."
    ],
    diagrams: [["Database connection path", [["lambda", "Many VPC-attached Lambda environments"], ["rds", "RDS Proxy endpoint and connection pool"], ["rds", "RDS or Aurora database"]]]],
    sources: [["Using Lambda with RDS and RDS Proxy", docs + "lambda/latest/dg/services-rds.html"]]
  }],
  "course-serverdeep-7": [{
    title: "API Gateway Lambda proxy integration",
    paragraphs: [
      "An API Gateway front end can invoke Lambda using proxy integration. API Gateway passes an event with the request path, method, headers, query parameters, body, and request context. The handler interprets the request and returns the response. The Lambda resource policy authorizes API Gateway to invoke the function. The Lambda execution role authorizes AWS calls made by the handler.",
      "For a REST API proxy response, return a numeric statusCode and a string body, with headers as needed. A malformed response can cause a 502. HTTP APIs support payload formats 1.0 and 2.0, so match the handler to the configured format. When the requirement is database connection pooling, choose RDS Proxy."
    ],
    diagrams: [["HTTP request and response", [[null, "Client HTTP request"], ["api", "API Gateway builds event"], ["lambda", "Handler returns status, headers, and body"], ["api", "API Gateway sends the HTTP response"]]]],
    sources: [
      ["REST API Lambda proxy integration", docs + "apigateway/latest/developerguide/set-up-lambda-proxy-integrations.html"],
      ["HTTP API Lambda integrations and payload versions", docs + "apigateway/latest/developerguide/http-api-develop-integrations-lambda.html"]
    ]
  }],
  "course-recovery-1": [{
    title: "RPO and RTO on an outage timeline",
    paragraphs: [
      "Recovery point objective (RPO) is the maximum tolerable amount of data loss measured in time. Recovery time objective (RTO) is the maximum tolerable time to restore service after disruption.",
      "Suppose the latest usable data is from 09:55, the outage starts at 10:00, and service resumes at 10:25. The achieved data-loss window is five minutes and the achieved recovery time is 25 minutes. This meets an RPO of five minutes and an RTO of 30 minutes."
    ],
    diagrams: [
      ["Data loss window · five minutes", [[null, "09:55 · latest recoverable data"], [null, "10:00 · disruption"]]],
      ["Service recovery window · 25 minutes", [[null, "10:00 · disruption"], [null, "10:25 · service available"]]]
    ]
  }, {
    title: "Four disaster recovery strategies",
    paragraphs: [
      "Read the question for what is already running in the recovery Region. A replica database with no serving app is pilot light. An already running app that handles reduced load is warm standby. Two Regions serving production traffic in normal operation are multi-site active-active.",
      "The times below are AWS planning examples. Actual results depend on replication lag, available capacity, failover and routing time, and recovery testing. Replication can propagate corruption or accidental deletions. Keep point-in-time recovery or isolated backups when you need to recover clean data."
    ],
    table: [
      ["Strategy", "Recovery Region before outage", "Action at failover", "Typical targets and relative cost"],
      ["Backup and restore", "Backups and deployment artifacts", "Deploy the stack, restore data, then route traffic", "RPO hours, RTO up to a day in AWS’s example. Lowest ongoing cost."],
      ["Pilot light", "Core infrastructure and live data replication. Serving app tier is off or undeployed.", "Launch missing compute, promote data if needed, and route traffic", "RPO minutes, RTO tens of minutes. Lower ongoing cost."],
      ["Warm standby", "Complete stack running at reduced capacity with live replicated data", "Shift traffic to the running stack and scale to full load", "RPO seconds, RTO minutes. Higher ongoing cost."],
      ["Multi-site active-active", "Multiple Regions already serve production traffic and synchronize data", "Remove the failed Region from routing and absorb demand on healthy sites", "RPO near zero and RTO potentially zero. Highest cost and coordination."]
    ],
    diagrams: [
      ["Backup and restore", [["s3", "Backups"], ["ec2", "Deploy stack and restore data"], ["routes", "Route clients to recovery"]]],
      ["Pilot light", [["rds", "Live data replica"], ["ec2", "Start application tier"], ["routes", "Route clients to recovery"]]],
      ["Warm standby", [["ec2", "Small app stack already running"], ["routes", "Fail over"], ["ec2", "Scale to production capacity"]]],
      ["Multi-site active-active", [["edge", "Production traffic reaches multiple Regions"], ["routes", "Health checks remove failed Region"], ["ec2", "Healthy Region continues serving"]]]
    ],
    sources: [["AWS Well-Architected recovery strategies", docs + "wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html"]]
  }]
};
