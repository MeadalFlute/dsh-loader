/**
 * Shared TypeScript types for dshloader (host + client).
 *
 * These describe only the shapes dshloader itself relies on from the cordis
 * runtime, the real dsh settings/web services, and the browser client
 * environment. The real dsh services are intentionally typed loosely (`any`)
 * because dshloader's whole job is to absorb dsh's internal shape changes
 * behind a stable API — pinning them here would defeat the compatibility
 * shim's purpose.
 */
export {};
//# sourceMappingURL=types.js.map