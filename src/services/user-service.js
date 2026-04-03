import { AppError, NotFoundError } from "../domain/errors.js";
import { UserStatuses } from "../domain/roles.js";
import { validateUserCreate, validateUserUpdate } from "../lib/validation.js";

function sanitizeUser(user) {
  const { apiKey, ...safeUser } = user;
  return safeUser;
}

export class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async listUsers() {
    const users = await this.userRepository.findAll();
    return users.map(sanitizeUser);
  }

  async getProfile(currentUser) {
    return sanitizeUser(currentUser);
  }

  async createUser(payload) {
    validateUserCreate(payload);

    const existingUser = await this.userRepository.findByEmail(payload.email);
    if (existingUser) {
      throw new AppError(409, "A user with this email already exists");
    }

    const user = await this.userRepository.create({
      ...payload,
      status: payload.status ?? UserStatuses.ACTIVE,
    });

    return user;
  }

  async updateUser(id, payload) {
    validateUserUpdate(payload);

    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundError("User not found");
    }

    if (payload.email && payload.email.toLowerCase() !== existingUser.email) {
      const conflictingUser = await this.userRepository.findByEmail(payload.email);
      if (conflictingUser && conflictingUser.id !== id) {
        throw new AppError(409, "A user with this email already exists");
      }
    }

    const updatedUser = await this.userRepository.update(id, payload);
    return sanitizeUser(updatedUser);
  }
}
