"use client";

import { useEffect } from "react";
import { Button } from "@/presentation/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Algo deu errado</h1>
      <p className="mt-2 text-sm text-slate-600">
        Não foi possível carregar esta página. Tente novamente.
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-slate-400">Referência: {error.digest}</p>
      ) : null}
      <Button className="mt-6" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
