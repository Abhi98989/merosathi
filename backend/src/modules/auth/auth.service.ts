import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { BadRequestError, UnauthorizedError } from "../../utils/errors";
import { userRepository } from "../users/user.repository";
import { ChangePasswordInput, LoginInput } from "./auth.validation";

// Precomputed dummy bcrypt hash to prevent timing-based email enumeration
const DUMMY_BCRYPT_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7e1H8l2tW1u3q5w6x7y8z9a0b1c2d3e";

export const authService = {
  async login(input: LoginInput, meta?: { ip?: string; requestId?: string }) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);

    if (!user || !user.is_active) {
      await bcrypt.compare(input.password, DUMMY_BCRYPT_HASH).catch(() => false);
      console.warn(
        JSON.stringify({
          level: "warn",
          event: "auth_login_failed",
          reason: !user ? "unknown_email" : "inactive_account",
          email: normalizedEmail,
          ip: meta?.ip ?? "unknown",
          requestId: meta?.requestId,
          timestamp: new Date().toISOString(),
        })
      );
      throw new UnauthorizedError("Invalid email or password");
    }

    const match = await bcrypt.compare(input.password, user.password_hash);
    if (!match) {
      console.warn(
        JSON.stringify({
          level: "warn",
          event: "auth_login_failed",
          reason: "invalid_password",
          email: normalizedEmail,
          ip: meta?.ip ?? "unknown",
          requestId: meta?.requestId,
          timestamp: new Date().toISOString(),
        })
      );
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as SignOptions
    );

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
      },
    };
  },

  async changePassword(userId: string, email: string, input: ChangePasswordInput) {
    if (input.current_password === input.new_password) {
      throw new BadRequestError("New password must be different from current password");
    }

    const user = await userRepository.findByEmail(email);
    if (!user || user.id !== userId) {
      throw new UnauthorizedError("Account not found");
    }

    const valid = await bcrypt.compare(input.current_password, user.password_hash);
    if (!valid) {
      throw new BadRequestError("Current password is incorrect");
    }

    const newHash = await bcrypt.hash(input.new_password, 12);
    await userRepository.updatePasswordHash(userId, newHash);
  },
};
