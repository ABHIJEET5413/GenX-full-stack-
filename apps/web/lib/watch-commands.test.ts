import { describe, expect, it } from 'vitest';
import { findWatchSlashCommand, parseWatchSlashCommand, WATCH_SLASH_COMMANDS } from './watch-commands';
import { filterWatchCommands } from '../components/watch/watch-command-menu';

describe('Watch Together slash-command registry & parser', () => {
  it('parses standard, aliased, parameterized, secret, and unknown commands cleanly', () => {
    expect(parseWatchSlashCommand('hello world')).toEqual({ kind: 'NOT_COMMAND' });

    const kiss = parseWatchSlashCommand('/kiss @alice');
    expect(kiss.kind).toBe('COMMAND');
    if (kiss.kind === 'COMMAND') {
      expect(kiss.spec.command).toBe('kiss');
      expect(kiss.arg).toBe('@alice');
    }

    const alias = parseWatchSlashCommand('/flowers');
    expect(alias.kind === 'COMMAND' && alias.spec.command === 'petals').toBe(true);

    const secret = parseWatchSlashCommand('/moonlight');
    expect(secret.kind === 'COMMAND' && secret.spec.secret === true && secret.spec.command === 'moonlight').toBe(true);

    const unknown = parseWatchSlashCommand('/nonexistent123');
    expect(unknown).toEqual({ kind: 'UNKNOWN', rawCommand: 'nonexistent123' });
  });

  it('hides secret commands in autocomplete until unlocked and preserves extensibility', () => {
    expect(WATCH_SLASH_COMMANDS.length).toBeGreaterThanOrEqual(12);
    expect(findWatchSlashCommand('heartbeat')?.secret).toBe(true);

    const lockedList = filterWatchCommands('/', []);
    expect(lockedList.some((c) => c.secret)).toBe(false);
    expect(lockedList.some((c) => c.command === 'kiss')).toBe(true);

    const unlockedList = filterWatchCommands('/moon', ['moonlight']);
    expect(unlockedList.map((c) => c.command)).toEqual(['moonlight']);
  });
});
