import type { LinkedAccount } from '../types/gform';

const OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/forms.body',
  'https://www.googleapis.com/auth/forms.responses.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
].join(' ');

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: {
    prompt?: string;
    login_hint?: string;
  }) => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: { type: string; message?: string }) => void;
          }) => GoogleTokenClient;
          revoke: (token: string, done?: () => void) => void;
        };
      };
    };
  }
}

interface UserInfoResponse {
  email: string;
  name?: string;
  picture?: string;
}

async function fetchUserProfile(accessToken: string): Promise<UserInfoResponse> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) {
    throw new Error('Failed to fetch Google user profile');
  }
  return (await res.json()) as UserInfoResponse;
}

export function isGoogleIdentityReady(): boolean {
  return Boolean(window.google?.accounts?.oauth2?.initTokenClient);
}

export function requestGoogleAccountToken(
  clientId: string,
  options?: { loginHint?: string }
): Promise<LinkedAccount> {
  return new Promise((resolve, reject) => {
    if (!clientId.trim()) {
      reject(new Error('Google OAuth Client ID is not configured.'));
      return;
    }
    if (!isGoogleIdentityReady()) {
      reject(
        new Error(
          'Google Identity Services script is still loading or blocked. Please check your internet connection.'
        )
      );
      return;
    }

    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId.trim(),
      scope: OAUTH_SCOPES,
      callback: async (response) => {
        if (response.error || !response.access_token) {
          reject(
            new Error(
              response.error_description ||
                response.error ||
                'Google sign-in was cancelled or failed.'
            )
          );
          return;
        }

        try {
          const profile = await fetchUserProfile(response.access_token);
          const expiresInMs = (response.expires_in ?? 3600) * 1000;
          resolve({
            email: profile.email,
            name: profile.name || profile.email,
            picture: profile.picture,
            accessToken: response.access_token,
            expiresAt: Date.now() + expiresInMs,
            status: 'active',
          });
        } catch (err) {
          reject(
            err instanceof Error
              ? err
              : new Error('Unable to read Google profile.')
          );
        }
      },
      error_callback: (err) => {
        reject(new Error(err.message || `OAuth popup error: ${err.type}`));
      },
    });

    client.requestAccessToken({
      prompt: options?.loginHint ? '' : 'select_account',
      login_hint: options?.loginHint,
    });
  });
}

export function revokeGoogleToken(accessToken: string): void {
  if (accessToken && window.google?.accounts?.oauth2?.revoke) {
    window.google.accounts.oauth2.revoke(accessToken);
  }
}
