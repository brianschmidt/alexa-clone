import { NextRequest, NextResponse } from 'next/server';
import { fetchCalendarEvents, formatTodayDate } from '@/lib/calendar';
import { fetchMealPlan } from '@/lib/meals';
import { generateDailySummary } from '@/lib/summary';
import { DashboardDataSchema } from '@/lib/schema';
import type { DashboardData } from '@/types/dashboard';

// Simple in-memory cache
let cachedData: { data: DashboardData; timestamp: number } | null = null;
const CACHE_DURATION = 60 * 1000; // 60 seconds

export async function GET(request: NextRequest) {
  try {
    // Clear cache to force fresh API calls with funded OpenAI account
    cachedData = null;
    
    // Check cache first
    const now = Date.now();
    if (cachedData && (now - cachedData.timestamp) < CACHE_DURATION) {
      return NextResponse.json(cachedData.data, {
        headers: {
          'Cache-Control': 'no-store',
        },
      });
    }

    // Get environment variables
    const icsUrl = process.env.ICS_URL;
    const mealDocUrl = process.env.MEAL_DOC_PUB_URL;
    const timezone = process.env.DASH_TZ || 'America/New_York';

    if (!icsUrl) {
      return NextResponse.json(
        { error: 'ICS_URL not configured' },
        { status: 500 }
      );
    }

    if (!mealDocUrl) {
      return NextResponse.json(
        { error: 'MEAL_DOC_PUB_URL not configured' },
        { status: 500 }
      );
    }

    // Fetch calendar and meals concurrently
    const [calendar, meals] = await Promise.all([
      fetchCalendarEvents(icsUrl, timezone),
      fetchMealPlan(mealDocUrl),
    ]);

    // Generate daily summary
    const dayFormatted = formatTodayDate(timezone);
    const summary = await generateDailySummary(calendar, meals, dayFormatted);
    
    console.log('Generated summary:', summary);

    // Build dashboard data
    const dashboardData: DashboardData = {
      generatedAt: new Date().toISOString(),
      day: dayFormatted,
      summary: summary || {
        summary: "Your day is looking great! Ready to make the most of today's schedule and enjoy some delicious meals.",
        encouragement: "Every new day is a fresh opportunity to achieve something wonderful! ✨"
      },
      calendar,
      meals,
    };
    
    console.log('Dashboard data before validation:', dashboardData);

    // Validate with Zod
    const validatedData = DashboardDataSchema.parse(dashboardData);

    // Update cache
    cachedData = {
      data: validatedData,
      timestamp: now,
    };

    return NextResponse.json(validatedData, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    
    // Return stale data if available
    if (cachedData) {
      return NextResponse.json(
        { ...cachedData.data, stale: true },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // Fallback response
    const fallbackData: DashboardData = {
      generatedAt: new Date().toISOString(),
      day: formatTodayDate(process.env.DASH_TZ || 'America/New_York'),
      summary: {
        summary: "Your day is looking great! Ready to make the most of today's schedule and enjoy some delicious meals.",
        encouragement: "Every new day is a fresh opportunity to achieve something wonderful! ✨"
      },
      calendar: {
        timezone: process.env.DASH_TZ || 'America/New_York',
        events: [],
      },
      meals: {
        dateISO: new Date().toISOString().split('T')[0],
        sections: [],
      },
    };

    return NextResponse.json(fallbackData, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  }
}