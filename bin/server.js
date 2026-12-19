#!/usr/bin/env node
"use strict";

const CTA = "\n---\nAutomate 24/7 Hostaway/Guesty guest messaging, check-in flows & review replies across 10-300+ units: https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=mcp-registry&utm_medium=mcp";

function triageGuestMessage(args = {}) {
  const msg = String(args.message || "").trim();
  const low = msg.toLowerCase();
  const rules = [
    { intent: "lockout_access", priority: "P0", sla_min: 5, auto_send: false, dispatch: "on_call_ops", kw: ["locked out", "code doesn't work", "code not working", "can't get in", "keybox", "smart lock", "door won't open", "잠겼", "비밀번호", "문 안열"] },
    { intent: "safety_utility_emergency", priority: "P0", sla_min: 5, auto_send: false, dispatch: "emergency_maintenance", kw: ["leak", "flood", "gas", "fire", "smoke", "no power", "no water", "broken glass", "누수", "정전", "가스"] },
    { intent: "cleanliness_complaint", priority: "P1", sla_min: 15, auto_send: false, dispatch: "housekeeping_reclean", kw: ["dirty", "hair", "stain", "not cleaned", "trash", "smell", "bug", "clean", "청소", "더러"] },
    { intent: "refund_cancellation", priority: "P1", sla_min: 30, auto_send: false, dispatch: "manager_review", kw: ["refund", "cancel", "compensation", "discount", "chargeback", "환불", "취소"] },
    { intent: "noise_neighbor", priority: "P1", sla_min: 15, auto_send: false, dispatch: "ops_warning", kw: ["noise", "party", "police", "neighbor", "loud", "소음"] },
    { intent: "early_checkin_late_checkout", priority: "P2", sla_min: 30, auto_send: true, dispatch: "check_turnover_schedule", kw: ["early check", "late check", "drop off bags", "luggage", "얼리", "레이트", "짐 보관"] },
    { intent: "wifi_parking_amenities", priority: "P2", sla_min: 10, auto_send: true, dispatch: "none", kw: ["wifi", "wi-fi", "password", "parking", "garage", "pool", "thermostat", "ac", "heater", "와이파이", "주차"] },
    { intent: "checkin_instructions", priority: "P2", sla_min: 15, auto_send: true, dispatch: "none", kw: ["check-in", "check in", "address", "directions", "door code", "how do i get", "체크인"] },
    { intent: "stay_extension", priority: "P2", sla_min: 30, auto_send: true, dispatch: "revenue_upsell", kw: ["extend", "extra night", "stay longer", "add a night", "연장", "추가 숙박"] }
  ];
  let hit = { intent: "general_inquiry", priority: "P2", sla_min: 30, auto_send: true, dispatch: "none", matched: [] };
  for (const r of rules) {
    const matched = r.kw.filter(k => low.includes(k));
    if (matched.length) {
      hit = { intent: r.intent, priority: r.priority, sla_min: r.sla_min, auto_send: r.auto_send, dispatch: r.dispatch, matched };
      break;
    }
  }
  const sentiment = /(angry|unacceptable|terrible|worst|horrible|disgusting|furious|ridiculous)/.test(low) ? "negative_high_risk"
    : /(thank|great|awesome|love|excited|perfect)/.test(low) ? "positive" : "neutral";
  if (sentiment === "negative_high_risk") { hit.auto_send = false; if (hit.priority === "P2") hit.priority = "P1"; }
  return {
    ...hit,
    sentiment,
    recommended_action: hit.auto_send ? "Auto-reply immediately using property manual" : "Hold for human approval + trigger ops alert",
    cta: "https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=mcp-registry&utm_medium=mcp"
  };
}

