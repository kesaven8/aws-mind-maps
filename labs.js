const labs = [
  {
    id: "lab-vpc", title: "Trace an AWS-to-client connection", topic: "vpn",
    goal: "An EC2 app at 10.0.2.14 must reach the client’s inventory server at 172.16.10.25 over TCP 443. Trace the request and reply.",
    source: "https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html",
    method: "Run trace",
    settings: [
      ["forward","AWS route for 172.16.10.0/24",["VPN attachment","Internet gateway"]],
      ["firewall","Client firewall rule for TCP 443",["Allow from 10.0.2.0/24","Deny from 10.0.2.0/24"]],
      ["return","Client route for 10.0.2.0/24",["VPN attachment","No return route"]]
    ],
    initial: [0,0,1],
    evaluate: ([forward,firewall,reverse]) => [
      ["AWS routes request", !forward, forward ? "The internet gateway is not a path to the private client network." : "The client prefix points to the VPN attachment."],
      ["Client firewall evaluates TCP 443", !firewall, firewall ? "The client firewall denies the application subnet." : "The client firewall permits HTTPS from the app subnet."],
      ["Client routes the reply", !reverse, reverse ? "The request arrived, but the client has no route for the reply. Add an AWS subnet route through the tunnel." : "The reply follows the VPN route to the AWS app subnet."]
    ]
  },
  {
    id: "lab-s3", title: "Diagnose a private S3 access denial", topic: "course-s3security-1",
    goal: "An app role in account B reads an encrypted invoice in account A. S3 Block Public Access stays enabled. Find the failing authorization check.",
    source: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html",
    method: "Trace download",
    settings: [
      ["role","Caller role permission",["Allow s3:GetObject for invoices/*","Allow only s3:ListBucket"]],
      ["bucket","Bucket policy for the external role",["Allow s3:GetObject for invoices/*","Only allow roles in account A"]],
      ["keypolicy","Customer-managed KMS key policy",["Authorize account B for kms:Decrypt","Only authorize account A"]],
      ["keyrole","Caller role’s KMS permission",["Allow kms:Decrypt on this key","Allow only kms:GenerateDataKey"]]
    ],
    initial: [0,0,1,0],
    evaluate: ([role,bucket,keyPolicy,keyRole]) => [
      ["Caller checks s3:GetObject", !role, role ? "ListBucket can list keys. It does not authorize downloading an object." : "The role allows this object read."],
      ["Resource account checks the bucket policy", !bucket, bucket ? "The bucket has no allow for the role in account B." : "The bucket allows the external role on the invoice prefix."],
      ["Resource account checks the KMS key policy", !keyPolicy, keyPolicy ? "Account A’s KMS key policy must grant the external account or principal the necessary decrypt access." : "The resource account permits cross-account decrypt on the key."],
      ["Caller checks kms:Decrypt", !keyRole, keyRole ? "A download requires kms:Decrypt for the existing encrypted data key. GenerateDataKey alone does not supply it." : "The caller role has kms:Decrypt on this customer-managed key."]
    ]
  },
  {
    id: "lab-sqs", title: "Recover a failed SQS batch", topic: "reliability",
    goal: "Lambda receives a batch with two valid orders and one malformed message. Keep successful messages from being retried, protect charges from duplicate delivery, and isolate the bad message.",
    source: "https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html",
    method: "Simulate delivery",
    settings: [
      ["response","Lambda batch response",["Report only the failed message","Fail the whole batch"]],
      ["duplicate","Order worker on duplicate delivery",["Use order ID as an idempotency key","Charge again on every delivery"]],
      ["redrive","Source queue redrive policy",["Move repeatedly failed messages to a DLQ","Keep retrying without a dead-letter queue"]]
    ],
    initial: [1,1,1],
    evaluate: ([response,duplicate,redrive]) => [
      ["Initial batch reaches Lambda", true, "Order A and order B are valid. The third message fails validation."],
      ["Lambda acknowledges message outcomes", !response, response ? "Failing the batch makes the successful orders eligible for redelivery as well. Report the failed item rather than throwing a batch-wide error." : "Partial batch responses identify only the malformed item for retry."],
      ["Worker gets a duplicate order", !duplicate, duplicate ? "At-least-once delivery can replay a valid message. The worker must prevent a second charge." : "The order ID protects the charge against repeating the same business operation."],
      ["Queue handles repeat failures", !redrive, redrive ? "Without a redrive policy, the bad message can keep cycling while it is retained." : "The source queue moves the bad message to the DLQ after the configured receive threshold. Diagnose before redriving."]
    ],
    showAll: true
  }
];

