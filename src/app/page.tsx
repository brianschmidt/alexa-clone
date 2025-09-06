import { format } from 'date-fns-tz';
import type { DashboardData } from '@/types/dashboard';

async function getDashboardData(): Promise<DashboardData> {
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:3000';
  
  try {
    const response = await fetch(`${baseUrl}/api/dashboard`, {
      cache: 'no-store',
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    
    // Return fallback data
    return {
      generatedAt: new Date().toISOString(),
      day: format(new Date(), 'EEE, MMM d'),
      summary: {
        summary: "Your day is looking great! Ready to make the most of today's schedule and enjoy some delicious meals.",
        encouragement: "Every new day is a fresh opportunity to achieve something wonderful! ✨"
      },
      calendar: {
        timezone: 'America/New_York',
        events: [],
      },
      meals: {
        dateISO: new Date().toISOString().split('T')[0],
        sections: [],
      },
    };
  }
}

function formatEventTime(startISO: string, endISO: string, timezone: string, isAllDay: boolean): string {
  if (isAllDay) {
    return 'All day';
  }
  
  const start = new Date(startISO);
  const end = new Date(endISO);
  
  const startTime = format(start, 'h:mm a', { timeZone: timezone });
  const endTime = format(end, 'h:mm a', { timeZone: timezone });
  
  return `${startTime} – ${endTime}`;
}

export default async function Dashboard() {
  const data = await getDashboardData();
  
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Daily Summary */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              {data.day}
            </h1>
            <p className="text-lg text-gray-700 mb-3 leading-relaxed">
              {data.summary.summary}
            </p>
            <p className="text-base text-blue-600 font-medium">
              {data.summary.encouragement}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar Section - Takes 2/3 width on desktop */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Today's Schedule
              </h2>
              
              {data.calendar.events.length === 0 ? (
                <p className="text-gray-500 text-lg">No events scheduled today</p>
              ) : (
                <div className="space-y-4">
                  {data.calendar.events.map((event) => (
                    <div
                      key={event.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        event.isNow
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {event.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {formatEventTime(event.startISO, event.endISO, data.calendar.timezone, event.isAllDay)}
                          </p>
                          {event.location && (
                            <p className="text-sm text-gray-500 mb-2">
                              📍 {event.location}
                            </p>
                          )}
                        </div>
                        
                        {event.videoLink && (
                          <a
                            href={event.videoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            Join
                          </a>
                        )}
                      </div>
                      
                      {event.isNow && (
                        <div className="mt-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            • Happening Now
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Meals Section - Takes 1/3 width on desktop */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Meal Plan
              </h2>
              
              {data.meals.sections.length === 0 ? (
                <p className="text-gray-500">No meal plan available</p>
              ) : (
                <div className="space-y-6">
                  {data.meals.sections.map((section, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0 last:pb-0">
                      <h3 className="text-lg font-semibold text-gray-800 mb-3">
                        {section.name}
                      </h3>
                      
                      {section.items.length === 0 ? (
                        <p className="text-gray-500 text-sm">No items</p>
                      ) : (
                        <ul className="space-y-2">
                          {section.items.map((item, itemIndex) => (
                            <li key={itemIndex} className="text-gray-700 text-sm flex items-start">
                              <span className="text-gray-400 mr-2">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Footer with generation time */}
        <div className="mt-8 text-center text-sm text-gray-500">
          Last updated: {format(new Date(data.generatedAt), 'MMM d, yyyy • h:mm a')}
        </div>
      </div>
    </div>
  );
}