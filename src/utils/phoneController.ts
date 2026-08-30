// Phone & Android Control utilities for Roxy Voice Assistant

export interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship?: string;
}

const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: 'Rahul', phone: '+919876543210', relationship: 'Best Friend' },
  { id: '2', name: 'Mummy', phone: '+919812345678', relationship: 'Mother' },
  { id: '3', name: 'Papa', phone: '+919823456789', relationship: 'Father' },
  { id: '4', name: 'Pooja', phone: '+919834567890', relationship: 'Friend' },
  { id: '5', name: 'Bhai', phone: '+919845678901', relationship: 'Brother' },
  { id: '6', name: 'Boss', phone: '+919856789012', relationship: 'Work' },
];

export function getSavedContacts(): Contact[] {
  try {
    const saved = localStorage.getItem('roxy_phone_contacts');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error loading contacts', e);
  }
  return DEFAULT_CONTACTS;
}

export function saveContacts(contacts: Contact[]) {
  try {
    localStorage.setItem('roxy_phone_contacts', JSON.stringify(contacts));
  } catch (e) {
    console.error('Error saving contacts', e);
  }
}

export function findContact(nameOrNumber: string): Contact | null {
  const clean = nameOrNumber.trim().toLowerCase();
  const contacts = getSavedContacts();

  // Exact or partial name match
  const match = contacts.find(
    (c) =>
      c.name.toLowerCase() === clean ||
      c.name.toLowerCase().includes(clean) ||
      clean.includes(c.name.toLowerCase()) ||
      (c.relationship && c.relationship.toLowerCase().includes(clean))
  );

  return match || null;
}

// Clean phone number helper
export function sanitizePhoneNumber(input: string): string {
  let cleaned = input.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = '+91' + cleaned.substring(1);
  } else if (!cleaned.startsWith('+') && cleaned.length === 10) {
    cleaned = '+91' + cleaned;
  }
  return cleaned;
}

// App Deep Links & Intents for Android
export const ANDROID_APPS: Record<
  string,
  {
    name: string;
    packageId?: string;
    intentUrl: (query?: string) => string;
    fallbackUrl: (query?: string) => string;
  }
