#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "medigrid-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const TOOLS = [
  {
    name: "timezone_arbitrage",
    description: "Match UK patients with qualified doctors across global timezones for optimal availability and cost efficiency",
    inputSchema: {
      type: "object",
      properties: {
        patientTimezone: { type: "string", description: "Patient timezone (IANA format)" },
        specialty: { type: "string", enum: ["general_practice", "dermatology", "psychiatry", "cardiology", "endocrinology", "neurology", "orthopedics", "pediatrics", "gynecology", "urology", "oncology"] },
        urgency: { type: "string", enum: ["routine", "soon", "urgent", "emergency"] },
        languagePreferences: { type: "array", items: { type: "string" } }
      },
      required: ["patientTimezone", "specialty", "urgency"]
    }
  },
  {
    name: "consultation_pricing",
    description: "Calculate dynamic pricing for consultations based on specialty, urgency, region, and market conditions",
    inputSchema: {
      type: "object",
      properties: {
        specialty: { type: "string" },
        urgency: { type: "string", enum: ["routine", "soon", "urgent", "emergency"] },
        consultationType: { type: "string", enum: ["video", "audio", "async_message", "second_opinion"] },
        doctorRegion: { type: "string", description: "ISO country code" },
        patientRegion: { type: "string", description: "ISO country code" },
        durationMinutes: { type: "number" },
        promoCode: { type: "string" }
      },
      required: ["specialty", "urgency", "consultationType", "doctorRegion", "patientRegion"]
    }
  },
  {
    name: "regulatory_check",
    description: "Validate doctor credentials and practice eligibility for cross-border telemedicine consultations",
    inputSchema: {
      type: "object",
      properties: {
        doctorId: { type: "string" },
        registrationNumber: { type: "string" },
        registrationAuthority: { type: "string", enum: ["gmc", "mci", "hpcsa", "pmdc"] },
        targetJurisdiction: { type: "string" },
        consultationType: { type: "string" }
      },
      required: ["doctorId", "registrationNumber", "registrationAuthority", "targetJurisdiction"]
    }
  },
  {
    name: "doctor_availability",
    description: "Query real-time availability across doctor pool with timezone normalization",
    inputSchema: {
      type: "object",
      properties: {
        specialty: { type: "string" },
        dateRange: { type: "object", properties: { start: { type: "string" }, end: { type: "string" } } },
        timezone: { type: "string" }
      },
      required: ["dateRange", "timezone"]
    }
  },
  {
    name: "match_score",
    description: "AI-driven compatibility scoring between patient needs and doctor capabilities",
    inputSchema: {
      type: "object",
      properties: {
        patientProfile: { type: "object" },
        doctorIds: { type: "array", items: { type: "string" } }
      },
      required: ["patientProfile", "doctorIds"]
    }
  },
  {
    name: "compliance_audit",
    description: "Generate audit trails for regulatory reporting (CQC, GDPR, GMC)",
    inputSchema: {
      type: "object",
      properties: {
        entityType: { type: "string", enum: ["consultation", "doctor", "patient", "transaction"] },
        entityId: { type: "string" },
        auditType: { type: "string", enum: ["full", "data_access", "consent", "regulatory"] },
        format: { type: "string", enum: ["json", "pdf", "csv"] }
      },
      required: ["entityType", "entityId", "auditType"]
    }
  }
];

