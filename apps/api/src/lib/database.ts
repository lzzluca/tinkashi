/**
 * The test database's name: `ink_test`, or `ink_test_<suffix>` so
 * that two checkouts on one server (an agent's worktree beside the owner's) do
 * not test on each other's tables. The suffix is lower-case letters, digits and `_`.
 */
export function testDatabaseName(suffix = ""): string {
  if (!/^[a-z0-9_]*$/.test(suffix)) {
    throw new Error(`TEST_DATABASE_SUFFIX must be lower-case letters, digits or _ (got: "${suffix}")`);
  }
  return suffix ? `ink_test_${suffix}` : "ink_test";
}

/** The database everything launched to test writes to, and nothing else does. */
export const TEST_DATABASE = testDatabaseName(process.env.TEST_DATABASE_SUFFIX);

/** The database a connection URL names. */
export const databaseName = (url: string): string => new URL(url).pathname.slice(1);

/** The name decides, not the address: the public instance also listens on localhost. */
export const isTestDatabase = (url: string): boolean => databaseName(url) === TEST_DATABASE;

/** The test database on the same server, with the same credentials. */
export function testDatabaseUrl(url: string): string {
  const parsed = new URL(url);
  parsed.pathname = `/${TEST_DATABASE}`;
  return parsed.toString();
}

/** What `/health` answers: `database: "test"` is the proof a script asks for before writing. */
export const healthAnswer = (url: string): { ok: true; database?: "test" } =>
  isTestDatabase(url) ? { ok: true, database: "test" } : { ok: true };

/** For whatever writes test data: refuses any database but the test one. */
export function assertTestDatabase(url: string, what: string): void {
  if (!isTestDatabase(url)) {
    throw new Error(
      `${what} only runs on the test database (${TEST_DATABASE}): DATABASE_URL names "${databaseName(url)}".`,
    );
  }
}
