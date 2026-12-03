import type { Tool } from './tools.types';

type WithOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

const TWO_WEEKS_IN_MS = 14 * 24 * 60 * 60 * 1000;

export function defineTool(tool: WithOptional<Tool, 'isNew'>) {
  const isNew
    = tool.isNew ?? (tool.createdAt ? Date.now() - new Date(tool.createdAt).getTime() < TWO_WEEKS_IN_MS : false);

  return {
    isNew,
    ...tool,
  };
}
