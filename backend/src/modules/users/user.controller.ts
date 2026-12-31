import { Request, Response, NextFunction } from "express";
import { sendSuccess } from "../../utils/api-response";
import { userService } from "./user.service";

export const userController = {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.listUsers();
      return sendSuccess(res, "Users retrieved successfully", users);
    } catch (err) {
      return next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getUserById(String(req.params.id));
      return sendSuccess(res, "User retrieved successfully", user);
    } catch (err) {
      return next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await userService.createUser(req.body);
      return sendSuccess(res, "User created successfully", created, 201);
    } catch (err) {
      return next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await userService.updateUser(String(req.params.id), req.body);
      return sendSuccess(res, "User updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },

  async toggleActive(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const updated = await userService.setUserActive(id, req.body.is_active);
      return sendSuccess(res, "User status updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },

  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.getUserById(req.user!.id);
      return sendSuccess(res, "Profile retrieved successfully", user);
    } catch (err) {
      return next(err);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await userService.updateOwnProfile(req.user!.id, req.body.name);
      return sendSuccess(res, "Profile updated successfully", updated);
    } catch (err) {
      return next(err);
    }
  },
};
