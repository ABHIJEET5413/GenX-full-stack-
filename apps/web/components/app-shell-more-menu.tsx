'use client';

import { useRouter } from 'next/navigation';
import {
  Calendar,
  Compass,
  Gamepad2,
  HeartHandshake,
  Languages,
  LogOut,
  Palette,
  Phone,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { ActionMenu, Modal, type ActionMenuItem, type Theme } from '@genx/ui-kit';
import { useLocale } from './app-providers';

const THEME_OPTIONS: readonly Theme[] = ['dark', 'light', 'neon', 'cyberpunk', 'system'];

const SECONDARY_SPACES = [
  { href: '/calls', label: 'Calls', icon: Phone },
  { href: '/play', label: 'Play', icon: Gamepad2 },
  { href: '/matchmaking', label: 'Match', icon: HeartHandshake },
  { href: '/communities', label: 'Groups', icon: Users },
  { href: '/events', label: 'Events', icon: Calendar },
  { href: '/studio', label: 'Studio', icon: Sparkles },
  { href: '/settings', label: 'Privacy & settings', icon: Settings },
] as const;

interface AppShellMoreMenuProps {
  open: boolean;
  isAnonymous: boolean;
  theme: Theme;
  locale: 'en' | 'hi';
  onClose: () => void;
  onSetTheme: (t: Theme) => void;
  onToggleLocale: () => void;
  onSignOut: () => Promise<void>;
}

export function AppShellMoreMenu({
  open,
  isAnonymous,
  theme,
  locale,
  onClose,
  onSetTheme,
  onToggleLocale,
  onSignOut,
}: AppShellMoreMenuProps) {
  const router = useRouter();
  const { tr } = useLocale();

  const items: ActionMenuItem[] = [
    ...SECONDARY_SPACES.map((space) => {
      const Icon = space.icon;
      return {
        id: space.href,
        label: isAnonymous ? `🔒 ${space.label}` : space.label,
        icon: <Icon size={16} />,
        onSelect: () => {
          onClose();
          router.push(isAnonymous ? '/complete-account' : space.href);
        },
      };
    }),
    {
      id: 'switch-locale',
      label: locale === 'en' ? 'Language: EN / हि' : 'भाषा: हि / EN',
      icon: <Languages size={16} />,
      dividerBefore: true,
      onSelect: () => {
        onToggleLocale();
      },
    },
    {
      id: 'sign-out',
      label: tr('auth.signOut'),
      icon: <LogOut size={16} />,
      tone: 'danger',
      dividerBefore: true,
      onSelect: () => {
        onClose();
        void onSignOut();
      },
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title={tr('home.moreMenu')} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <Palette size={13} />
            <span>Theme</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => onSetTheme(opt)}
                style={{
                  border: `1px solid ${theme === opt ? 'var(--accent)' : 'var(--line)'}`,
                  background: theme === opt ? 'rgba(var(--accentRgb, 212, 168, 83), 0.14)' : 'var(--bg)',
                  color: theme === opt ? 'var(--accent)' : 'var(--ink)',
                  borderRadius: 999,
                  padding: '5px 12px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tr(`themes.${opt}`)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--line)', paddingTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
            <Compass size={13} />
            <span>Spaces & Account</span>
          </div>
          <ActionMenu items={items} ariaLabel={tr('home.moreMenu')} />
        </div>
      </div>
    </Modal>
  );
}
