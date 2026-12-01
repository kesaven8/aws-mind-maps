export const examGuide = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/";
export const domains = [
  ["Secure architectures", 30, [
    ["Secure access to resources", "Give a workload only the permissions it needs through an IAM role.", ["auth"]],
    ["Secure workloads and applications", "Keep workloads private and choose network controls and encrypted client links.", ["sg","nacl","vpn","dx","edge"]],
    ["Data security controls", "Encrypt data, control access to private objects, and design retention for sensitive files.", ["auth","s3","s3protect"]]
  ]],
  ["Resilient architectures", 26, [
    ["Scalable and loosely coupled systems", "Buffer spikes and let consumers recover independently after failures.", ["sqs","sns","eventbridge","reliability"]],
    ["High availability and fault tolerance", "Distribute workloads across zones and plan recovery from network or data failures.", ["subnets","dx","ddbscale","s3protect"]]
  ]],
  ["High-performing architectures", 24, [
    ["High-performing and scalable storage", "Match object, file, or block storage to the application’s access pattern.", ["s3"]],
    ["Elastic compute", "Choose event functions or managed containers based on how work runs.", ["lambda","fargate"]],
    ["High-performing databases", "Choose an engine for the access pattern and scale it without full-table scans.", ["dynamodb","aurora","ddbscale"]],
    ["High-performing and scalable networks", "Use edge caching and predictable network paths for the right traffic.", ["routes","dx","edge","tgw"]],
    ["Data ingestion and transformation", "Decide if you need replayable streams, buffered work, or queryable data in S3.", ["kinesis","analytics","s3events"]]
  ]],
  ["Cost-optimized architectures", 20, [
    ["Cost-optimized storage", "Transition files based on access frequency, retrieval time, and retention.", ["s3protect"]],
    ["Cost-optimized compute", "Match how you pay for compute to the duration and frequency of work.", ["lambda","fargate"]],
    ["Cost-optimized databases", "Compare capacity options against traffic volume and variability.", ["ddbscale","aurora"]],
    ["Cost-optimized networks", "Use a gateway endpoint for S3 traffic when it avoids unnecessary NAT processing.", ["nat","endpoints","edge"]]
  ]]
];

