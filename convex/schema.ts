import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  auditJobs: defineTable({
    userId: v.string(),
    userEmail: v.optional(v.string()),
    totalRows: v.number(),
    summary: v.any(),
    attribution: v.string(),
    status: v.union(v.literal("completed"), v.literal("failed")),
    createdAt: v.number(),
  })
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_created", ["createdAt"]),

  auditRows: defineTable({
    jobId: v.id("auditJobs"),
    userId: v.string(),
    normalizedDomain: v.union(v.string(), v.null()),
    input: v.any(),
    result: v.any(),
    score: v.number(),
    verdict: v.union(
      v.literal("buy"),
      v.literal("negotiate"),
      v.literal("review"),
      v.literal("reject"),
    ),
    createdAt: v.number(),
  })
    .index("by_job", ["jobId"])
    .index("by_user_created", ["userId", "createdAt"]),
});
