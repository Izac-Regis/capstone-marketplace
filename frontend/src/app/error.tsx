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
      <h1 className="text-slate-900 text-2xl font-semibold">Algo deu errado</h1>
      <p className="text-slate-600 mt-2 text-sm">
        Não foi possível carregar esta página. Tente novamente.
      </p>
      {error.digest ? (
        <p className="text-slate-400 mt-2 text-xs">Referência: {error.digest}</p>
      ) : null}
      <Button className="mt-6" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  );
}
