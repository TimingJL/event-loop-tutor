import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { stateAt } from '../src/engine/state';
import { lessons } from '../src/lessons';
import type { Lesson } from '../src/lessons/types';

async function runCode(code: string): Promise<string[]> {
  const logs: string[] = [];
  const sandbox: Record<string, unknown> = {
    console: {
      log: (...args: unknown[]) => {
        logs.push(args.map((arg) => String(arg)).join(' '));
      },
    },
    setTimeout,
    clearTimeout,
    Promise,
    queueMicrotask,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  await new Promise((resolve) => setTimeout(resolve, 50));
  return logs;
}

function scriptPrints(lesson: Lesson): string[] {
  return stateAt(lesson, lesson.steps.length - 1).output.map((row) => row.text);
}

describe('題目印出的順序和真的執行一樣', () => {
  for (const lesson of lessons) {
    it(lesson.title, async () => {
      const actual = await runCode(lesson.code);
      expect(scriptPrints(lesson)).toEqual(actual);
    });
  }
});
