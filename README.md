# Daily Dashboard

A Next.js-based dashboard that displays today's calendar events from Google Calendar and a meal plan from a published Google Doc.

## Features

- **Calendar View**: Displays today's events from Google Calendar via secret ICS URL
- **Real-time Status**: Highlights currently happening events
- **Video Links**: Automatically detects and displays Join buttons for Zoom/Meet links
- **Meal Planning**: Parses and displays meal plans from published Google Docs
- **Responsive Design**: Works on desktop and mobile devices
- **Local-only**: No authentication required, runs entirely on localhost

## Quick Start

1. **Clone and Install**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Copy `.env.local.example` to `.env.local` and fill in your URLs:
   ```bash
   cp .env.local.example .env.local
   ```

3. **Set up Google Calendar**:
   - Go to Google Calendar → Settings → Your Calendar
   - Find "Secret address in iCal format" 
   - Copy the URL and paste it as `ICS_URL` in `.env.local`

4. **Set up Meal Plan Doc**:
   - Create a Google Doc with your meal plan
   - File → Share → Publish to web
   - Copy the published URL and paste it as `MEAL_DOC_PUB_URL` in `.env.local`

5. **Run**:
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000

## Environment Variables

- `ICS_URL`: Secret Google Calendar ICS URL (keep private!)
- `MEAL_DOC_PUB_URL`: Published Google Doc URL for meal planning
- `DASH_TZ`: Timezone for event display (default: "America/New_York")

## Meal Plan Format

Structure your Google Doc with headings and lists:

```
Breakfast
• Oatmeal with berries
• Coffee

Lunch  
• Grilled chicken salad
• Water

Dinner
• Salmon with vegetables
• Rice
```

Supported headings: Breakfast, Lunch, Dinner, Snacks, Notes (case-insensitive)

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run linting

## Architecture

- **Frontend**: Next.js App Router with TypeScript and Tailwind CSS
- **Data Parsing**: node-ical for calendar, cheerio for HTML parsing  
- **Validation**: Zod schemas for type safety
- **Caching**: Simple in-memory cache (60 seconds) to reduce API calls

## Security Notes

- ICS URL contains access tokens - never commit to version control
- Published Google Docs are public - don't include sensitive information
- Dashboard runs locally only - no external authentication required

## Troubleshooting

**No Events Showing**: 
- Verify ICS URL is correct and accessible
- Check timezone setting matches your location
- Ensure calendar has events for today

**No Meal Plan**: 
- Verify Google Doc is published to web
- Check document format uses headings and lists
- Test the published URL in a browser

**Build Errors**:
- Run `npm run build` to check for TypeScript errors
- Ensure all environment variables are set

## Future Enhancements

- OAuth integration for Google APIs
- Local caching with persistence
- LLM-powered meal plan normalization  
- Kiosk mode for Raspberry Pi deployment
- Health check endpoint