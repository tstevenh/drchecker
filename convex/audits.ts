import { ConvexError, v } from "convex/values";
import type { GenericMutationCtx, GenericQueryCtx } from "convex/server";
import type { DataModel } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import { authComponent } from "./auth";

const auditVerdict = v.union(
  v.literal("buy"),
  v.literal("negotiate"),
  v.literal("review"),
  v.literal("reject"),
);

async function requireUser(ctx: GenericMutationCtx<DataModel> | GenericQueryCtx<DataModel>) {
  const user = await authComponent.getAuthUser(ctx);

  return {
    id: user._id,
    email: typeof user.email === "string" ? user.email : undefined,
  };
}

export const saveCompletedAudit = mutation({
  args: {
    sourceRows: v.array(v.any()),
    results: v.array(
      v.object({
        normalizedDomain: v.union(v.string(), v.null()),
        score: v.number(),
        verdict: auditVerdict,
        row: v.any(),
      }),
    ),
    summary: v.any(),
    attribution: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const createdAt = Date.now();

    const jobId = await ctx.db.insert("auditJobs", {
      userId: user.id,
      userEmail: user.email,
      totalRows: args.results.length,
      summary: args.summary,
      attribution: args.attribution,
      status: "completed",
      createdAt,
    });

    await Promise.all(
      args.results.map((result, index) =>
        ctx.db.insert("auditRows", {
          jobId,
          userId: user.id,
          normalizedDomain: result.normalizedDomain,
          input: args.sourceRows[index] ?? null,
          result: result.row,
          score: result.score,
          verdict: result.verdict,
          createdAt,
        }),
      ),
    );

    return { jobId };
  },
});

export const listMine = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const limit = Math.min(args.limit ?? 20, 50);

    return await ctx.db
      .query("auditJobs")
      .withIndex("by_user_created", (q) => q.eq("userId", user.id))
      .order("desc")
      .take(limit);
  },
});

export const getMine = query({
  args: { jobId: v.id("auditJobs") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const job = await ctx.db.get(args.jobId);

    if (!job || job.userId !== user.id) {
      throw new ConvexError("Audit job not found.");
    }

    const rows = await ctx.db
      .query("auditRows")
      .withIndex("by_job", (q) => q.eq("jobId", args.jobId))
      .collect();

    return { job, rows };
  },
});