export const categories = {
  "Analytics": [
    "Amazon Athena",
    "AWS Data Exchange",
    "AWS Data Pipeline",
    "Amazon EMR",
    "AWS Glue",
    "Amazon Kinesis",
    "AWS Lake Formation",
    "Amazon Managed Streaming for Apache Kafka (Amazon MSK)",
    "Amazon OpenSearch Service",
    "Amazon Quick",
    "Amazon Redshift"
  ],
  "Application Integration": [
    "Amazon AppFlow",
    "Amazon EventBridge",
    "Amazon MQ",
    "Amazon SNS",
    "Amazon SQS",
    "AWS Step Functions"
  ],
  "AWS Cost Management": [
    "AWS Budgets",
    "AWS Cost and Usage Report",
    "AWS Cost Explorer",
    "Savings Plans"
  ],
  "Compute": [
    "AWS Batch",
    "Amazon EC2",
    "Amazon EC2 Auto Scaling",
    "AWS Elastic Beanstalk",
    "AWS Outposts",
    "AWS Serverless Application Repository",
    "VMware Cloud on AWS",
    "AWS Wavelength"
  ],
  "Containers": [
    "Amazon ECR",
    "Amazon ECS",
    "Amazon ECS Anywhere",
    "Amazon EKS",
    "Amazon EKS Anywhere",
    "Amazon EKS Distro"
  ],
  "Database": [
    "Amazon Aurora",
    "Amazon Aurora Serverless",
    "Amazon DocumentDB",
    "Amazon DynamoDB",
    "Amazon ElastiCache",
    "Amazon Keyspaces",
    "Amazon Neptune",
    "Amazon RDS",
    "Amazon Redshift"
  ],
  "Developer Tools": [
    "AWS X-Ray"
  ],
  "Front-End Web and Mobile": [
    "AWS Amplify",
    "Amazon API Gateway",
    "AWS Device Farm"
  ],
  "Machine Learning": [
    "Amazon Comprehend",
    "Amazon Lex",
    "Amazon Polly",
    "Amazon Rekognition",
    "Amazon SageMaker AI",
    "Amazon Textract",
    "Amazon Transcribe",
    "Amazon Translate"
  ],
  "Management and Governance": [
    "AWS Auto Scaling",
    "AWS CLI",
    "AWS CloudFormation",
    "AWS CloudTrail",
    "Amazon CloudWatch",
    "AWS Compute Optimizer",
    "AWS Config",
    "AWS Control Tower",
    "AWS Health Dashboard",
    "AWS License Manager",
    "Amazon Managed Grafana",
    "Amazon Managed Service for Prometheus",
    "AWS Management Console",
    "AWS Organizations",
    "AWS Proton",
    "AWS Service Catalog",
    "AWS Systems Manager",
    "AWS Well-Architected Tool"
  ],
  "Media Services": [
    "Amazon Kinesis Video Streams"
  ],
  "Migration and Transfer": [
    "AWS Application Discovery Service",
    "AWS Application Migration Service",
    "AWS DataSync",
    "AWS DMS",
    "AWS Snow Family",
    "AWS Transfer Family"
  ],
  "Networking and Content Delivery": [
    "AWS Client VPN",
    "Amazon CloudFront",
    "AWS Direct Connect",
    "Elastic Load Balancing (ELB)",
    "AWS Global Accelerator",
    "AWS PrivateLink",
    "Amazon Route 53",
    "AWS Site-to-Site VPN",
    "AWS Transit Gateway",
    "Amazon VPC"
  ],
  "Security, Identity, and Compliance": [
    "AWS Artifact",
    "AWS Certificate Manager (ACM)",
    "AWS CloudHSM",
    "Amazon Cognito",
    "Amazon Detective",
    "AWS Directory Service",
    "AWS Firewall Manager",
    "Amazon GuardDuty",
    "AWS IAM Identity Center",
    "Amazon Inspector",
    "AWS KMS",
    "Amazon Macie",
    "AWS Network Firewall",
    "AWS Resource Access Manager (AWS RAM)",
    "AWS Secrets Manager",
    "AWS Security Hub",
    "AWS Shield",
    "AWS WAF",
    "IAM"
  ],
  "Serverless": [
    "AWS Fargate",
    "AWS Lambda"
  ],
  "Storage": [
    "AWS Backup",
    "Amazon EBS",
    "Amazon EFS",
    "Amazon FSx (for all types)",
    "Amazon S3",
    "Amazon S3 Glacier",
    "AWS Storage Gateway"
  ]
};

export const lessonsByService = {
  "Amazon Athena": "analytics", "Amazon Kinesis": "kinesis",
  "Amazon EventBridge": "eventbridge", "Amazon SNS": "sns", "Amazon SQS": "sqs", "AWS Step Functions": "step",
  "AWS Serverless Application Repository": "sam", "Amazon Aurora Serverless": "aurora", "Amazon DynamoDB": "dynamodb",
  "AWS X-Ray": "observe", "Amazon API Gateway": "api", "AWS CloudFormation": "sam", "Amazon CloudWatch": "observe",
  "AWS Client VPN": "clientvpn", "Amazon CloudFront": "edge", "AWS Direct Connect": "dx",
  "AWS PrivateLink": "endpoints", "Amazon Route 53": "resolver", "AWS Site-to-Site VPN": "vpn",
  "AWS Transit Gateway": "tgw", "Amazon VPC": "vpc", "Amazon Cognito": "auth", "AWS KMS": "course-security-1", "IAM": "auth",
  "AWS Directory Service": "course-identity-3", "AWS Resource Access Manager (AWS RAM)": "course-vpcdeep-4",
  "AWS Fargate": "fargate", "AWS Lambda": "lambda", "Amazon S3": "s3", "Amazon S3 Glacier": "s3protect"
};
