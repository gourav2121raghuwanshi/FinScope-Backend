import { URL } from "node:url";
import { AppError, NotFoundError } from "../domain/errors.js";
import { sendJson, sendNoContent } from "../lib/http.js";

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function extractId(segment) {
  const id = Number.parseInt(segment, 10);

  if (Number.isNaN(id)) {
    throw new AppError(400, "Invalid resource id");
  }

  return id;
}

function parseRecordFilters(searchParams) {
  const filters = {};

  if (searchParams.get("type")) {
    filters.type = searchParams.get("type");
  }

  if (searchParams.get("category")) {
    filters.category = searchParams.get("category");
  }

  if (searchParams.get("from")) {
    filters.from = searchParams.get("from");
  }

  if (searchParams.get("to")) {
    filters.to = searchParams.get("to");
  }

  return filters;
}

export function createRouter({
  authService,
  userService,
  recordService,
  dashboardService,
  readJsonBody,
}) {
  return async function route(request, response) {
    const requestUrl = new URL(request.url, "http://localhost");
    const pathname = normalizePath(requestUrl.pathname);

    if (request.method === "GET" && pathname === "/health") {
      return sendJson(response, 200, { status: "ok" });
    }

    const currentUser = await authService.authenticate(request.headers);

    if (request.method === "GET" && pathname === "/api/me") {
      return sendJson(response, 200, {
        data: await userService.getProfile(currentUser),
      });
    }

    if (request.method === "GET" && pathname === "/api/users") {
      authService.ensurePermission(currentUser, "users:read");
      return sendJson(response, 200, {
        data: await userService.listUsers(),
      });
    }

    if (request.method === "POST" && pathname === "/api/users") {
      authService.ensurePermission(currentUser, "users:create");
      const payload = await readJsonBody(request);
      const createdUser = await userService.createUser(payload);
      return sendJson(response, 201, { data: createdUser });
    }

    if (request.method === "PATCH" && pathname.startsWith("/api/users/")) {
      authService.ensurePermission(currentUser, "users:update");
      const id = extractId(pathname.split("/").at(-1));
      const payload = await readJsonBody(request);
      return sendJson(response, 200, {
        data: await userService.updateUser(id, payload),
      });
    }

    if (request.method === "GET" && pathname === "/api/records") {
      authService.ensurePermission(currentUser, "records:read");
      return sendJson(response, 200, {
        data: await recordService.listRecords(parseRecordFilters(requestUrl.searchParams)),
      });
    }

    if (request.method === "POST" && pathname === "/api/records") {
      authService.ensurePermission(currentUser, "records:create");
      const payload = await readJsonBody(request);
      const record = await recordService.createRecord(payload, currentUser);
      return sendJson(response, 201, { data: record });
    }

    if (pathname.startsWith("/api/records/")) {
      const id = extractId(pathname.split("/").at(-1));

      if (request.method === "GET") {
        authService.ensurePermission(currentUser, "records:read");
        return sendJson(response, 200, {
          data: await recordService.getRecord(id),
        });
      }

      if (request.method === "PATCH") {
        authService.ensurePermission(currentUser, "records:update");
        const payload = await readJsonBody(request);
        return sendJson(response, 200, {
          data: await recordService.updateRecord(id, payload),
        });
      }

      if (request.method === "DELETE") {
        authService.ensurePermission(currentUser, "records:delete");
        await recordService.deleteRecord(id);
        return sendNoContent(response);
      }
    }

    if (request.method === "GET" && pathname === "/api/dashboard/summary") {
      authService.ensurePermission(currentUser, "dashboard:read");
      return sendJson(response, 200, {
        data: await dashboardService.getSummary(),
      });
    }

    throw new NotFoundError("Route not found");
  };
}
