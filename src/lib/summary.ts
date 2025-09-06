import OpenAI from 'openai';
import type { CalendarData } from './calendar';
import type { MealsData } from './meals';

export interface DailySummary {
  summary: string;
  encouragement: string;
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateDailySummary(
  calendar: CalendarData,
  meals: MealsData,
  day: string
): Promise<DailySummary> {
  const fallbackSummary: DailySummary = {
    summary: "Your day is looking great! Ready to make the most of today's schedule and enjoy some delicious meals.",
    encouragement: "Every new day is a fresh opportunity to achieve something wonderful! ✨"
  };

  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "sk-placeholder-key-replace-with-real-key") {
      return fallbackSummary;
    }

    // Prepare calendar summary
    const eventSummary = calendar.events.length === 0 
      ? "a free day with no scheduled events"
      : `${calendar.events.length} event${calendar.events.length > 1 ? 's' : ''}: ${calendar.events.map(e => e.title).join(', ')}`;

    // Prepare meals summary
    const mealSummary = meals.sections.length === 0 
      ? "no specific meal plan"
      : `meals planned including ${meals.sections.map(s => s.name.toLowerCase()).join(', ')}`;

    const prompt = `You are a friendly daily assistant. Given today's schedule and meal plan, write a brief 2-3 sentence summary of the day ahead, followed by ONE line of encouraging words. Keep it positive, warm, and energizing.

Today is ${day}.

Schedule: ${eventSummary}
Meals: ${mealSummary}

Respond with exactly this format:
SUMMARY: [2-3 sentences about the day]
ENCOURAGEMENT: [one encouraging line]`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content || "";
    
    // Parse the response
    const summaryMatch = response.match(/SUMMARY:\s*(.*?)(?=ENCOURAGEMENT:|$)/s);
    const encouragementMatch = response.match(/ENCOURAGEMENT:\s*(.*)/s);

    return {
      summary: summaryMatch?.[1]?.trim() || "Today looks like a wonderful day ahead!",
      encouragement: encouragementMatch?.[1]?.trim() || "Make it a great day! ✨"
    };

  } catch (error) {
    console.error('Error generating daily summary:', error);
    return fallbackSummary;
  }
}