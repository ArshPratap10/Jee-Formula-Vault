"use client";

import React, { useEffect } from "react";
import { ensureDatabaseSeeded } from "@/lib/db";

export function VaultProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    void ensureDatabaseSeeded();
  }, []);

  return <>{children}</>;
}
