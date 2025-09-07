"use client";

import { useState } from 'react';
import FalqonLanding from '@/components/LandingAndAuth';
import { AppShell } from '@/components/AppShell';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (isAuthenticated) {
    return <AppShell />;
  }

  return <FalqonLanding />;
}