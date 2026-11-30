'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeProvider';
import { cn } from '@/lib/utils';

interface IsoThemeScopeProps {
  className?: string;
  children: React.ReactNode;
}

export function IsoThemeScope({ className, children }: IsoThemeScopeProps) {
  const { resolvedTheme } = useTheme();

  return (
    <div
      className={cn('iso husni-iso', className)}
      data-theme={resolvedTheme === 'dark' ? undefined : 'light'}
    >
      {children}
    </div>
  );
}
