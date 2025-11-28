// A simple logger utility
// In a real application, you might use a more robust logging library like Winston or Pino

function log(level: 'INFO' | 'WARN' | 'ERROR', message: string, ...args: any[]) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level}]`, message, ...args);
}

export const logger = {
  info: (message: string, ...args: any[]) => log('INFO', message, ...args),
  warn: (message: string, ...args: any[]) => log('WARN', message, ...args),
  error: (message: string, ...args: any[]) => log('ERROR', message, ...args),
};
