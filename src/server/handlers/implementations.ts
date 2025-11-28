import * as fs from 'fs/promises';
import * as path from 'path';
import { Pattern } from '../types/index.js';
import { search } from '../services/searchEngine.js';
import { logger } from '../utils/logger.js';

let patterns: Pattern[] = [];

async function loadPatterns() {
  try {
    const filePath = path.join(process.cwd(), 'config', 'patterns.json');
    const data = await fs.readFile(filePath, 'utf-8');
    const json = JSON.parse(data);
    patterns = json.patterns;
    logger.info('Successfully loaded implementation patterns.');
  } catch (error) {
    logger.error('Failed to load patterns.json:', error);
    patterns = [];
  }
}

// Load patterns on startup
loadPatterns();

export async function getImplementation(params: { pattern: string }): Promise<Pattern | { error: string }> {
  const { pattern } = params;
  if (!pattern) {
    return { error: 'Pattern ID is required.' };
  }
  const foundPattern = patterns.find(p => p.id.toLowerCase() === pattern.toLowerCase());
  if (!foundPattern) {
    return { error: `Pattern not found: ${pattern}` };
  }
  return foundPattern;
}

export async function searchImplementations(params: { query: string }): Promise<Pattern[] | { error: string }> {
  const { query } = params;
  if (!query) {
    return { error: 'Query is required.' };
  }
  return search(query, patterns, ['title', 'description', 'category', 'useCase']);
}