// The inbox address lives only in this file. Pages does not publish functions/.
// Do not add a send_email binding. This account rejects that binding.
// Mail uses the onboarded from-address in MAIL_FROM. The recipient below is the
// verified company destination. A different inbox is rejected on this account.

var SITE_NAME = 'me2420';
var RECIPIENT = 'info@cropsify.com';

var NEEDS = {
  "Cultivation and compliance": true,
  "Processing, packaging, and stamps": true,
  "Sales: medical, wholesale, or farm-gate": true,
  "Floor Signal on the floor": true,
  "Crop AI": true,
  "The whole seed-to-sale path": true,
  "Not sure yet": true
};

function clean(value, max) {
  return String(value == null ? "" : value).replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
}

function emailOk(value) {
  return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function wantsJson(request) {
  var accept = request.headers.get("accept") || "";
  return accept.indexOf("application/json") !== -1;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function customerText(name, company, need, phone) {
  var lines = [
    "Thank you, " + name + ".",
    "",
    "We have your request for " + company + ". A representative will contact you at this email address.",
    "",
    "Where you asked to start",
    need
  ];
  if (phone) lines.push("", "Phone", phone);
  lines.push(
    "",
    "You do not need to do anything else.",
    "",
    SITE_NAME,
    "CROPSIFY LTD",
    "Victoria, British Columbia"
  );
  return lines.join("\n");
}

function customerHtml(name, company, need, phone) {
  var safeName = escapeHtml(name);
  var safeCompany = escapeHtml(company);
  var safeNeed = escapeHtml(need);
  var phoneRow = "";
  if (phone) {
    phoneRow = "<tr><td style=\"padding:14px 0 0;font-family:'Avenir Next','Segoe UI',sans-serif;\">" +
      "<div style=\"font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#5c6573;\">Phone</div>" +
      "<div style=\"margin-top:4px;font-size:16px;line-height:1.4;color:#1a2233;\">" + escapeHtml(phone) + "</div>" +
      "</td></tr>";
  }
  return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
    "<title>Thank you for reaching out to " + escapeHtml(SITE_NAME) + "</title></head>" +
    "<body style=\"margin:0;padding:0;background:#f4f6f8;\">" +
    "<div style=\"display:none;max-height:0;overflow:hidden;\">A representative will contact you about your " + escapeHtml(SITE_NAME) + " request.</div>" +
    "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#f4f6f8;\">" +
    "<tr><td align=\"center\" style=\"padding:32px 16px;\">" +
    "<table role=\"presentation\" width=\"560\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:560px;max-width:560px;background:#fffdf8;border:1px solid #e3d9c8;\">" +
    "<tr><td style=\"background:#1b2f57;padding:28px 32px 24px;border-bottom:4px solid #c9842a;\">" +
    "<div style=\"font-family:Georgia,'Palatino Linotype',Palatino,serif;font-size:32px;line-height:1;color:#f4f6f8;\">" + escapeHtml(SITE_NAME) + "</div>" +
    "<div style=\"margin-top:8px;font-family:'Avenir Next','Segoe UI',sans-serif;font-size:13px;line-height:1.4;color:#d5ddd8;\">Cannabis social directory</div>" +
    "</td></tr>" +
    "<tr><td style=\"padding:36px 32px 8px;font-family:'Avenir Next','Segoe UI',sans-serif;color:#1a2233;\">" +
    "<div style=\"font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#c9842a;\">Request</div>" +
    "<h1 style=\"margin:12px 0 0;font-family:Georgia,'Palatino Linotype',Palatino,serif;font-size:32px;line-height:1.15;font-weight:600;color:#1a2233;\">Thank you, " + safeName + ".</h1>" +
    "<p style=\"margin:18px 0 0;font-size:16px;line-height:1.55;\">We have your request for " + safeCompany + ". A representative will contact you at this email address.</p>" +
    "</td></tr>" +
    "<tr><td style=\"padding:8px 32px 8px;\">" +
    "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#f4f6f8;border-left:4px solid #c9842a;\">" +
    "<tr><td style=\"padding:16px 18px;font-family:'Avenir Next','Segoe UI',sans-serif;\">" +
    "<div style=\"font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#5c6573;\">Where you asked to start</div>" +
    "<div style=\"margin-top:4px;font-size:18px;line-height:1.4;color:#1a2233;\">" + safeNeed + "</div>" +
    "</td></tr></table></td></tr>" +
    "<tr><td style=\"padding:0 32px 8px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\"><tbody>" + phoneRow + "</tbody></table></td></tr>" +
    "<tr><td style=\"padding:8px 32px 28px;font-family:'Avenir Next','Segoe UI',sans-serif;font-size:16px;line-height:1.55;color:#1a2233;\">" +
    "<p style=\"margin:0;\">You do not need to do anything else.</p>" +
    "</td></tr>" +
    "<tr><td style=\"padding:18px 32px 24px;border-top:1px solid #e3d9c8;font-family:'Avenir Next','Segoe UI',sans-serif;font-size:13px;line-height:1.5;color:#5c6573;\">" +
    "<strong style=\"color:#1a2233;\">" + escapeHtml(SITE_NAME) + "</strong><br>CROPSIFY LTD<br>Victoria, British Columbia" +
    "</td></tr></table></td></tr></table></body></html>";
}

async function sendMail(account, token, message) {
  var response = await fetch(
    "https://api.cloudflare.com/client/v4/accounts/" + encodeURIComponent(account) + "/email/sending/send",
    {
      method: "POST",
      headers: {
        "authorization": "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify(message)
    }
  );
  var payload = await response.json();
  return response.ok && payload && payload.success === true;
}

function reply(request, status, ok) {
  var headers = {
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  };
  if (wantsJson(request)) {
    headers["content-type"] = "application/json; charset=utf-8";
    return new Response(JSON.stringify({ ok: ok }), { status: status, headers: headers });
  }
  headers["content-type"] = "text/html; charset=utf-8";
  var title = ok ? "Request received" : "We could not send that";
  var message = ok
    ? "Request received."
    : "We could not send that. Go back and try again in a few minutes.";
  var html = "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>" + title + "</title><link rel=\"stylesheet\" href=\"/css/site.css\"></head><body>" +
    "<main class=\"section\"><div class=\"wrap prose\"><h1>" + title + "</h1><p>" + message + "</p>" +
    "<p><a class=\"btn\" href=\"/\">Home</a></p></div></main></body></html>";
  return new Response(html, { status: status, headers: headers });
}

export async function onRequestPost(context) {
  var request = context.request;
  var env = context.env || {};
  var form;
  try {
    form = await request.formData();
  } catch (e) {
    return reply(request, 400, false);
  }

  if (clean(form.get("company_url"), 200)) return reply(request, 200, true);

  var company = clean(form.get("company"), 120);
  var name = clean(form.get("name"), 80);
  var email = clean(form.get("email"), 120);
  var phone = clean(form.get("phone"), 40);
  var need = clean(form.get("need"), 80);
  if (!company || !name || !emailOk(email) || !NEEDS[need]) return reply(request, 400, false);

  var account = clean(env.CLOUDFLARE_ACCOUNT_ID, 80);
  var token = String(env.CLOUDFLARE_EMAIL_TOKEN || "");
  var from = clean(env.MAIL_FROM, 200);
  if (!account || !token || !from) return reply(request, 503, false);

  var text = [
    "Request from the " + SITE_NAME + " website.",
    "",
    "Company: " + company,
    "Name: " + name,
    "Email: " + email,
    "Phone: " + (phone || "(not given)"),
    "Starting point: " + need
  ].join("\n");

  var sent = false;
  try {
    var internalOk = await sendMail(account, token, {
      to: [RECIPIENT],
      from: from,
      reply_to: email,
      subject: SITE_NAME + " request for " + company,
      text: text
    });
    var thanksOk = internalOk && await sendMail(account, token, {
      to: [email],
      from: from,
      reply_to: RECIPIENT,
      subject: "Thank you for reaching out to " + SITE_NAME,
      text: customerText(name, company, need, phone),
      html: customerHtml(name, company, need, phone)
    });
    sent = internalOk && thanksOk;
  } catch (e) {
    sent = false;
  }
  if (sent) await recordLead(env, { company: company, name: name, email: email, phone: phone, need: need });
  return reply(request, sent ? 200 : 502, sent);
}

async function recordLead(env, lead) {
  var url = clean(env.CROPSUPPORT_LEADS_URL, 200);
  var token = String(env.CROPSUPPORT_LEADS_TOKEN || "");
  if (!url || !token) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "authorization": "Bearer " + token,
        "content-type": "application/json"
      },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(4000)
    });
  } catch (e) {
    // The confirmation mail already went out. The company copy is the backup.
  }
}
