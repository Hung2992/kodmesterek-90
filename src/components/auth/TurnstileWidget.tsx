import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Turnstile, TurnstileInstance } from '@marsidev/react-turnstile';

export interface TurnstileWidgetRef {
  getToken: () => string | null;
  reset: () => void;
}

interface TurnstileWidgetProps {
  onVerify?: (token: string) => void;
  onError?: (error: string) => void;
  onExpire?: () => void;
  className?: string;
}

/**
 * Cloudflare Turnstile CAPTCHA widget for bot protection.
 * 
 * Usage:
 * 1. Get your site key from Cloudflare Dashboard
 * 2. Add TURNSTILE_SITE_KEY to your environment or use the test key for development
 * 3. Pass the token to Supabase auth via captchaToken option
 * 
 * Test keys (for development):
 * - Always passes: 1x00000000000000000000AA
 * - Always fails: 2x00000000000000000000AB
 * - Forces interactive: 3x00000000000000000000FF
 */
const TurnstileWidget = forwardRef<TurnstileWidgetRef, TurnstileWidgetProps>(
  ({ onVerify, onError, onExpire, className }, ref) => {
    const turnstileRef = useRef<TurnstileInstance>(null);
    const [token, setToken] = useState<string | null>(null);

    // Development mode uses a test key that always passes
    // In production, you should set VITE_TURNSTILE_SITE_KEY or use Supabase Dashboard config
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

    useImperativeHandle(ref, () => ({
      getToken: () => token,
      reset: () => {
        turnstileRef.current?.reset();
        setToken(null);
      },
    }));

    const handleVerify = (verifyToken: string) => {
      setToken(verifyToken);
      onVerify?.(verifyToken);
    };

    const handleError = () => {
      setToken(null);
      onError?.('CAPTCHA verification failed');
    };

    const handleExpire = () => {
      setToken(null);
      onExpire?.();
    };

    return (
      <div className={className}>
        <Turnstile
          ref={turnstileRef}
          siteKey={siteKey}
          onSuccess={handleVerify}
          onError={handleError}
          onExpire={handleExpire}
          options={{
            theme: 'auto',
            size: 'normal',
          }}
        />
      </div>
    );
  }
);

TurnstileWidget.displayName = 'TurnstileWidget';

export default TurnstileWidget;
