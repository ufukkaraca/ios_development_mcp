// A simplified search engine for demonstration purposes.
// For a production environment, a more robust library like Fuse.js or Lunr.js would be better.

interface Searchable {
  [key: string]: any;
}

interface ScoredResult<T> {
  item: T;
  score: number;
}

function calculateScore<T extends Searchable>(item: T, query: string, fields: (keyof T)[]): number {
  let score = 0;
  const lowerCaseQuery = query.toLowerCase();

  for (const field of fields) {
    const value = item[field];
    if (typeof value === 'string') {
      const lowerCaseValue = value.toLowerCase();

      // Exact match bonus
      if (lowerCaseValue === lowerCaseQuery) {
        score += 100;
      }

      // Word match scoring
      const words = lowerCaseQuery.split(' ');
      for (const word of words) {
        if (lowerCaseValue.includes(word)) {
          score += 10;
        }
      }

      // Fuzzy pattern matching (simple regex)
      const fuzzyPattern = lowerCaseQuery.split('').join('.*');
      const regex = new RegExp(fuzzyPattern);
      if (regex.test(lowerCaseValue)) {
        score += 2;
      }
    }
  }

  return score;
}

export function search<T extends Searchable>(query: string, items: T[], fields: (keyof T)[], limit: number = 10): T[] {
  if (!query) {
    return items.slice(0, limit);
  }

  const scoredResults: ScoredResult<T>[] = items
    .map(item => ({
      item,
      score: calculateScore(item, query, fields),
    }))
    .filter(result => result.score > 0);

  scoredResults.sort((a, b) => b.score - a.score);

  return scoredResults.slice(0, limit).map(result => result.item);
}
