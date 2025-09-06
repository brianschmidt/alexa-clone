export type DashboardData = {
  generatedAt: string; // ISO
  day: string;         // e.g., "Fri, Sep 5"
  summary: {
    summary: string;
    encouragement: string;
  };
  calendar: {
    timezone: string;  // e.g., "America/New_York"
    events: Array<{
      id: string;
      startISO: string;
      endISO: string;
      title: string;
      location?: string;
      videoLink?: string;    // Zoom/Meet if found
      isNow: boolean;
      isAllDay: boolean;
    }>;
  };
  meals: {
    dateISO: string;         // day the plan applies to
    sections: Array<{ name: string; items: string[] }>;
  };
};