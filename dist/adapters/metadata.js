/**
 * The local executor package names.
 *
 * Both patch generations use the same pair of packages and differ only in the
 * seam; keeping them here gives the platform-to-package mapping a single home,
 * which the facade's no-metadata default also reuses.
 */
export const SHELL_LOCAL_PACKAGES = {
    windows: '@deepseek-ai/dsh-pwsh-local',
    posix: '@deepseek-ai/dsh-bash-local',
};
//# sourceMappingURL=metadata.js.map