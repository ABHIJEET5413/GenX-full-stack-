'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@genx/ui-kit';
import { useLocale } from './app-providers';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  label?: string;
  disabled?: boolean;
  onCredential: (idToken: string) => void | Promise<void>;
}

export function GoogleSignInButton({ label, disabled = false, onCredential }: GoogleSignInButtonProps) {
  const { tr } = useLocale();
  const clientId = (
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ??
    process.env.NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID ??
    ''
  ).trim();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  const [gsiReady, setGsiReady] = useState(false);

  callbackRef.current = onCredential;

  useEffect(() => {
    if (!clientId || disabled) return;
    let active = true;

    const setup = () => {
      if (!active || !window.google?.accounts?.id || !hostRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: { credential?: string }) => {
          if (response.credential) {
            void callbackRef.current(response.credential);
          }
        },
      });
      hostRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(hostRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
      });
      setGsiReady(true);
    };

    if (window.google?.accounts?.id) {
      setup();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[data-genx-gsi="1"]');
      if (existing) {
        existing.addEventListener('load', setup);
      } else {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.dataset.genxGsi = '1';
        script.addEventListener('load', setup);
        document.head.appendChild(script);
      }
    }

    return () => {
      active = false;
    };
  }, [clientId, disabled]);

  if (!clientId) {
    return (
      <Button type="button" variant="secondary" fullWidth disabled>
        {label ?? tr('auth.continueWithGoogle')} (Google Client ID not set)
      </Button>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 6, justifyItems: 'center' }}>
      <div
        ref={hostRef}
        aria-disabled={disabled}
        style={{
          minHeight: 40,
          opacity: disabled ? 0.5 : 1,
          pointerEvents: disabled ? 'none' : 'auto',
        }}
      />
      {!gsiReady && (
        <Button type="button" variant="secondary" fullWidth disabled>
          {label ?? tr('auth.continueWithGoogle')}…
        </Button>
      )}
    </div>
  );
}
