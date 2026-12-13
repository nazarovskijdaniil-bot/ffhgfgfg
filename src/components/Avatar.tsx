import { USER } from '../data/mock';
import { useProfile } from '../profile';

export function Avatar({
  size = 32,
  className = '',
  textClassName = 'text-[11px]',
}: {
  size?: number;
  className?: string;
  textClassName?: string;
}) {
  const { profile } = useProfile();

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
      className={`rounded-full bg-gradient-to-br from-[#8a74ff] to-[#4c3b8f] grid place-items-center text-white font-bold shrink-0 ${textClassName} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {USER.initials}
    </span>
  );
}