export function mountLabs(root, escapeText) {
  let active = labs[0];
  let values = [...active.initial];
  let result = null;

  function diagram() {
    const list = active.settings.map(([,label]) => label);
    const steps = result ?? list.map(label => [label,null,""]);
    let blocked = false;
    return `<ol class="lab-trace">${steps.map(([label,passed,detail]) => {
      const status = blocked ? "Not reached" : passed === null ? "" : passed ? "Passed" : "Failed";
      if (status === "Failed" && !active.showAll) blocked = true;
      return `<li><div><strong>${escapeText(label)}</strong>${status ? '<span class="trace-status ' +
        (status === "Passed" ? "pass" : status === "Failed" ? "fail" : "") + '">' + status + '</span>' : ""}</div>
        ${detail && status !== "Not reached" ? "<p>" + escapeText(detail) + "</p>" : ""}</li>`;
    }).join("")}</ol>`;
  }

  function renderResult() {
    root.querySelector("#lab-result").innerHTML = result ?
      '<h3>' + (result.every(([,passed]) => passed) ? "All checks passed" : "Find the failing check") + '</h3>' : "";
    root.querySelector("#lab-trace-output").innerHTML = diagram();
  }

  function render() {
    root.innerHTML = `<div class="eyebrow">SAA-C03</div><h1>Troubleshooting labs</h1>
      <p class="course-intro">Change the setup and run the trace. These simulations run in your browser without creating AWS resources.</p>
      <nav class="practice-actions lab-picker" aria-label="Choose lab">${labs.map(lab => '<a href="#' + lab.id +
        '" class="secondary"' + (lab === active ? ' aria-current="page"' : '') + '>' + escapeText(lab.title) + '</a>').join("")}</nav>
      <div class="exercise-grid"><section class="practice-panel">
        <h2>${escapeText(active.title)}</h2><p>${escapeText(active.goal)}</p>
        <form id="lab-settings">${active.settings.map(([key,label,options], i) =>
          '<label for="' + key + '">' + escapeText(label) + '<select id="' + key + '" name="' + key + '">' +
          options.map((option, j) => '<option value="' + j + '"' + (values[i] === j ? " selected" : "") + '>' +
          escapeText(option) + '</option>').join("") + '</select></label>').join("")}
        <div class="practice-actions"><button class="primary" type="submit">${escapeText(active.method)}</button>
          <button class="secondary" data-lab-reset type="button">Reset</button></div></form>
        <p class="lab-references"><a href="#${active.topic}">Study the topic</a> <a href="${active.source}" target="_blank" rel="noopener">AWS reference</a></p>
      </section><section class="practice-panel" aria-label="Trace result">
        <h2>Execution path</h2><div id="lab-result" role="status" tabindex="-1"></div><div id="lab-trace-output"></div>
      </section></div>`;
    renderResult();
  }

  root.addEventListener("submit", event => {
    if (event.target.id !== "lab-settings") return;
    event.preventDefault();
    const form = new FormData(event.target);
    values = active.settings.map(([key]) => Number(form.get(key)));
    result = active.evaluate(values);
    renderResult();
    root.querySelector("#lab-result").focus();
  });
  root.addEventListener("change", event => {
    if (!event.target.closest("#lab-settings")) return;
    const form = new FormData(event.target.form);
    values = active.settings.map(([key]) => Number(form.get(key)));
    result = null;
    renderResult();
  });
  root.addEventListener("click", event => {
    if (!event.target.closest("[data-lab-reset]")) return;
    values = [...active.initial];
    result = null;
    render();
    root.querySelector("[data-lab-reset]").focus();
  });

  return function showLab(id) {
    const selected = labs.find(lab => lab.id === id) ?? labs[0];
    if (selected !== active) {
      active = selected;
      values = [...active.initial];
      result = null;
    }
    render();
  };
}
