export const curriculum = {
  exam: "SAA-C03",
  module: "VPC Networking",
  root: "vpc",
  topics: [
    {
      "id": "vpc",
      "title": "Amazon VPC",
      "subtitle": "The network boundary",
      "group": "Start here",
      "symbol": "✦",
      "summary": "A VPC is the private network you define in an AWS Region.",
      "explanation": "Think of a VPC as the network plan for a company campus. You choose its address range, divide it into subnets, and decide which paths and permissions are available. A VPC spans the Availability Zones in its Region, so you can spread your application across isolated locations.",
      "example": "An online store reserves 10.0.0.0/16 for its VPC. It runs a public load balancer and keeps application instances and the database in private subnets across two Availability Zones.",
      "question": "A team needs isolated address space and control of its subnet layout in one AWS Region. What should it create?",
      "options": [
        "A custom VPC",
        "An Availability Zone",
        "A security group"
      ],
      "answer": 0,
      "rationale": "A VPC provides the network boundary and address space. Subnets divide that space and security groups filter traffic to resources.",
      "flash": "What does a VPC define?",
      "recall": "A logically isolated regional network with an address range, subnets, routes, and traffic controls.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html",
      "related": [
        "cidr",
        "subnets",
        "routes",
        "sg",
        "endpoints",
        "peering"
      ]
    },
    {
      "id": "cidr",
      "title": "CIDR & IP addresses",
      "subtitle": "Plan your address space",
      "group": "Foundations",
      "symbol": "/",
      "summary": "CIDR notation describes a range of IP addresses.",
      "explanation": "In 10.0.0.0/16, the first 16 bits identify the range. A /24 fixes more bits and therefore describes a smaller block. A subnet’s block must fit inside the VPC’s block, and subnet blocks must be disjoint. AWS reserves five addresses in each standard IPv4 subnet.",
      "example": "The store uses 10.0.1.0/24 for its public subnet in one zone and 10.0.2.0/24 for an application subnet. Each has 251 usable IPv4 addresses.",
      "question": "The VPC uses 10.0.0.0/16 and already has 10.0.1.0/24. Which new subnet can you add?",
      "options": [
        "10.0.1.128/25",
        "10.0.2.0/24",
        "10.1.0.0/24"
      ],
      "answer": 1,
      "rationale": "10.0.2.0/24 fits into the VPC and avoids overlap. The /25 overlaps the existing subnet and 10.1.0.0/24 sits outside the VPC.",
      "flash": "How many usable IPv4 addresses are in a standard /24 subnet?",
      "recall": "251. A /24 contains 256 addresses and AWS reserves five.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html",
      "related": [
        "vpc",
        "subnets",
        "peering"
      ]
    },
    {
      "id": "subnets",
      "title": "Subnets & AZs",
      "subtitle": "Divide the network",
      "group": "Foundations",
      "symbol": "▦",
      "summary": "A subnet is a slice of the VPC’s addresses in one Availability Zone.",
      "explanation": "An Availability Zone (AZ) is an isolated location within a Region. A subnet is public when its route table sends traffic directly to an internet gateway. An EC2 instance still needs a public IP and permitted traffic for direct IPv4 internet access. A private subnet can use a NAT gateway for outbound IPv4 traffic.",
      "example": "The store places one public subnet and one private app subnet in each of two AZs. The load balancer can serve shoppers while the app instances use private addresses.",
      "question": "The app must stay available if one AZ becomes unavailable. Where should you run its instances?",
      "options": [
        "Two subnets in the same AZ",
        "Private subnets in two AZs",
        "One larger private subnet"
      ],
      "answer": 1,
      "rationale": "Each subnet belongs to one AZ. Deploying in two AZs spreads the instances across independent locations.",
      "flash": "What makes a subnet public?",
      "recall": "Its associated route table has a route directly to an internet gateway.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html",
      "related": [
        "vpc",
        "cidr",
        "routes",
        "igw",
        "nat",
        "nacl"
      ]
    },
    {
      "id": "routes",
      "title": "Route tables",
      "subtitle": "Choose the next hop",
      "group": "Traffic flow",
      "symbol": "⇥",
      "summary": "A route table decides where traffic goes based on its destination IP.",
      "explanation": "Each subnet uses one route table. AWS selects the most specific matching destination, called the longest prefix match. The local route handles traffic within the VPC, and 0.0.0.0/0 catches IPv4 traffic that has no more specific match. Security rules still apply after a path is found.",
      "example": "The app subnet routes general internet traffic to NAT. A more specific route for the S3 prefix list sends S3 traffic to a gateway endpoint.",
      "question": "A route table has 10.0.0.0/16 → local and 0.0.0.0/0 → NAT. Where does traffic for 10.0.2.14 go?",
      "options": [
        "To the NAT gateway",
        "Through the local VPC route",
        "To the internet gateway"
      ],
      "answer": 1,
      "rationale": "Both prefixes match, but /16 is more specific than /0. The local route wins.",
      "flash": "How does a route table choose between matching routes with different prefix lengths?",
      "recall": "It selects the longest matching prefix, which is the most specific destination.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html",
      "related": [
        "vpc",
        "subnets",
        "igw",
        "nat",
        "endpoints",
        "peering"
      ]
    },
    {
      "id": "igw",
      "title": "Internet gateway",
      "subtitle": "Connect to the internet",
      "group": "Traffic flow",
      "symbol": "◎",
      "summary": "An internet gateway connects a VPC to the public internet.",
      "explanation": "Attach the gateway to the VPC and add a route to it from the public subnet. For an EC2 instance to communicate directly over IPv4, it also needs a public IPv4 address or Elastic IP and the relevant security rules. Internet-facing load balancers manage their own public addresses.",
      "example": "Shoppers reach a public Application Load Balancer through the internet gateway. The load balancer forwards requests to app instances using their private IP addresses.",
      "question": "An EC2 instance has no public IPv4 address. Its subnet routes 0.0.0.0/0 to an internet gateway and permits HTTPS. What is missing for direct inbound IPv4 access?",
      "options": [
        "A public IPv4 address or Elastic IP",
        "A gateway endpoint",
        "A second default route"
      ],
      "answer": 0,
      "rationale": "A directly reachable EC2 instance needs a public IPv4 address or Elastic IP in addition to the route and security rules.",
      "flash": "What two network settings make an attached internet gateway usable for direct EC2 IPv4 traffic?",
      "recall": "A route to the gateway and a public IPv4 address on the instance. Security controls must also permit the traffic.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html",
      "related": [
        "subnets",
        "routes",
        "nat",
        "sg"
      ]
    },
    {
      "id": "nat",
      "title": "NAT gateway",
      "subtitle": "Outbound internet for private apps",
      "group": "Traffic flow",
      "symbol": "⇄",
      "summary": "A public NAT gateway lets private IPv4 workloads initiate internet connections.",
      "explanation": "With a zonal public NAT gateway, place it in a public subnet with an Elastic IP. Point the private subnet’s default IPv4 route to it. The NAT gateway translates the source address, tracks outgoing connections, and sends responses back to the initiating workload.",
      "example": "The store’s private app servers download software updates. Each AZ uses a zonal NAT gateway in that same AZ, so another zone’s NAT gateway does not become a dependency.",
      "question": "A private EC2 instance needs to fetch patches from a public IPv4 package repository while keeping its private address. Which path meets the requirement?",
      "options": [
        "Private subnet → public NAT gateway → internet gateway",
        "Private subnet → S3 gateway endpoint → repository",
        "Internet gateway → private instance"
      ],
      "answer": 0,
      "rationale": "The public NAT gateway translates outbound connections and uses the internet gateway to reach the package repository.",
      "flash": "Can an internet host initiate a new connection to a private app through its NAT gateway?",
      "recall": "No. A public NAT gateway supports outbound initiation and returns responses to the initiating workload.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html",
      "related": [
        "subnets",
        "routes",
        "igw",
        "endpoints"
      ]
    },
    {
      "id": "sg",
      "title": "Security groups",
      "subtitle": "Control resource traffic",
      "group": "Security",
      "symbol": "◇",
      "summary": "A security group is a stateful set of allow rules attached to network interfaces.",
      "explanation": "Rules describe which traffic may enter or leave, such as HTTPS traffic on TCP 443. When a rule allows a connection, response traffic is automatically permitted by the security group. A rule can reference another security group to allow traffic from a specific tier.",
      "example": "The store lets shoppers reach its load balancer on HTTPS. The app security group allows its application port from the load balancer’s security group, and the database group allows PostgreSQL on 5432 from the app group.",
      "question": "An RDS database must accept PostgreSQL traffic only from EC2 instances in the app tier, even as instances are replaced. What inbound source should its security group use?",
      "options": [
        "The app security group",
        "0.0.0.0/0",
        "The public load balancer DNS name"
      ],
      "answer": 0,
      "rationale": "Referencing the app security group keeps the rule tied to the application tier as its individual instance IPs change.",
      "flash": "What does stateful mean for a security group?",
      "recall": "Responses to allowed connections are automatically allowed by the security group.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html",
      "related": [
        "vpc",
        "igw",
        "nacl",
        "endpoints",
        "logs"
      ]
    },
    {
      "id": "nacl",
      "title": "Network ACLs",
      "subtitle": "Filter at the subnet boundary",
      "group": "Security",
      "symbol": "▤",
      "summary": "A network ACL is a stateless firewall associated with a subnet.",
      "explanation": "It checks inbound and outbound traffic separately. Rules can allow or deny, run in ascending number order, and stop at the first match. Return traffic must match its own allow rule, including the client’s temporary port when applicable.",
      "example": "An administrator allows inbound HTTPS to a subnet but uses an outbound ACL that omits client ephemeral ports. The server receives requests and its replies are blocked at the subnet boundary.",
      "question": "A team needs to block an IPv4 range at the subnet boundary even though an instance security group allows it. What should it change?",
      "options": [
        "Add an explicit deny to the security group",
        "Add a matching deny before broader allows in the network ACL",
        "Add an internet gateway route"
      ],
      "answer": 1,
      "rationale": "A network ACL can explicitly deny the source range. An earlier broad allow would win because the ACL uses first match.",
      "flash": "Why must a network ACL allow return traffic separately?",
      "recall": "It is stateless and evaluates each direction independently.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html",
      "related": [
        "subnets",
        "sg",
        "logs"
      ]
    },
    {
      "id": "endpoints",
      "title": "VPC endpoints",
      "subtitle": "Reach AWS services privately",
      "group": "Connectivity",
      "symbol": "↔",
      "summary": "A VPC endpoint gives workloads a private path to supported services.",
      "explanation": "Gateway endpoints add routes for Amazon S3 or DynamoDB to selected route tables and have no additional endpoint charge. Interface endpoints use AWS PrivateLink and create network interfaces with private addresses in chosen subnets. Interface endpoints use security groups and generally incur endpoint charges.",
      "example": "Private app instances upload invoices to S3 through a gateway endpoint. The app can still use NAT for public package downloads, while S3 uses its own more specific route.",
      "question": "EC2 instances need private access to S3 from the same VPC with no additional endpoint charge. Which option fits?",
      "options": [
        "A public NAT gateway",
        "An S3 gateway endpoint",
        "An S3 interface endpoint"
      ],
      "answer": 1,
      "rationale": "An S3 gateway endpoint supplies private routing for this case and has no additional endpoint charge.",
      "flash": "Which two AWS services support the gateway endpoint type?",
      "recall": "Amazon S3 and Amazon DynamoDB.",
      "source": "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints.html",
      "related": [
        "vpc",
        "routes",
        "nat",
        "sg"
      ]
    },
    {
      "id": "peering",
      "title": "VPC peering",
      "subtitle": "Link two private networks",
      "group": "Connectivity",
      "symbol": "⟷",
      "summary": "VPC peering connects a pair of VPCs using private addresses.",
      "explanation": "The VPCs need non-overlapping address ranges. Add routes for the peer’s range on both sides and allow traffic in the relevant security controls. Peering is non-transitive. If A peers with B and B peers with C, A cannot reach C through B’s peering connections.",
      "example": "The store’s app VPC reaches its shared reporting VPC through a direct peer. When the company adds many networks, it evaluates a transit gateway for a hub-and-spoke design.",
      "question": "VPC A peers with B, and B peers with C. A now needs private access to C without adding a hub. What should you do?",
      "options": [
        "Send A’s traffic through its peer B",
        "Create direct A–C peering and configure both sides",
        "Attach an internet gateway to C"
      ],
      "answer": 1,
      "rationale": "Peering does not forward traffic through an intermediate VPC. A direct peer creates the needed private path.",
      "flash": "Can two VPCs with overlapping CIDR ranges be peered?",
      "recall": "No. VPC peering requires non-overlapping address ranges.",
      "source": "https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html",
      "related": [
        "vpc",
        "cidr",
        "routes"
      ]
    },
    {
      "id": "logs",
      "title": "VPC Flow Logs",
      "subtitle": "Observe network traffic",
      "group": "Security",
      "symbol": "≋",
      "summary": "VPC Flow Logs record metadata about network flows.",
      "explanation": "Enable flow logs for a VPC, subnet, or network interface. Records can show source and destination addresses, ports, protocols, and whether a flow was accepted or rejected. Publish the logs to destinations such as CloudWatch Logs or S3 to investigate traffic patterns.",
      "example": "The store sees rejected connections to a database port. Flow logs show which sources and destinations were involved. The team then checks security group and network ACL rules.",
      "question": "An engineer needs records of accepted and rejected network flows for a subnet. Payload contents are unnecessary. What should they enable?",
      "options": [
        "VPC Flow Logs",
        "An internet gateway",
        "A NAT gateway"
      ],
      "answer": 0,
      "rationale": "VPC Flow Logs capture network flow metadata for the subnet, including accept and reject information.",
      "flash": "Do VPC Flow Logs capture packet payloads?",
      "recall": "No. They record flow metadata such as addresses, ports, and actions.",
      "source": "https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html",
      "related": [
        "sg",
        "nacl"
      ]
    }
  ]
};
