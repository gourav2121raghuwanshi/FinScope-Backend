import { AuthenticationError, AuthorizationError } from "../domain/errors.js";
import { RolePermissions, UserStatuses } from "../domain/roles.js";

export class AuthService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  extractApiKey(headers) {
    const authorization = headers.authorization;

    if (authorization?.startsWith("Bearer ")) {
      return authorization.slice("Bearer ".length).trim();
    }

    return headers["x-api-key"] ?? null;
  }

  async authenticate(headers) {
    const apiKey = this.extractApiKey(headers);

    if (!apiKey) {
      throw new AuthenticationError("Provide an API key via x-api-key or Authorization: Bearer <key>");
    }

    const user = await this.userRepository.findByApiKey(apiKey);

    if (!user) {
      throw new AuthenticationError("Invalid API key");
    }

    if (user.status !== UserStatuses.ACTIVE) {
      throw new AuthorizationError("User is inactive");
    }

    return user;
  }

  ensurePermission(user, permission) {
    const allowedPermissions = RolePermissions[user.role];

    if (!allowedPermissions?.has(permission)) {
      throw new AuthorizationError();
    }
  }
}