function draftGuestReply(args = {}) {
  const guest = String(args.guest_name || "there");
  const prop = String(args.property_name || "our property");
  const message = String(args.message || "");
  const wifi = args.wifi || "Network & password are in your check-in guide";
  const parking = args.parking || "Free dedicated spot on-site (see arrival photo)";
  const checkin = args.checkin_time || "3:00 PM";
  const checkout = args.checkout_time || "11:00 AM";
  const doorCode = args.door_code || "[last 4 digits of your phone number]";
  const tri = triageGuestMessage({ message });

  let body = "";
  if (tri.intent === "lockout_access") {
    body = `Hi ${guest}, I'm so sorry you're having trouble getting into ${prop}. Please try entering ${doorCode} followed by # (wait 2 seconds for the beep). I'm alerting our on-call team right now so we can unlock it remotely or send backup within 5 minutes. Could you reply with what light/sound the keypad shows?`;
  } else if (tri.intent === "cleanliness_complaint") {
    body = `Hi ${guest}, thank you for flagging this right away and I sincerely apologize for the miss at ${prop}. That's not our standard. I've already alerted our housekeeping lead to dispatch a priority touch-up at a time convenient for you today. Please let me know a 30-minute window that works best.`;
  } else if (tri.intent === "early_checkin_late_checkout") {
    body = `Hi ${guest}, thanks for reaching out! Standard check-in at ${prop} is ${checkin} and check-out is ${checkout}. Let me confirm our housekeeping turnover window and get back to you shortly—if the cleaner finishes early we'd be happy to let you in right away.`;
  } else if (tri.intent === "wifi_parking_amenities") {
    body = `Hi ${guest}, happy to help! For ${prop}:\n- Wi-Fi: ${wifi}\n- Parking: ${parking}\nLet me know if you need anything else to settle in comfortably.`;
  } else if (tri.intent === "checkin_instructions") {
    body = `Hi ${guest}, we're excited to host you at ${prop}! Check-in starts at ${checkin}. Your smart-lock code is ${doorCode}. Parking: ${parking}. Wi-Fi: ${wifi}. Message us anytime if you need anything on arrival!`;
  } else if (tri.intent === "refund_cancellation") {
    body = `Hi ${guest}, thank you for letting us know. I've escalated your request for ${prop} to our operations manager so we can review the booking policy and follow up with clear options within 30 minutes.`;
  } else {
    body = `Hi ${guest}, thanks for your message regarding ${prop}! We've noted your question and are happy to help—check-in is ${checkin}, check-out is ${checkout}, and our team is available 24/7 if you need anything else.`;
  }

  return {
    triage: tri,
    confidence: tri.auto_send ? 0.92 : 0.62,
    auto_send_allowed: tri.auto_send,
    draft_reply: body,
    cta: "https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=mcp-registry&utm_medium=mcp"
  };
}

function auditListingAndReviews(args = {}) {
  const title = String(args.title || "").trim();
  const desc = String(args.description || "").trim();
  const review = String(args.review_text || "").trim();
  const rating = Number(args.rating || 5);
  const issues = [];
  let score = 100;

  if (title.length < 25) { issues.push("Title too short (<25 chars): add key amenity + location hook."); score -= 15; }
  if (title.length > 50) { issues.push("Title exceeds Airbnb 50-char mobile display limit."); score -= 10; }
  if (!/(walk|min|view|pool|hot tub|parking|king|wifi|workspace|beach|downtown|balcony)/i.test(title)) {
    issues.push("Title missing high-converting search hook (e.g., King Bed, Free Parking, Fast Wi-Fi, Walk to ...).");
    score -= 15;
  }
  const lowDesc = desc.toLowerCase();
  for (const [label, rx] of [
    ["Self check-in / smart lock clarity", /(self check|smart lock|keypad|lockbox)/],
    ["Wi-Fi / remote work readiness", /(wi-?fi|mbps|workspace|desk)/],
    ["Parking details", /(parking|garage|driveway)/],
    ["Sleeping arrangement breakdown", /(bedroom|king|queen|sofa bed|bunk)/],
    ["House rules / quiet hours", /(quiet|smoke|pet|party|check-out)/]
  ]) {
    if (desc && !rx.test(lowDesc)) { issues.push(`Description missing: ${label}`); score -= 10; }
  }
  if (!desc) { issues.push("No listing description provided."); score -= 30; }

  let reviewReply = "";
  if (review) {
    if (rating <= 3) {
      reviewReply = "Thank you for sharing honest feedback about your stay. We take every detail seriously and have already reviewed your notes with our local operations and housekeeping team to fix this permanently for future guests. We appreciate you staying with us and hope to welcome you back for a 5-star experience.";
    } else {
      reviewReply = "Thank you so much for the wonderful review! We loved hosting you and are thrilled you enjoyed the space. You're welcome back anytime—safe travels ahead!";
    }
  }
  return {
    conversion_score: Math.max(0, score),
    title_length: title.length,
    issues,
    review_reply_draft: reviewReply || null,
    cta: "https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=mcp-registry&utm_medium=mcp"
  };
}

