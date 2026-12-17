import type { CordisContext } from '../../types.js';
import type { ShellMetadata } from '../metadata.js';
import type { RegistryModules } from './registry.js';
export type { ShellLocalPackages, ShellMetadata, ShellSeam } from '../metadata.js';
/** The host's execution-platform word, the same one `ctx.subprocess.terminalEnvironment().platform` reports. */
export type ShellPlatform = 'windows' | 'posix';
/** The only part of the patch metadata the facade reads, so the whole PatchMetadata stays out of the runtime. */
export interface ShellMetadataSource {
    shell?: ShellMetadata;
}
/**
 * The complete spec for one call: only the fields the facade can see.
 *
 * The upstream `ShellExecSpec` type is deliberately not used here, because it
 * drifts with the host version while `shellArgv(spec)` is a hook the PLUGIN
 * implements — it only needs to know which fields it may safely read.
 */
export interface ShellSpecLike {
    readonly command: string;
    readonly workdir: string;
    readonly timeoutMs: number;
    readonly onExpiry: 'kill' | 'none';
    readonly stdoutMaxBytes: number;
    readonly signal?: AbortSignal;
    readonly stdin?: string;
    readonly env?: Record<string, string>;
    readonly dshEnv?: Record<string, string>;
    readonly sandboxPolicy?: SandboxPolicyLike;
}
/** The sandbox policy carried per call; the facade interprets only `mode` and passes the rest through. */
export interface SandboxPolicyLike {
    readonly mode: string;
    readonly workspaceRoot: string;
    readonly additionalWritableRoots?: readonly string[];
    readonly sessionId?: unknown;
}
/** An argv already wrapped by `ctx.sandbox.confine`, plus the evidence settlement classification needs. */
export interface ConfinedArgvLike {
    argv: string[];
    enforcement: string;
    denialSignatures: readonly string[];
    runnerFailureRules: readonly unknown[];
}
/** The input to `shell.base()`: the one hook a plugin must supply. */
export interface ShellBaseOptions {
    /** Build the complete argv for one call, executable included. */
    shellArgv(spec: ShellSpecLike): readonly string[];
}
/**
 * The shape of the generated executor class.
 *
 * The loose typing (constructor and members taking/returning `any`) is
 * deliberate: the host superclass's type changes between releases, and pinning
 * one version's exact signature here would make the facade drift with the host,
 * which is the very thing it exists to prevent.
 */
export type ShellExecutorClass = abstract new (ctx: any, config?: any) => any;
/** The host facade `ctx.dshLoader.shell`. */
export interface ShellFacade {
    /** The host's execution-platform word (same as `ctx.subprocess.terminalEnvironment().platform`). */
    platform(): ShellPlatform;
    /** The package name of this platform's local executor, for diagnostics. */
    localPackage(): string;
    /**
     * The normalized base class: an executor class ready for `ctx.plugin()`.
     *
     * It subclasses the host's own local executor (pwsh-local / bash-local) and
     * unifies the seams behind one hook,
     * `shellArgv(spec) => readonly string[]`. `undefined` means this host lacks
     * the local executor package or the patch declares no shell metadata, and the
     * caller must fail loudly.
     */
    base(options: ShellBaseOptions): ShellExecutorClass | undefined;
    /** `parseExitStatus` (a module-level export of `@deepseek-ai/dsh-shell`). Returns the text alone when absent. */
    parseExitStatus(text: string): {
        body: string;
        exitCode?: number;
        signal?: string;
    };
    /** `candidatePwshPaths` (`@deepseek-ai/dsh-pwsh-local`). Returns `[]` when absent. */
    candidatePwshPaths(env?: NodeJS.ProcessEnv): string[];
}
/** The input to `sandbox.classify`: equivalent to the three module-level exports of older hosts. */
export interface SandboxClassifyInput {
    exitCode: number | null;
    stderr: string;
    signatures: readonly string[];
    rules: readonly unknown[];
}
/** The sandbox facade `ctx.dshLoader.sandbox`. */
export interface SandboxFacade {
    /** The modes this session/deployment may escalate to; `[]` when absent. */
    escalationTargets(): readonly string[];
    /** `validateEscalationArgs`; throws a capability error when absent. */
    validateEscalationArgs(mode: unknown, justification: unknown): void;
    /** `approveEscalation`; throws a capability error when absent. */
    approveEscalation(request: unknown, context: unknown): Promise<string>;
    /** `SandboxUnavailableError`; falls back to an Error carrying the `SANDBOX_UNAVAILABLE` code. */
    unavailableError(mode: string, detail: string): Error;
    /** The denial-marker builder; throws a capability error when absent, since a host without a sandbox cannot produce that fact. */
    denialMarker(mode: string): string;
    /** The escalation-hint-marker builder; throws a capability error when absent. */
    escalationHintMarker(subject: string): string;
    /** Normalized result classification: equivalent to the three module-level exports of older hosts. */
    classify(input: SandboxClassifyInput): {
        denied: boolean;
        runnerFailure?: string;
    };
    /** The normalized argv-wrapping entry: an older synchronous result is still delivered as a Promise. */
    confine(argv: readonly string[], policy: unknown, signal?: AbortSignal): Promise<ConfinedArgvLike>;
}
/**
 * Build `ctx.dshLoader.sandbox`.
 *
 * The interface document writes the input as `{ modules }`, but `confine` needs
 * the `ctx.sandbox` service itself, so `ctx` is required as well; every other
 * member still depends only on the modules resolved at boot.
 *
 * @param opts.ctx - the cordis context, used to reach the `ctx.sandbox` provider.
 * @param opts.modules - the `preloadRegistryModules` result.
 */
export declare function createSandboxFacade(opts: {
    ctx: CordisContext;
    modules?: RegistryModules;
}): SandboxFacade;
/**
 * Build `ctx.dshLoader.shell`.
 *
 * @param opts.ctx - the cordis context: platform probing, sandboxPolicy resolution, and the sandbox facade.
 * @param opts.modules - the `@deepseek-ai/*` modules resolved at boot.
 * @param opts.metadata - the selected patch's metadata; the facade reads only its `shell` section.
 */
export declare function createShellFacade(opts: {
    ctx: CordisContext;
    modules?: RegistryModules;
    metadata?: ShellMetadataSource;
}): ShellFacade;
