import { USER } from '../data/mock';
import { useProfile, initialsOf } from '../profile';

export function Avatar({
  size = 32,
  className = '',
  textClassName = 'text-[11px]',
  fontClassName = 'font-bold',
}: {
  size?: number;
  className?: string;
  textClassName?: string;
  fontClassName?: string;
}) {
  const { profile } = useProfile();

  const initials = initialsOf(profile.name, USER.initials);

  if (profile.avatar) {
    return (
      <img
        src={profile.avatar}
        alt=""
        draggable={false}
        className={`rounded-full object-cover shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={`rounded-full bg-gradient-to-br from-[#8a74ff] to-[#4c3b8f] grid place-items-center text-white ${fontClassName} shrink-0 ${textClassName} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {initials}
    </span>
  );
}
