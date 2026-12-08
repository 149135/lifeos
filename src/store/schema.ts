/**
 * LifeOS Local Store Schema Version & Migration Utilities
 *
 * V2.0 upgrades all localStorage persisted stores to schemaVersion = 2.
 * Every store registers an explicit v1 -> v2 migration function so legacy v1
 * localStorage snapshots are upgraded cleanly with zero data loss.
 */
export const CURRENT_SCHEMA_VERSION = 2;

export type SchemaMigrationStep = (
  state: Record<string, unknown>,
) => Record<string, unknown>;

export function createVersionedMigrate<T extends { schemaVersion: number }>(
  storeName: string,
  defaults: T,
  migrations: Record<number, SchemaMigrationStep> = {},
) {
  return (persistedState: unknown, fromVersion: number): T => {
    if (!persistedState || typeof persistedState !== 'object') {
      return { ...defaults, schemaVersion: CURRENT_SCHEMA_VERSION };
    }

    let current: Record<string, unknown> = {
      ...(persistedState as Record<string, unknown>),
    };

    const rawSchemaVersion =
      typeof current.schemaVersion === 'number'
        ? current.schemaVersion
        : typeof fromVersion === 'number' && fromVersion > 0
          ? fromVersion
          : 1;

    // Run sequential forward migrations (e.g. v1 -> v2) when upgrading from an older schema
    if (rawSchemaVersion < CURRENT_SCHEMA_VERSION) {
      for (let v = rawSchemaVersion; v < CURRENT_SCHEMA_VERSION; v += 1) {
        const migrateStep = migrations[v];
        if (migrateStep) {
          try {
            current = migrateStep(current);
          } catch (err) {
            console.warn(
              `[LifeOS:${storeName}] Migration v${v} -> v${v + 1} skipped:`,
              err,
            );
          }
        }
      }
    }

    return {
      ...defaults,
      ...current,
      schemaVersion: CURRENT_SCHEMA_VERSION,
    } as T;
  };
}
