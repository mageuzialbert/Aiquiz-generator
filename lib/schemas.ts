import { z } from "zod";

// Multiple choice question schema
export const questionSchema = z.object({
  type: z.literal("multichoice"),
  question: z.string().min(1, "Question text is required"),
  options: z
    .array(z.string().min(1, "Option text is required"))
    .length(5, "Exactly 5 options required for multiple choice questions"),
  correctIndices: z
    .array(z.number().int().min(0).max(4, "Correct index must be 0-4"))
    .min(1, "At least one correct answer required")
    .max(5, "Maximum 5 correct answers allowed"),
  level: z.enum(["low", "medium", "high"]).default("medium"),
});

export type Question = z.infer<typeof questionSchema>;

// Schema for array of questions (1-100 questions)
export const questionsSchema = z.array(questionSchema).min(1, "At least one question required").max(100, "Maximum 100 questions allowed");

// Response schema
export const responseSchema = z.object({
  status: z.number().int().min(0).max(1),
  items: questionsSchema,
  meta: z.object({
    totalQuestions: z.number().int().min(1),
    processingTime: z.string().optional(),
    sourceDocument: z.string().optional(),
  }).optional(),
});

export type Response = z.infer<typeof responseSchema>;
