import * as cheerio from 'cheerio';
import { MealsSchema, MealSectionSchema } from './schema';

export interface MealSection {
  name: string;
  items: string[];
}

export interface MealsData {
  dateISO: string;
  sections: MealSection[];
}

const CANONICAL_SECTIONS = new Map([
  ['breakfast', 'Breakfast'],
  ['lunch', 'Lunch'],
  ['dinner', 'Dinner'],
  ['snacks', 'Snacks'],
  ['notes', 'Notes'],
]);

function normalizeSection(heading: string): string {
  const lower = heading.toLowerCase().trim();
  return CANONICAL_SECTIONS.get(lower) || heading;
}

export async function fetchMealPlan(docUrl: string): Promise<MealsData> {
  try {
    const response = await fetch(docUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const html = await response.text();
    const $ = cheerio.load(html);
    
    const sections: MealSection[] = [];
    let currentSection: MealSection | undefined;
    
    const pushCurrentSection = () => {
      if (currentSection && currentSection.items.length > 0) {
        sections.push(MealSectionSchema.parse(currentSection));
        currentSection = undefined;
      }
    };
    
    const ensureCurrentSection = (defaultName = 'Meals') => {
      if (!currentSection) {
        currentSection = { name: defaultName, items: [] };
      }
    };
    
    // Process headings and content in document order
    $('h1, h2, h3, h4, h5, h6, ul, ol, p').each((_, element) => {
      const $el = $(element);
      const tagName = element.type === 'tag' ? element.name?.toLowerCase() : null;
      
      // If it's a heading, start a new section
      if (tagName?.match(/^h[1-6]$/)) {
        const headingText = $el.text().trim();
        if (headingText) {
          // Save previous section if it exists and has items
          pushCurrentSection();
          
          currentSection = {
            name: normalizeSection(headingText),
            items: [],
          };
        }
      }
      // If it's a list, extract items
      else if (tagName === 'ul' || tagName === 'ol') {
        ensureCurrentSection();
        
        $el.find('li').each((_, li) => {
          const itemText = $(li).text().trim();
          if (itemText && currentSection) {
            currentSection.items.push(itemText);
          }
        });
      }
      // If it's a paragraph, use as a single item (fallback)
      else if (tagName === 'p') {
        const paragraphText = $el.text().trim();
        if (paragraphText) {
          ensureCurrentSection();
          
          // Only add non-empty paragraphs as items if we don't have list items
          if (currentSection && currentSection.items.length === 0) {
            currentSection.items.push(paragraphText);
          }
        }
      }
    });
    
    // Add the last section
    pushCurrentSection();
    
    // If we didn't find any sections, create a default empty one
    if (sections.length === 0) {
      sections.push({ name: 'Meals', items: [] });
    }
    
    const mealsData: MealsData = {
      dateISO: new Date().toISOString().split('T')[0], // Today's date
      sections,
    };
    
    return MealsSchema.parse(mealsData);
  } catch (error) {
    console.error('Error fetching meal plan:', error);
    return {
      dateISO: new Date().toISOString().split('T')[0],
      sections: [],
    };
  }
}