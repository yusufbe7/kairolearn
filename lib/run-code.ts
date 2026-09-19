import type { TestCase } from "@/types/learn";

export interface TestResult {
  call: string;
  expected: unknown;
  received: unknown;
  passed: boolean;
  error?: string;
}

/**
 * Foydalanuvchi kodini brauzerda ishga tushiradi va testlarni tekshiradi.
 *
 * Qanday ishlaydi: `new Function` bilan "kod + test chaqiruvi" dan iborat kichik
 * funksiya yasaymiz va uni chaqiramiz. Bu faqat foydalanuvchining o'z kodi,
 * o'z brauzerida ishlaydi — serverga hech narsa yuborilmaydi.
 */
export function runTests(userCode: string, tests: TestCase[]): TestResult[] {
  return tests.map((test) => {
    try {
      // "use strict" tasodifiy global o'zgaruvchilar yaratilishini oldini oladi.
      const factory = new Function(
        `"use strict";\n${userCode}\nreturn (${test.call});`,
      );
      const received = factory();
      return {
        call: test.call,
        expected: test.expected,
        received,
        passed: deepEqual(received, test.expected),
      };
    } catch (error) {
      return {
        call: test.call,
        expected: test.expected,
        received: undefined,
        passed: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });
}

/** Massiv va obyektlarni ichidagi qiymatlar bo'yicha solishtiradi. */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;

  if (typeof a === "object") {
    const keysA = Object.keys(a as object);
    const keysB = Object.keys(b as object);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) =>
      deepEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
    );
  }
  return false;
}

/** Natijani ekranda ko'rsatish uchun o'qilishi mumkin qatorga aylantiradi. */
export function display(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "function") return "function";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
