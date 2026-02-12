# MediGrid MCP Server

Enterprise Healthcare Operations Protocol - AI-powered telemedicine platform for MediGrid Global.

## Tools

| Tool | Description |
|------|-------------|
| `timezone_arbitrage` | Match UK patients with global doctors for optimal availability |
| `consultation_pricing` | Dynamic pricing with specialty, urgency, and FX support |
| `regulatory_check` | Cross-border credential validation (GMC/MCI/HPCSA) |
| `doctor_availability` | Real-time timezone-normalized scheduling |
| `match_score` | AI-driven patient-doctor compatibility scoring |
| `compliance_audit` | CQC/GDPR audit trail generation |

## Installation
```bash
npm install && npm run build
```

## Claude Desktop Config
```json
{
  "mcpServers": {
    "medigrid": {
      "command": "node",
      "args": ["/Users/jude-ighomena/mcp-servers/medigrid-mcp-server/dist/index.js"]
    }
  }
}
```

## License

Proprietary - IRAVEN GROUP LIMITED © 2026
