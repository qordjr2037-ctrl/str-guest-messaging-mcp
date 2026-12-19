# StayOps — Short-Term Rental Guest Messaging MCP Server (`str-guest-messaging-mcp`)

> **Free 5-Second Online Airbnb & VRBO Guest Messaging Triage & Check-In Checklist (No Signup):** [Try Free in Browser ->](https://qordjr2037-ctrl.github.io/str-guest-messaging-mcp/?utm_source=gh-readme) | Lightweight **Hospitable / Hostaway alternative** for short-term rental hosts: [Start Free Trial ->](https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=gh-readme)


[![Trust Score](https://glama.ai/mcp/servers/@qordjr2037-ctrl/str-guest-messaging-mcp/badges/score.svg)](https://glama.ai/mcp/servers/@qordjr2037-ctrl/str-guest-messaging-mcp)

Zero-dependency offline MCP server for **Airbnb, VRBO, Hostaway, and Guesty** short-term rental property managers.

- **Free Browser Tool**: https://qordjr2037-ctrl.github.io/str-guest-messaging-mcp/
- **Full 24/7 Hostaway/Guesty Automation (StayOps)**: https://4eok.185.8.106.224.sslip.io/h/N106?utm_source=github&utm_medium=readme

## Tools

| Tool | What it does |
|---|---|
| `triage_guest_message` | Classifies guest message urgency (`P0`/`P1`/`P2`), intent (lockout, cleanliness, refund, Wi-Fi, early check-in), SLA minutes, auto-send safety & ops dispatch |
| `draft_guest_reply` | Generates property-aware guest replies using check-in code, Wi-Fi, parking & house rules |
| `audit_listing_and_reviews` | Scores Airbnb/VRBO title & description for booking conversion gaps and drafts review replies |

## Quick Start

```bash
node bin/server.js --self-test
```

Or install the `.mcpb` desktop bundle from [Releases](https://github.com/qordjr2037-ctrl/str-guest-messaging-mcp/releases) into Claude Desktop.

## License

MIT
