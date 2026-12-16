import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { USER } from './data/mock';

export interface AvatarCrop {
  /** лівий край квадрата, частка ширини сцени 0..1 */
  x: number;
  /** верхній край квадрата, частка висоти сцени 0..1 */
  y: number;
  /** сторона квадрата, частка ширини сцени 0..1 */
  size: number;
}

export interface Profile {
  /** «Як до Вас звертатися?» */
  name: string;
  phone: string;
  email: string;
  /** вихідне фото (зменшене), щоб можна було повторно кадрувати */
  photo?: string;
  /** останній кадр у редакторі (координати в пікселях вікна 280px) */
  crop?: AvatarCrop;
  /** готовий квадратний аватар для показу */
  avatar?: string;
}

export const PROFILE_KEY = 'mono-profile';

/** Ініціали з імені: «Дмитро Новак» → «ДН». */
export function initialsOf(name: string, fallback = ''): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || fallback
  );
}

const DEFAULTS: Profile = {
  name: USER.profileName,
  phone: USER.phone,
  email: USER.email,
};

function sanitize(raw: unknown): Profile {
  if (!raw || typeof raw !== 'object') return DEFAULTS;
  const p = raw as Partial<Profile>;
  const crop = p.crop;
  return {
    name: typeof p.name === 'string' && p.name.trim() ? p.name : DEFAULTS.name,
    phone: typeof p.phone === 'string' && p.phone.trim() ? p.phone : DEFAULTS.phone,
    email: typeof p.email === 'string' && p.email.trim() ? p.email : DEFAULTS.email,
    photo: typeof p.photo === 'string' && p.photo.startsWith('data:image/') ? p.photo : undefined,
    crop:
      crop &&
      typeof crop.x === 'number' &&
      typeof crop.y === 'number' &&
      typeof crop.size === 'number' &&
      crop.size > 0.05 &&
      crop.size <= 1.2 &&
      crop.x >= -0.5 &&
      crop.x <= 1.5 &&
      crop.y >= -0.5 &&
      crop.y <= 1.5
        ? { x: crop.x, y: crop.y, size: crop.size }
        : undefined,
    avatar:
      typeof p.avatar === 'string' && p.avatar.startsWith('data:image/') ? p.avatar : undefined,
  };
}

function load(): Profile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULTS;
    return sanitize(JSON.parse(raw));
  } catch {
    return DEFAULTS;
  }
}

interface ProfileContextValue {
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  resetProfile: () => void;
}

const ProfileCtx = createContext<ProfileContextValue>({
  profile: DEFAULTS,
  updateProfile: () => {},
  resetProfile: () => {},
});

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(load);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* localStorage может быть переполнен или недоступен */
    }
  }, [profile]);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((p) => ({ ...p, ...patch }));
  }, []);

  const resetProfile = useCallback(() => setProfile(DEFAULTS), []);

  const value = useMemo(
    () => ({ profile, updateProfile, resetProfile }),
    [profile, updateProfile, resetProfile],
  );

  return <ProfileCtx.Provider value={value}>{children}</ProfileCtx.Provider>;
}

export function useProfile() {
  return useContext(ProfileCtx);
}
