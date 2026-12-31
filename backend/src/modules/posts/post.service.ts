import { env } from "../../config/env";
import { AuthUser } from "../../middleware/auth.middleware";
import { BadRequestError, ForbiddenError, NotFoundError } from "../../utils/errors";
import { sanitizeArticleHtml, stripHtmlToText } from "../../utils/html-sanitizer";
import { slugify } from "../../utils/slug";
import { categoryRepository } from "../categories/category.repository";
import { postRepository } from "./post.repository";
import {
  CreatePostInput,
  LanguageCode,
  POST_LIMITS,
  PostStatus,
  UpdatePostInput,
} from "./post.validation";

function assertEditorCanSetStatus(actor: AuthUser, status?: PostStatus) {
  if (!status || actor.role === "admin") return;
  if (status === "archived") {
    throw new ForbiddenError("Only administrators may archive posts");
  }
  if (status === "published" && !env.EDITOR_CAN_PUBLISH) {
    throw new ForbiddenError("Editors require publish permission to publish posts");
  }
}

export const postService = {
  async listPublicPosts(params: {
    lang: LanguageCode;
    page: number;
    limit: number;
    categorySlug?: string;
    search?: string;
  }) {
    return postRepository.findPublicList(params);
  },

  async listPublicPostsByCategory(params: {
    categorySlug: string;
    lang: LanguageCode;
    page: number;
    limit: number;
  }) {
    const category = await categoryRepository.findBySlug(params.categorySlug);
    if (!category) throw new NotFoundError("Category not found");
    return postRepository.findPublicList({
      lang: params.lang,
      page: params.page,
      limit: params.limit,
      categorySlug: params.categorySlug,
    });
  },

  async getPublicPostBySlug(lang: LanguageCode, slug: string) {
    const post = await postRepository.findPublicBySlug(lang, slug);
    if (!post) throw new NotFoundError("Published post not found for this language");
    return post;
  },

  async listAdminPosts(params: {
    page: number;
    limit: number;
    status?: PostStatus;
    categoryId?: string;
    lang?: "en" | "ne" | "both";
    sort?: "newest" | "oldest";
    search?: string;
  }) {
    return postRepository.findAdminList(params);
  },

  async getAdminPostById(id: string) {
    const post = await postRepository.findById(id);
    if (!post) throw new NotFoundError("Post not found");
    return post;
  },

  async createPost(input: CreatePostInput, actor: AuthUser) {
    assertEditorCanSetStatus(actor, input.status);

    const category = await categoryRepository.findById(input.category_id);
    if (!category) throw new NotFoundError("Referenced category does not exist");

    const sanitizedTranslations = input.translations.map((t) => {
      const cleanedContent = sanitizeArticleHtml(t.content);
      if (input.status === "published") {
        const plainLen = stripHtmlToText(cleanedContent).length;
        if (plainLen < POST_LIMITS.BODY_MIN_PUBLISH) {
          throw new BadRequestError(
            `Published article body must be at least ${POST_LIMITS.BODY_MIN_PUBLISH} characters after sanitization`
          );
        }
      }
      return {
        language_code: t.language_code,
        title: t.title,
        slug: t.slug || slugify(t.title),
        excerpt: t.excerpt ?? null,
        content: cleanedContent,
        meta_title: t.meta_title ?? null,
        meta_description: t.meta_description ?? null,
      };
    });

    const publishedAt =
      input.status === "published"
        ? input.published_at
          ? new Date(input.published_at)
          : new Date()
        : input.published_at
          ? new Date(input.published_at)
          : null;

    return postRepository.createWithTransaction({
      categoryId: input.category_id,
      authorId: actor.id,
      featuredImageId: input.featured_image_id ?? null,
      status: input.status,
      publishedAt,
      translations: sanitizedTranslations,
      media: input.media,
    });
  },

  async updatePost(postId: string, input: UpdatePostInput, actor: AuthUser) {
    assertEditorCanSetStatus(actor, input.status);

    const existing = await postRepository.findById(postId);
    if (!existing) throw new NotFoundError("Post not found");

    if (actor.role !== "admin" && existing.author_id !== actor.id) {
      throw new ForbiddenError("Editors can only modify their own posts");
    }

    if (input.category_id) {
      const category = await categoryRepository.findById(input.category_id);
      if (!category) throw new NotFoundError("Referenced category does not exist");
    }

    const sanitizedTranslations = input.translations?.map((t) => {
      const cleanedContent = sanitizeArticleHtml(t.content);
      if ((input.status ?? existing.status) === "published") {
        const plainLen = stripHtmlToText(cleanedContent).length;
        if (plainLen < POST_LIMITS.BODY_MIN_PUBLISH) {
          throw new BadRequestError(
            `Published article body must be at least ${POST_LIMITS.BODY_MIN_PUBLISH} characters after sanitization`
          );
        }
      }
      return {
        language_code: t.language_code,
        title: t.title,
        slug: t.slug || slugify(t.title),
        excerpt: t.excerpt ?? null,
        content: cleanedContent,
        meta_title: t.meta_title ?? null,
        meta_description: t.meta_description ?? null,
      };
    });

    const updated = await postRepository.updateWithTransaction(postId, {
      categoryId: input.category_id,
      hasFeaturedImageField: input.featured_image_id !== undefined,
      featuredImageId: input.featured_image_id ?? null,
      status: input.status,
      hasPublishedAtField: input.published_at !== undefined || input.status === "published",
      publishedAt:
        input.published_at !== undefined
          ? input.published_at
            ? new Date(input.published_at)
            : null
          : input.status === "published"
            ? new Date()
            : undefined,
      translations: sanitizedTranslations,
      media: input.media,
    });

    if (!updated) throw new NotFoundError("Post not found");
    return updated;
  },

  async updatePostStatus(postId: string, status: PostStatus, actor: AuthUser) {
    assertEditorCanSetStatus(actor, status);

    const existing = await postRepository.findById(postId);
    if (!existing) throw new NotFoundError("Post not found");

    if (actor.role !== "admin" && existing.author_id !== actor.id) {
      throw new ForbiddenError("Editors can only update status on their own posts");
    }

    if (status === "published") {
      const hasValidBody = existing.translations.some(
        (t) => stripHtmlToText(t.content).length >= POST_LIMITS.BODY_MIN_PUBLISH
      );
      if (!hasValidBody) {
        throw new BadRequestError(
          `Cannot publish post without at least ${POST_LIMITS.BODY_MIN_PUBLISH} characters of content`
        );
      }
    }

    const updated = await postRepository.updateStatus(postId, status);
    if (!updated) throw new NotFoundError("Post not found");
    return updated;
  },

  async deletePost(postId: string) {
    const deleted = await postRepository.deleteById(postId);
    if (!deleted) throw new NotFoundError("Post not found");
  },
};
