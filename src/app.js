import { JsonDatabase } from "./persistence/database.js";
import { UserRepository } from "./repositories/user-repository.js";
import { RecordRepository } from "./repositories/record-repository.js";
import { AuthService } from "./services/auth-service.js";
import { UserService } from "./services/user-service.js";
import { RecordService } from "./services/record-service.js";
import { DashboardService } from "./services/dashboard-service.js";
import { createRouter } from "./http/router.js";
import { AppError } from "./domain/errors.js";
import { readJsonBody, sendJson } from "./lib/http.js";

export async function createApp(config) {
  const database = new JsonDatabase(config.dataFilePath);
  await database.initialize();

  const userRepository = new UserRepository(database);
  const recordRepository = new RecordRepository(database);

  const authService = new AuthService(userRepository);
  const userService = new UserService(userRepository);
  const recordService = new RecordService(recordRepository);
  const dashboardService = new DashboardService(recordRepository);

  const router = createRouter({
    authService,
    userService,
    recordService,
    dashboardService,
    readJsonBody,
  });

  return {
    async handler(request, response) {
      try {
        await router(request, response);
      } catch (error) {
        if (error instanceof AppError) {
          return sendJson(response, error.statusCode, {
            error: {
              message: error.message,
              details: error.details,
            },
          });
        }

        console.error(error);
        return sendJson(response, 500, {
          error: {
            message: "Internal server error",
          },
        });
      }
    },
    database,
  };
}
