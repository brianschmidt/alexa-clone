import ical from 'node-ical';
import { utcToZonedTime, format } from 'date-fns-tz';
import { CalendarEventSchema } from './schema';

export interface CalendarEvent {
  id: string;
  startISO: string;
  endISO: string;
  title: string;
  location?: string;
  videoLink?: string;
  isNow: boolean;
  isAllDay: boolean;
}

export interface CalendarData {
  timezone: string;
  events: CalendarEvent[];
}

const ZOOM_REGEX = /https?:\/\/[\w.-]*zoom\.us[^\s<>"')]+/i;
const MEET_REGEX = /https?:\/\/meet\.google\.com[^\s<>"')]+/i;

function extractVideoLink(text: string): string | undefined {
  const zoomMatch = text.match(ZOOM_REGEX);
  if (zoomMatch) return zoomMatch[0];
  
  const meetMatch = text.match(MEET_REGEX);
  if (meetMatch) return meetMatch[0];
  
  return undefined;
}

function isEventToday(start: Date, end: Date, timezone: string): boolean {
  const now = new Date();
  const todayStart = utcToZonedTime(new Date(now.getFullYear(), now.getMonth(), now.getDate()), timezone);
  const todayEnd = utcToZonedTime(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), timezone);
  
  // Event overlaps with today if:
  // - Event starts before tomorrow AND ends after today starts
  return start < todayEnd && end > todayStart;
}

function isEventNow(start: Date, end: Date): boolean {
  const now = new Date();
  return now >= start && now <= end;
}

export async function fetchCalendarEvents(icsUrl: string, timezone: string): Promise<CalendarData> {
  try {
    const data = await ical.async.fromURL(icsUrl);
    const events: CalendarEvent[] = [];
    
    for (const key in data) {
      const event = data[key];
      
      if (event.type !== 'VEVENT') continue;
      
      const start = new Date(event.start);
      const end = new Date(event.end);
      
      // Only include events that are today or overlap with today
      if (!isEventToday(start, end, timezone)) continue;
      
      // Extract video link from description or location
      const description = event.description || '';
      const location = event.location || '';
      const videoLink = extractVideoLink(`${description} ${location}`);
      
      // Check if this is an all-day event (no specific time)
      const isAllDay = !event.start.getHours && !event.start.getMinutes;
      
      const calendarEvent: CalendarEvent = {
        id: event.uid || key,
        startISO: start.toISOString(),
        endISO: end.toISOString(),
        title: event.summary || 'Untitled Event',
        location: location || undefined,
        videoLink,
        isNow: isEventNow(start, end),
        isAllDay,
      };
      
      // Validate the event
      const validated = CalendarEventSchema.parse(calendarEvent);
      events.push(validated);
    }
    
    // Sort events by start time
    events.sort((a, b) => new Date(a.startISO).getTime() - new Date(b.startISO).getTime());
    
    return {
      timezone,
      events,
    };
  } catch (error) {
    console.error('Error fetching calendar events:', error);
    return {
      timezone,
      events: [],
    };
  }
}

export function formatTodayDate(timezone: string): string {
  const now = new Date();
  const zonedDate = utcToZonedTime(now, timezone);
  return format(zonedDate, 'EEE, MMM d', { timeZone: timezone });
}