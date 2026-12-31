import { ConflictError, NotFoundError } from "../../utils/errors";
import { slugify } from "../../utils/slug";
import { categoryRepository } from "./category.repository";
import { CategoryUpsertInput } from "./category.validation";

export const categoryService = {
  async listCategories() {
    return categoryRepository.findAll();
  },

  async getCategoryBySlug(slug: string) {
    const category = await categoryRepository.findBySlug(slug);
    if (!category) throw new NotFoundError("Category not found");
    return category;
  },

  async createCategory(input: CategoryUpsertInput) {
    const slug = input.slug || slugify(input.name);
    const existing = await categoryRepository.findBySlug(slug);
    if (existing) {
      throw new ConflictError("A category with this slug already exists");
    }
    return categoryRepository.create({
      name: input.name,
      slug,
      description: input.description ?? null,
    });
  },

  async updateCategory(id: string, input: CategoryUpsertInput) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw new NotFoundError("Category not found");

    const slug = input.slug || slugify(input.name);
    const slugOwner = await categoryRepository.findBySlug(slug);
    if (slugOwner && slugOwner.id !== id) {
      throw new ConflictError("Another category already uses this slug");
    }

    const updated = await categoryRepository.update(id, {
      name: input.name,
      slug,
      description: input.description ?? null,
    });
    if (!updated) throw new NotFoundError("Category not found");
    return updated;
  },

  async deleteCategory(id: string) {
    const existing = await categoryRepository.findById(id);
    if (!existing) throw new NotFoundError("Category not found");

    const postCount = await categoryRepository.countPostsInCategory(id);
    if (postCount > 0) {
      throw new ConflictError(
        `Cannot delete category while ${postCount} post(s) still reference it. Reassign those posts first.`
      );
    }

    await categoryRepository.deleteById(id);
  },
};
