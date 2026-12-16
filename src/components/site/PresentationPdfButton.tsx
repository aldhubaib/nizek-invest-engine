import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PresentationPdfButton() {
  const [preparing, setPreparing] = useState(false);

  async function savePdf() {
    setPreparing(true);
    try {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map((image) => image.decode().catch(() => undefined)),
      );
      window.print();
    } finally {
      setPreparing(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="shrink-0 print:hidden"
      disabled={preparing}
      onClick={() => void savePdf()}
      title="Choose Save as PDF in the print dialog"
    >
      {preparing ? <LoaderCircle className="animate-spin" /> : <Download />}
      {preparing ? "Preparing…" : "Save as PDF"}
    </Button>
  );
}