> = {
  whatsapp: {
    name: 'WhatsApp',
    packageId: 'com.whatsapp',
    intentUrl: (q) => (q ? `whatsapp://send?text=${encodeURIComponent(q)}` : 'whatsapp://'),
    fallbackUrl: (q) => (q ? `https://wa.me/?text=${encodeURIComponent(q)}` : 'https://web.whatsapp.com'),
  },
  youtube: {
    name: 'YouTube',
    packageId: 'com.google.android.youtube',
    intentUrl: (q) => (q ? `vnd.youtube://results?q=${encodeURIComponent(q)}` : 'vnd.youtube://'),
    fallbackUrl: (q) => (q ? `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` : 'https://youtube.com'),
  },
  instagram: {
    name: 'Instagram',
    packageId: 'com.instagram.android',
    intentUrl: (q) => (q ? `instagram://user?username=${encodeURIComponent(q)}` : 'instagram://app'),
    fallbackUrl: (q) => (q ? `https://instagram.com/${encodeURIComponent(q)}` : 'https://instagram.com'),
  },
  camera: {
    name: 'Camera',
    packageId: 'com.android.camera',
    intentUrl: () => 'intent:#Intent;action=android.media.action.IMAGE_CAPTURE;category=android.intent.category.DEFAULT;end',
    fallbackUrl: () => 'https://camera.google.com',
  },
  phone: {
    name: 'Phone / Dialer',
    packageId: 'com.google.android.dialer',
    intentUrl: (q) => (q ? `tel:${q}` : 'tel:'),
    fallbackUrl: (q) => (q ? `tel:${q}` : 'tel:'),
  },
  dialer: {
    name: 'Phone / Dialer',
    packageId: 'com.google.android.dialer',
    intentUrl: (q) => (q ? `tel:${q}` : 'tel:'),
    fallbackUrl: (q) => (q ? `tel:${q}` : 'tel:'),
  },
  maps: {
    name: 'Google Maps',
    packageId: 'com.google.android.apps.maps',
    intentUrl: (q) => (q ? `geo:0,0?q=${encodeURIComponent(q)}` : 'geo:0,0'),
    fallbackUrl: (q) => (q ? `https://www.google.com/maps/search/${encodeURIComponent(q)}` : 'https://maps.google.com'),
  },
  chrome: {
    name: 'Google Chrome',
    packageId: 'com.android.chrome',
    intentUrl: (q) => (q ? `googlechrome://navigate?url=${encodeURIComponent(q)}` : 'googlechrome://'),
    fallbackUrl: (q) => (q ? `https://www.google.com/search?q=${encodeURIComponent(q)}` : 'https://google.com'),
  },
  browser: {
    name: 'Web Browser',
    packageId: 'com.android.chrome',
    intentUrl: (q) => (q ? `https://www.google.com/search?q=${encodeURIComponent(q)}` : 'https://google.com'),
    fallbackUrl: (q) => (q ? `https://www.google.com/search?q=${encodeURIComponent(q)}` : 'https://google.com'),
  },
  gallery: {
    name: 'Photos / Gallery',
    packageId: 'com.google.android.apps.photos',
    intentUrl: () => 'intent:#Intent;action=android.intent.action.VIEW;type=image/*;end',
    fallbackUrl: () => 'https://photos.google.com',
  },
  photos: {
    name: 'Google Photos',
    packageId: 'com.google.android.apps.photos',
    intentUrl: () => 'intent:#Intent;action=android.intent.action.VIEW;type=image/*;end',
    fallbackUrl: () => 'https://photos.google.com',
  },
  settings: {
    name: 'Android Settings',
    packageId: 'com.android.settings',
    intentUrl: () => 'intent:#Intent;action=android.settings.SETTINGS;end',
    fallbackUrl: () => 'intent:#Intent;action=android.settings.SETTINGS;end',
  },
  clock: {
    name: 'Clock & Alarms',
    packageId: 'com.google.android.deskclock',
    intentUrl: () => 'intent:#Intent;action=android.intent.action.SET_ALARM;end',
    fallbackUrl: () => 'https://time.is',
  },
  alarm: {
    name: 'Clock & Alarms',
    packageId: 'com.google.android.deskclock',
    intentUrl: () => 'intent:#Intent;action=android.intent.action.SET_ALARM;end',
    fallbackUrl: () => 'https://time.is',
  },
  calculator: {
    name: 'Calculator',
    packageId: 'com.google.android.calculator',
    intentUrl: () => 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end',
    fallbackUrl: () => 'https://www.google.com/search?q=calculator',
  },
  spotify: {
    name: 'Spotify',
    packageId: 'com.spotify.music',
    intentUrl: (q) => (q ? `spotify:search:${encodeURIComponent(q)}` : 'spotify:'),
    fallbackUrl: (q) => (q ? `https://open.spotify.com/search/${encodeURIComponent(q)}` : 'https://open.spotify.com'),
  },
  telegram: {
    name: 'Telegram',
    packageId: 'org.telegram.messenger',
    intentUrl: (q) => (q ? `tg://resolve?domain=${encodeURIComponent(q)}` : 'tg://'),
    fallbackUrl: (q) => (q ? `https://t.me/${encodeURIComponent(q)}` : 'https://web.telegram.org'),
  },
  gmail: {
    name: 'Gmail',
    packageId: 'com.google.android.gm',
    intentUrl: (q) => (q ? `mailto:${encodeURIComponent(q)}` : 'mailto:'),
    fallbackUrl: (q) => (q ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(q)}` : 'https://mail.google.com'),
  },
  facebook: {
    name: 'Facebook',
    packageId: 'com.facebook.katana',
    intentUrl: () => 'fb://',
    fallbackUrl: () => 'https://facebook.com',
  },
  twitter: {
    name: 'X (Twitter)',
    packageId: 'com.twitter.android',
    intentUrl: (q) => (q ? `twitter://search?query=${encodeURIComponent(q)}` : 'twitter://'),
    fallbackUrl: (q) => (q ? `https://x.com/search?q=${encodeURIComponent(q)}` : 'https://x.com'),
  },
  snapchat: {
    name: 'Snapchat',
    packageId: 'com.snapchat.android',
    intentUrl: () => 'snapchat://',
    fallbackUrl: () => 'https://snapchat.com',
  },
};

// Torch / Flashlight track state
let activeTorchStream: MediaStream | null = null;

export async function toggleFlashlight(turnOn: boolean): Promise<{ success: boolean; state: string; message: string }> {
  try {
    if (!turnOn) {
      if (activeTorchStream) {
        activeTorchStream.getTracks().forEach((track) => track.stop());
        activeTorchStream = null;
      }
      return { success: true, state: 'off', message: 'Flashlight turned OFF' };
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      activeTorchStream = stream;
      const track = stream.getVideoTracks()[0];
      const capabilities = (track.getCapabilities && track.getCapabilities()) as any;

      if (capabilities && capabilities.torch) {
        await (track as any).applyConstraints({
          advanced: [{ torch: true }],
        });
        return { success: true, state: 'on', message: 'Flashlight turned ON' };
      } else {
        return { success: true, state: 'on', message: 'Camera light stream activated' };
      }
    }
    return { success: false, state: 'unsupported', message: 'Flashlight not supported on this device/browser' };
  } catch (err: any) {
    console.error('Flashlight error:', err);
    return { success: false, state: 'error', message: err.message || 'Could not toggle flashlight' };
  }
}

export function triggerVibration(pattern: number | number[] = [200, 100, 200]): boolean {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
      return true;
    }
  } catch (e) {
    console.warn('Vibration failed', e);
  }
  return false;
}

export async function getDeviceBatteryInfo(): Promise<{
  level?: number;
  charging?: boolean;
  online: boolean;
  platform: string;
  time: string;
}> {
  let level = 100;
  let charging = true;

  try {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      const battery: any = await (navigator as any).getBattery();
      level = Math.round(battery.level * 100);
      charging = battery.charging;
    }
  } catch (e) {
    // ignore
  }

  return {
    level,
    charging,
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    platform: typeof navigator !== 'undefined' ? navigator.platform : 'Android',
    time: new Date().toLocaleTimeString(),
  };
}
