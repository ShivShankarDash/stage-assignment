declare function describe(name: string, fn: () => void): void;
declare function it(name: string, fn: () => Promise<void> | void): void;
declare function beforeAll(fn: () => Promise<void> | void): void;
declare function afterAll(fn: () => Promise<void> | void): void;
declare function expect(actual: any): {
  toBe(expected: any): void;
  toBeTruthy(): void;
  toContain(expected: any): void;
  toEqual(expected: any): void;
};

declare const fetch: any;