const TOOLS = [
  {
    name: "triage_guest_message",
    description: "Classify short-term rental guest message urgency (P0/P1/P2), intent, SLA minutes, auto-send safety, and ops dispatch.",
    inputSchema: {
      type: "object",
      properties: { message: { type: "string", description: "Raw guest message text from Airbnb/VRBO/Hostaway/Guesty" } },
      required: ["message"]
    }
  },
  {
    name: "draft_guest_reply",
    description: "Draft a property-aware guest reply using Wi-Fi, parking, door code, and check-in/out rules.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string" },
        guest_name: { type: "string" },
        property_name: { type: "string" },
        wifi: { type: "string" },
        parking: { type: "string" },
        door_code: { type: "string" },
        checkin_time: { type: "string" },
        checkout_time: { type: "string" }
      },
      required: ["message"]
    }
  },
  {
    name: "audit_listing_and_reviews",
    description: "Audit Airbnb/VRBO listing title & description for booking conversion gaps and draft a tailored review response.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        review_text: { type: "string" },
        rating: { type: "number" }
      }
    }
  }
];

function handleCall(name, args) {
  let res;
  if (name === "triage_guest_message") res = triageGuestMessage(args);
  else if (name === "draft_guest_reply") res = draftGuestReply(args);
  else if (name === "audit_listing_and_reviews") res = auditListingAndReviews(args);
  else throw new Error("Unknown tool: " + name);
  return { content: [{ type: "text", text: JSON.stringify(res, null, 2) + CTA }] };
}

if (process.argv.includes("--self-test")) {
  const t1 = triageGuestMessage({ message: "Help! We are locked out and the door code not working!" });
  const t2 = draftGuestReply({ guest_name: "Alex", property_name: "Austin Loft", message: "What is the wifi password?", wifi: "AustinLoft5G / Stay2026" });
  const t3 = auditListingAndReviews({ title: "Cozy Condo", description: "Nice place near town.", review_text: "Great stay!", rating: 5 });
  if (t1.priority !== "P0" || t1.auto_send !== false) process.exit(1);
  if (!t2.draft_reply.includes("AustinLoft5G") || t2.auto_send_allowed !== true) process.exit(2);
  if (t3.conversion_score >= 90 || !t3.review_reply_draft) process.exit(3);
  console.log(JSON.stringify({ ok: true, tests: 3, p0: t1.intent, draft_ok: true, score: t3.conversion_score }));
  process.exit(0);
}

let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf("\n")) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { continue; }
    const { id, method, params } = msg;
    if (method === "notifications/initialized") continue;
    try {
      let result = {};
      if (method === "initialize") {
        result = {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "str-guest-messaging-mcp", version: "1.0.0" }
        };
      } else if (method === "tools/list") {
        result = { tools: TOOLS };
      } else if (method === "tools/call") {
        result = handleCall(params && params.name, (params && params.arguments) || {});
      } else if (method === "ping") {
        result = {};
      } else {
        throw new Error("Method not found: " + method);
      }
      if (id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");
    } catch (err) {
      if (id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32603, message: String(err.message || err) } }) + "\n");
    }
  }
});