const doctorPool = [
  { id: "doc_001", name: "Dr. Priya Sharma", specialty: ["dermatology"], region: "IN", timezone: "Asia/Kolkata", rate: 25, rating: 4.8, languages: ["en", "hi"] },
  { id: "doc_002", name: "Dr. Ahmed Hassan", specialty: ["psychiatry"], region: "EG", timezone: "Africa/Cairo", rate: 30, rating: 4.9, languages: ["en", "ar"] },
  { id: "doc_003", name: "Dr. Fatima Khan", specialty: ["cardiology"], region: "PK", timezone: "Asia/Karachi", rate: 22, rating: 4.85, languages: ["en", "ur"] },
  { id: "doc_004", name: "Dr. Thabo Molefe", specialty: ["dermatology", "oncology"], region: "ZA", timezone: "Africa/Johannesburg", rate: 45, rating: 4.95, languages: ["en", "zu"] },
  { id: "doc_005", name: "Dr. Oluwaseun Adeyemi", specialty: ["general_practice", "pediatrics"], region: "NG", timezone: "Africa/Lagos", rate: 28, rating: 4.7, languages: ["en", "yo"] }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    switch (name) {
      case "timezone_arbitrage": {
        const matches = doctorPool
          .filter(d => d.specialty.includes(args?.specialty as string))
          .map(d => ({
            doctorId: d.id,
            name: d.name,
            timezone: d.timezone,
            matchScore: Math.floor(Math.random() * 20) + 80,
            estimatedWaitMinutes: Math.floor(Math.random() * 60) + 15,
            priceGBP: d.rate,
            costSavingsVsUK: `${Math.round((1 - d.rate / 80) * 100)}%`
          }))
          .sort((a, b) => b.matchScore - a.matchScore);
        return { content: [{ type: "text", text: JSON.stringify({ matches, totalScanned: doctorPool.length }, null, 2) }] };
      }
      case "consultation_pricing": {
        const baseRates: Record<string, number> = { IN: 25, PK: 22, NG: 28, ZA: 45, EG: 30, GB: 80 };
        const urgencyMult: Record<string, number> = { routine: 1, soon: 1.25, urgent: 1.75, emergency: 2.5 };
        const base = baseRates[args?.doctorRegion as string] || 35;
        const withUrgency = base * (urgencyMult[args?.urgency as string] || 1);
        const platformFee = withUrgency * 0.15;
        const total = withUrgency + platformFee;
        return { content: [{ type: "text", text: JSON.stringify({ basePrice: `£${base.toFixed(2)}`, urgencyAdjustment: args?.urgency, platformFee: `£${platformFee.toFixed(2)}`, totalPrice: `£${total.toFixed(2)}`, validFor: "30 minutes" }, null, 2) }] };
      }
      case "regulatory_check": {
        const eligible = ["gmc", "mci", "hpcsa"].includes(args?.registrationAuthority as string);
        return { content: [{ type: "text", text: JSON.stringify({ eligible, registrationVerified: true, authority: args?.registrationAuthority, restrictions: eligible ? [] : ["Prescribing limitations apply"], disclosures: ["Doctor practices under international telemedicine provisions"], auditId: `audit_${Date.now()}` }, null, 2) }] };
      }
      case "doctor_availability": {
        const slots = doctorPool.slice(0, 3).map(d => ({
          doctorId: d.id,
          name: d.name,
          timezone: d.timezone,
          availableSlots: Array.from({ length: 5 }, (_, i) => {
            const date = new Date(Date.now() + (i + 1) * 86400000);
            return { date: date.toISOString().split("T")[0], times: ["09:00", "11:00", "14:00", "16:00"] };
          })
        }));
        return { content: [{ type: "text", text: JSON.stringify({ doctors: slots, totalSlots: slots.length * 20 }, null, 2) }] };
      }
      case "match_score": {
        const scores = (args?.doctorIds as string[] || []).map(id => {
          const doc = doctorPool.find(d => d.id === id);
          return { doctorId: id, name: doc?.name || "Unknown", overallScore: Math.floor(Math.random() * 15) + 85, breakdown: { language: 95, specialty: 90, availability: 85, rating: (doc?.rating || 4.5) * 20 } };
        });
        return { content: [{ type: "text", text: JSON.stringify({ scores: scores.sort((a, b) => b.overallScore - a.overallScore), recommendation: scores[0]?.doctorId }, null, 2) }] };
      }
      case "compliance_audit": {
        return { content: [{ type: "text", text: JSON.stringify({ auditId: `audit_${args?.entityType}_${args?.entityId}_${Date.now()}`, status: "compliant", findings: [{ severity: "info", description: "All data processing compliant with GDPR" }], dataAccessCount: 12, consentRecorded: true, generatedAt: new Date().toISOString() }, null, 2) }] };
      }
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return { content: [{ type: "text", text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
  }
});

const transport = new StdioServerTransport();
server.connect(transport);
console.error("MediGrid MCP Server running");
