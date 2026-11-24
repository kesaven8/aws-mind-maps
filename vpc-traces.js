export const vpcTraces = {
  website: {
    title: "Public app request",
    intro: "A shopper reaches the public load balancer. The application and its database stay private.",
    steps: [
      [null,"Shopper","HTTPS to the public app"],
      ["igw","Internet gateway","Path into the VPC"],
      ["alb","Public load balancer","Terminates HTTPS"],
      ["sg","Private app tier","Allows traffic from the load balancer security group"],
      ["rds","Private database","Allows the database port from the app tier"]
    ],
    connectors: ["Connects via","Reaches listener","Forwards to","Queries"],
    followup: "The app and database never need public addresses for this request."
  },
  updates: {
    title: "Private app downloads updates",
    intro: "An EC2 instance with only a private IPv4 address initiates a connection to a public repository.",
    steps: [
      ["subnets","Private app","Initiates HTTPS"],
      ["routes","Private route table","Matches 0.0.0.0/0 for this destination"],
      ["nat","Public NAT gateway","Translates the source address"],
      ["igw","Internet gateway","Provides the public IPv4 path"],
      [null,"Package repository","Returns a reply to the initiating connection"]
    ],
    connectors: ["Uses","Routes to","Sends via","Connects to"],
    followup: "The response returns through the internet gateway and NAT gateway. A public client cannot initiate a connection to the private app through the NAT gateway."
  },
  hybrid: {
    title: "AWS app calls client inventory",
    intro: "The private app at 10.0.2.14 calls the client server at 172.16.10.25 over HTTPS.",
    steps: [
      ["subnets","Private AWS app","Sends TCP 443 to the inventory server"],
      ["routes","Private route table","Matches the client’s 172.16.10.0/24 prefix"],
      ["vpn","Site-to-Site VPN","Carries traffic through an encrypted tunnel"],
      [null,"Client firewall","Allows TCP 443 from the app subnet"],
      [null,"Client inventory server","Replies to 10.0.2.14"]
    ],
    connectors: ["Uses","Routes to","Delivers to","Allows"],
    followup: "Return path: the client routes 10.0.2.0/24 back through the VPN. Without that route, the request can arrive while the connection still fails.",
    lab: "lab-vpc"
  }
};
