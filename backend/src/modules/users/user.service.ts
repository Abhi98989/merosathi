import bcrypt from "bcrypt";
import { ConflictError, NotFoundError } from "../../utils/errors";
import { UserRole } from "../../middleware/auth.middleware";
import { userRepository } from "./user.repository";

export const userService = {
  async listUsers() {
    return userRepository.findAll();
  },

  async getUserById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError("User not found");
    return user;
  },

  async createUser(input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new ConflictError("A user with this email already exists");
    }
    const passwordHash = await bcrypt.hash(input.password, 12);
    return userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    });
  },

  async updateUser(
    id: string,
    input: { name?: string; role?: UserRole; password?: string }
  ) {
    const target = await userRepository.findById(id);
    if (!target) throw new NotFoundError("User not found");

    // Protect last active administrator from being demoted
    if (target.role === "admin" && target.is_active && input.role && input.role !== "admin") {
      const activeAdmins = await userRepository.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new ConflictError("Cannot demote the last active administrator");
      }
    }

    const passwordHash = input.password ? await bcrypt.hash(input.password, 12) : undefined;
    const updated = await userRepository.updateUser(id, {
      name: input.name,
      role: input.role,
      passwordHash,
    });
    if (!updated) throw new NotFoundError("User not found");
    return updated;
  },

  async updateOwnProfile(userId: string, name: string) {
    const updated = await userRepository.updateUser(userId, { name });
    if (!updated) throw new NotFoundError("User not found");
    return updated;
  },

  async setUserActive(id: string, isActive: boolean) {
    const target = await userRepository.findById(id);
    if (!target) throw new NotFoundError("User not found");

    // Protect last active administrator from deactivation
    if (!isActive && target.role === "admin" && target.is_active) {
      const activeAdmins = await userRepository.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new ConflictError("Cannot deactivate the last active administrator");
      }
    }

    const updated = await userRepository.updateActiveStatus(id, isActive);
    if (!updated) throw new NotFoundError("User not found");
    return updated;
  },
};
