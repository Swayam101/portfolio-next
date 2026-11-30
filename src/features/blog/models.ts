import mongoose, { Schema } from "mongoose";
import type { YamlBlogPost } from "./types";

const YamlBlogPostSchema = new Schema<YamlBlogPost>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    yaml: { type: String, required: true },
    yamlHindi: { type: String },
    yamlHinglish: { type: String },
    seriesSlug: { type: String, index: true },
    seriesDescription: { type: String },
    active: { type: Boolean, default: true, index: true },
    tags: { type: String },
    readTime: { type: String },
    date: { type: String },
    category: { type: String, index: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
    ogImage: { type: String },
  },
  { timestamps: true }
);

export const YamlBlogPostModel =
  mongoose.models.YamlBlogPost ||
  mongoose.model<YamlBlogPost>("YamlBlogPost", YamlBlogPostSchema);

/** Uploaded post images, stored in MongoDB so uploads work on any host (incl. serverless). */
export interface BlogImageDoc {
  filename: string;
  contentType: string;
  size: number;
  data: Buffer;
  createdAt: Date;
}

const BlogImageSchema = new Schema<BlogImageDoc>(
  {
    filename: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const BlogImageModel =
  (mongoose.models.BlogImage as mongoose.Model<BlogImageDoc>) ||
  mongoose.model<BlogImageDoc>("BlogImage", BlogImageSchema);
