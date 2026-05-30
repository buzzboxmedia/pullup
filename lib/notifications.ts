import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Mobile pattern (see CLAUDE.md): we ask for push permission AFTER the user's
// first "I'm Down" tap — not on app open. Call ensurePushPermission() from that
// handler. It's idempotent: if permission is already granted/denied it won't
// re-prompt, so it's safe to call on every "I'm Down".

let asked = false;

/**
 * Request push permission once, lazily. Returns true if granted.
 * No-op (returns current status) if we've already prompted this session.
 */
export async function ensurePushPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  // canAskAgain === false means the user denied at the OS level; don't nag.
  if (!current.canAskAgain || asked) return current.granted;

  asked = true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/**
 * Fetch the Expo push token for this device. Call after permission is granted.
 * Store the result on the user's row / a push_tokens table once that exists.
 * TODO(Mo): wire EAS projectId once the EAS project is created.
 */
export async function getExpoPushToken(): Promise<string | null> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch (err) {
    console.warn('[notifications] could not get push token', err);
    return null;
  }
}
