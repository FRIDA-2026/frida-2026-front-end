'use client';

import { ReactNode, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { SidebarContext } from './SideBarBase';

interface SideBarItemProps {
  label: string;
  subtitle?: string;
  icon: ReactNode;
  title?: string;
  route?: string;
  onClick?: () => void;
}

export default function SideBarItem({
  label,
  subtitle,
  icon,
  title,
  route,
  onClick,
}: SideBarItemProps) {
  const router = useRouter();
  const expanded = useContext(SidebarContext);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (route) {
      void router.push(route);
    }
  };

  return (
    <button
      type="button"
      title={title}
      onClick={handleClick}
      className={`flex items-center py-2 font-medium rounded-md cursor-pointer
        transition-colors hover:bg-accent text-foreground pl-2 ${
          expanded ? 'pr-3' : 'pr-0'
        }`}
    >
      <span className="shrink-0">{icon}</span>
      <span
        className={`overflow-hidden transition-all text-left flex flex-col justify-center ${
          expanded ? 'ml-5 min-w-0 flex-1' : 'w-0'
        }`}
      >
        <span className="truncate font-medium">{label}</span>
        {subtitle && (
          <span className="truncate text-xs text-muted-foreground">
            {subtitle}
          </span>
        )}
      </span>
    </button>
  );
}
