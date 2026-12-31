import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { BadRequestError, UnauthorizedError } from "../../utils/errors";
import { userRepository } from "../users/user.repository";
import { ChangePasswordInput, LoginInput } from "./auth.validation";

export const authService = {
  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !user.is_active) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const match = await bcrypt.compare(input.password, user.password_hash);
    if (!match) {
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
