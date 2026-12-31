/** Quiet, shared space sky used by both the login entrance and the game main menu. */
export function GalaxyBackdrop({ variant }: { variant: 'login' | 'home' }) {
  return <div className={`galaxy-backdrop backdrop-${variant}`} aria-hidden="true" />
}
