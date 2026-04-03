import fs from "node:fs/promises";
import path from "node:path";
import { generateApiKey } from "../lib/crypto.js";
import { Roles, UserStatuses } from "../domain/roles.js";

function createSeedData() {
  return {
    meta: {
      nextUserId: 4,
      nextRecordId: 7,
    },
    users: [
      {
        id: 1,
        name: "Admin User",
        email: "admin@finscope.local",
        role: Roles.ADMIN,
        status: UserStatuses.ACTIVE,
        apiKey: "admin-demo-key",
        createdAt: "2026-04-01T09:00:00.000Z",
        updatedAt: "2026-04-01T09:00:00.000Z",
      },
      {
        id: 2,
        name: "Analyst User",
        email: "analyst@finscope.local",
        role: Roles.ANALYST,
        status: UserStatuses.ACTIVE,
        apiKey: "analyst-demo-key",
        createdAt: "2026-04-01T09:05:00.000Z",
        updatedAt: "2026-04-01T09:05:00.000Z",
      },
      {
        id: 3,
        name: "Viewer User",
        email: "viewer@finscope.local",
        role: Roles.VIEWER,
        status: UserStatuses.ACTIVE,
        apiKey: "viewer-demo-key",
        createdAt: "2026-04-01T09:10:00.000Z",
        updatedAt: "2026-04-01T09:10:00.000Z",
      },
    ],
    records: [
      {
        id: 1,
        amount: 25000,
        type: "income",
        category: "Consulting",
        date: "2026-03-02T00:00:00.000Z",
        notes: "Client retainer",
        createdByUserId: 1,
        createdAt: "2026-03-02T10:00:00.000Z",
        updatedAt: "2026-03-02T10:00:00.000Z",
      },
      {
        id: 2,
        amount: 4200,
        type: "expense",
        category: "Infrastructure",
        date: "2026-03-03T00:00:00.000Z",
        notes: "Cloud bill",
        createdByUserId: 1,
        createdAt: "2026-03-03T10:00:00.000Z",
        updatedAt: "2026-03-03T10:00:00.000Z",
      },
      {
        id: 3,
        amount: 18000,
        type: "income",
        category: "Subscriptions",
        date: "2026-03-14T00:00:00.000Z",
        notes: "Monthly recurring revenue",
        createdByUserId: 1,
        createdAt: "2026-03-14T12:00:00.000Z",
        updatedAt: "2026-03-14T12:00:00.000Z",
      },
      {
        id: 4,
        amount: 3500,
        type: "expense",
        category: "Payroll",
        date: "2026-03-16T00:00:00.000Z",
        notes: "Contractor payment",
        createdByUserId: 1,
        createdAt: "2026-03-16T15:00:00.000Z",
        updatedAt: "2026-03-16T15:00:00.000Z",
      },
      {
        id: 5,
        amount: 9000,
        type: "income",
        category: "Investments",
        date: "2026-04-01T00:00:00.000Z",
        notes: "Dividend payout",
        createdByUserId: 1,
        createdAt: "2026-04-01T08:00:00.000Z",
        updatedAt: "2026-04-01T08:00:00.000Z",
      },
      {
        id: 6,
        amount: 2700,
        type: "expense",
        category: "Marketing",
        date: "2026-04-02T00:00:00.000Z",
        notes: "Campaign spend",
        createdByUserId: 1,
        createdAt: "2026-04-02T14:00:00.000Z",
        updatedAt: "2026-04-02T14:00:00.000Z",
      },
    ],
  };
}

export class JsonDatabase {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async initialize() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch {
      await this.write(createSeedData());
    }
  }

  async read() {
    await this.initialize();
    const raw = await fs.readFile(this.filePath, "utf8");
    return JSON.parse(raw);
  }

  async write(data) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tempPath = `${this.filePath}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2));
    await fs.rename(tempPath, this.filePath);
  }

  async reset() {
    const data = createSeedData();
    await this.write(data);
    return data;
  }

  async transaction(mutator) {
    const data = await this.read();
    const result = await mutator(structuredClone(data));
    await this.write(result);
    return result;
  }

  createUserRecord(payload) {
    const now = new Date().toISOString();
    return {
      id: payload.id,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      role: payload.role,
      status: payload.status,
      apiKey: payload.apiKey ?? generateApiKey(),
      createdAt: now,
      updatedAt: now,
    };
  }
}
