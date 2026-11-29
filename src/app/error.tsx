"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="space-y-3 rounded-md border p-6">
      <h1 className="text-lg font-semibold">No pudimos cargar la información</h1>
      <p className="text-sm text-muted-foreground">
        Ocurrió un problema temporal. Vuelve a intentarlo en unos minutos y, mientras tanto, consulta los canales
        oficiales.
      </p>
      <Button onClick={reset}>Reintentar</Button>
    </div>
  );
}
