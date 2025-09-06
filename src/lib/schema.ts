import { z } from 'zod';

export const CalendarEventSchema = z.object({
  id: z.string(),
  startISO: z.string(),
  endISO: z.string(),
  title: z.string(),
  location: z.string().optional(),
  videoLink: z.string().optional(),
  isNow: z.boolean(),
  isAllDay: z.boolean(),
});

export const CalendarSchema = z.object({
  timezone: z.string(),
  events: z.array(CalendarEventSchema),
});

export const MealSectionSchema = z.object({
  name: z.string(),
  items: z.array(z.string()),
});

export const MealsSchema = z.object({
  dateISO: z.string(),
  sections: z.array(MealSectionSchema),
});

export const DailySummarySchema = z.object({
  summary: z.string(),
  encouragement: z.string(),
});

export const DashboardDataSchema = z.object({
  generatedAt: z.string(),
  day: z.string(),
  summary: DailySummarySchema,
  calendar: CalendarSchema,
  meals: MealsSchema,
});

export type DashboardData = z.infer<typeof DashboardDataSchema>;