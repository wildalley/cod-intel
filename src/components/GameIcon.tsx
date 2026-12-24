import { clsx } from 'clsx';

export type GameId = 'MW4' | 'BO7' | 'BO6' | 'MW3' | 'MW2';

const GAME_META: Record<GameId, { slug: string; label: string; scale: number }> = {
  MW4: { slug: 'mw4', label: 'Modern Warfare 4', scale: 1.08 },
  BO7: { slug: 'bo7', label: 'Black Ops 7', scale: 0.72 },
  BO6: { slug: 'bo6', label: 'Black Ops 6', scale: 0.72 },
  MW3: { slug: 'mw3', label: 'Modern Warfare III', scale: 0.88 },
  MW2: { slug: 'mw2', label: 'Modern Warfare II', scale: 0.92 },
};

export function GameIcon({
  game,
  size = 16,
  surface = 'auto',
  className,
}: {
  game: GameId;
  size?: number;
  surface?: 'auto' | 'dark';
  className?: string;
}) {
  const meta = GAME_META[game];
  const h = Math.round(size * meta.scale);
  if (surface === 'dark') {
    return (
      <span className={clsx('game-emblem', className)} title={meta.label}>
        <img
          src={`/img/games/${meta.slug}.webp`}
          alt={meta.label}
          className="game-logo-img"
          style={{ height: h }}
          draggable={false}
        />
      </span>
    );
  }
  return (
    <span className={clsx('game-emblem', className)} title={meta.label}>
      <img
        src={`/img/games/${meta.slug}.webp`}
        alt={meta.label}
        className="game-logo-img for-dark"
        style={{ height: h }}
        draggable={false}
      />
      <img
        src={`/img/games/${meta.slug}-light.webp`}
        alt={meta.label}
        className="game-logo-img for-light"
        style={{ height: h }}
        draggable={false}
      />
    </span>
  );
}

export function GameChip({
  game,
  suffix,
  surface = 'dark',
  className,
}: {
  game: GameId;
  suffix?: string;
  surface?: 'auto' | 'dark';
  className?: string;
}) {
  return (
    <span
      className={clsx('game-chip', className)}
      data-game={game.toLowerCase()}
      data-surface={surface}
      title={GAME_META[game].label}
    >
      <GameIcon game={game} size={14} surface={surface} />
      {suffix && <span className="game-chip-suffix">{suffix}</span>}
    </span>
  );
}
