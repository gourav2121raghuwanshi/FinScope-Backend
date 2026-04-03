import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import { createApp } from "../src/app.js";

async function createTestServer() {
  const dataFilePath = path.join(
    os.tmpdir(),
    `finscope-test-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
  );

  const app = await createApp({
    dataFilePath,
  });

  const server = http.createServer(app.handler);

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  const baseUrl = `http://${address.address}:${address.port}`;

  async function cleanup() {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    await fs.rm(dataFilePath, { force: true });
  }

  return { baseUrl, cleanup };
}

function headers(apiKey) {
  return {
    "content-type": "application/json",
    "x-api-key": apiKey,
  };
}

test("health endpoint is public", async () => {
  const { baseUrl, cleanup } = await createTestServer();

  try {
    const response = await fetch(`${baseUrl}/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  } finally {
    await cleanup();
  }
});

test("viewer can access dashboard but not records", async () => {
  const { baseUrl, cleanup } = await createTestServer();

  try {
    const dashboardResponse = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: headers("viewer-demo-key"),
    });
    assert.equal(dashboardResponse.status, 200);

    const recordsResponse = await fetch(`${baseUrl}/api/records`, {
      headers: headers("viewer-demo-key"),
    });
    assert.equal(recordsResponse.status, 403);
  } finally {
    await cleanup();
  }
});

test("admin can create and update a financial record", async () => {
  const { baseUrl, cleanup } = await createTestServer();

  try {
    const createResponse = await fetch(`${baseUrl}/api/records`, {
      method: "POST",
      headers: headers("admin-demo-key"),
      body: JSON.stringify({
        amount: 1200,
        type: "expense",
        category: "Travel",
        date: "2026-04-03",
        notes: "Client meeting",
      }),
    });

    assert.equal(createResponse.status, 201);
    const created = await createResponse.json();
    assert.equal(created.data.category, "Travel");

    const updateResponse = await fetch(`${baseUrl}/api/records/${created.data.id}`, {
      method: "PATCH",
      headers: headers("admin-demo-key"),
      body: JSON.stringify({
        notes: "Client meeting and hotel",
      }),
    });

    assert.equal(updateResponse.status, 200);
    const updated = await updateResponse.json();
    assert.equal(updated.data.notes, "Client meeting and hotel");
  } finally {
    await cleanup();
  }
});

test("analyst can read records but cannot create them", async () => {
  const { baseUrl, cleanup } = await createTestServer();

  try {
    const listResponse = await fetch(`${baseUrl}/api/records`, {
      headers: headers("analyst-demo-key"),
    });
    assert.equal(listResponse.status, 200);

    const createResponse = await fetch(`${baseUrl}/api/records`, {
      method: "POST",
      headers: headers("analyst-demo-key"),
      body: JSON.stringify({
        amount: 200,
        type: "income",
        category: "Misc",
        date: "2026-04-03",
      }),
    });
    assert.equal(createResponse.status, 403);
  } finally {
    await cleanup();
  }
});

test("admin can create users and dashboard summary returns aggregates", async () => {
  const { baseUrl, cleanup } = await createTestServer();

  try {
    const createUserResponse = await fetch(`${baseUrl}/api/users`, {
      method: "POST",
      headers: headers("admin-demo-key"),
      body: JSON.stringify({
        name: "Priya Sharma",
        email: "priya@example.com",
        role: "viewer",
      }),
    });

    assert.equal(createUserResponse.status, 201);
    const createdUser = await createUserResponse.json();
    assert.ok(createdUser.data.apiKey);

    const summaryResponse = await fetch(`${baseUrl}/api/dashboard/summary`, {
      headers: headers("admin-demo-key"),
    });

    assert.equal(summaryResponse.status, 200);
    const summary = await summaryResponse.json();
    assert.equal(summary.data.totalIncome, 52000);
    assert.equal(summary.data.totalExpenses, 10400);
    assert.equal(summary.data.netBalance, 41600);
  } finally {
    await cleanup();
  }
});
