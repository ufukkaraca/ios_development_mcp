import * as fs from 'fs/promises';
import * as path from 'path';
import { Practice } from '../types/index.js';
import { search } from '../services/searchEngine.js';
import { logger } from '../utils/logger.js';

let practices: Practice[] = [];

async function loadPractices() {
  try {
    const filePath = path.join(process.cwd(), 'config', 'best-practices.json');
    const data = await fs.readFile(filePath, 'utf-8');
    const json = JSON.parse(data);
    practices = json.practices;
    logger.info('Successfully loaded best practices.');
  } catch (error) {
    logger.error('Failed to load best-practices.json:', error);
    practices = [];
  }
}

// Load practices on startup
loadPractices();

export async function getBestPractices(params: { topic: string }): Promise<Practice | { error: string }> {
  const { topic } = params;
  if (!topic) {
    return { error: 'Topic is required.' };
  }
  const practice = practices.find(p => p.topic.toLowerCase() === topic.toLowerCase());
  if (!practice) {
    return { error: `Topic not found: ${topic}` };
  }
  return practice;
}

export async function searchBestPractices(params: { query: string }): Promise<Practice[] | { error: string }> {
  const { query } = params;
  if (!query) {
    return { error: 'Query is required.' };
  }
  // In this case, we search on the top-level practice objects, not the items within.
  return search(query, practices, ['title', 'description', 'topic']);
}