"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IconCopy, IconDownload, IconPrinter } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { copyText } from "@/lib/copy";
import { downloadFile } from "@/lib/booking";
import { Card } from "../ui";

const pages = [
  { key: "menu", path: "/menu" },
  { key: "rate", path: "/rate" },
  { key: "book", path: "/book" },
  { key: "preorder", path: "/preorder" },
] as const;

type Code = { key: (typeof pages)[number]["key"]; url: string; dataUrl: string };

/** QR codes for the four guest pages: download as PNG, copy the link, or print an A6 card. */
export function QrCodes({ restaurantName }: { restaurantName: string }) {
  const t = useTranslations("settings.qr");
  const toast = useToast();
  const [codes, setCodes] = useState<Code[]>([]);
  const [printing, setPrinting] = useState<Code | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const QRCode = (await import("qrcode")).default;
      const origin = window.location.origin;
      const made = await Promise.all(
        pages.map(async (p) => {
          const url = origin + p.path;
          return { key: p.key, url, dataUrl: await QRCode.toDataURL(url, { margin: 1, width: 640 }) };
        }),
      );
      if (live) setCodes(made);
    })();
    return () => {
      live = false;
    };
  }, []);

  // Print one card: the print block is rendered, then the browser's print dialog opens.
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(null);
    window.addEventListener("afterprint", done, { once: true });
    const id = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("afterprint", done);
    };
  }, [printing]);

  const download = async (c: Code) => {
    const QRCode = (await import("qrcode")).default;
    const big = await QRCode.toDataURL(c.url, { margin: 2, width: 1024 });
    const blob = await (await fetch(big)).blob();
    downloadFile(`spice-rock-${c.key}-qr.png`, blob, "image/png");
  };

  const copy = async (c: Code) => {
    const ok = await copyText(c.url);
    toast(ok ? t("copied") : t("copyFailed", { url: c.url }));
  };

  return (
    <Card>
      <h2 className="mb-1 text-2xl">{t("title")}</h2>
      <p className="mb-4 text-muted">{t("text")}</p>
      <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {pages.map((p) => {
          const code = codes.find((c) => c.key === p.key);
          return (
            <li key={p.key} className="flex flex-col rounded-[16px] border border-line p-4">
              <div className="mx-auto mb-3 grid size-40 place-items-center rounded-xl bg-white">
                {code ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={code.dataUrl} alt={t("alt", { name: t(`${p.key}.name`) })} width={160} height={160} />
                ) : (
                  <span className="size-40 animate-pulse rounded-xl bg-sand" aria-hidden />
                )}
              </div>
              <b>{t(`${p.key}.name`)}</b>
              <span className="mb-3 text-sm text-muted">{t(`${p.key}.use`)}</span>
              <div className="mt-auto grid gap-2">
                <Button variant="outline" size="sm" className="min-h-11" disabled={!code} onClick={() => code && download(code)}>
                  <IconDownload size={18} aria-hidden /> <span>{t("download")}<span className="sr-only"> {t(`${p.key}.name`)}</span></span>
                </Button>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="ghost" size="sm" className="min-h-11 px-2" disabled={!code} onClick={() => code && copy(code)}>
                    <IconCopy size={18} aria-hidden /> <span>{t("copy")}<span className="sr-only"> {t(`${p.key}.name`)}</span></span>
                  </Button>
                  <Button variant="ghost" size="sm" className="min-h-11 px-2" disabled={!code} onClick={() => code && setPrinting(code)}>
                    <IconPrinter size={18} aria-hidden /> <span>{t("print")}<span className="sr-only"> {t(`${p.key}.name`)}</span></span>
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {printing &&
        createPortal(
          <div className="qr-print" data-testid="qr-print">
            <h2>{restaurantName}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={printing.dataUrl} alt="" />
            <p className="qr-print-title">{t(`${printing.key}.name`)}</p>
            <p>{t(`${printing.key}.print`)}</p>
            <small>{printing.url}</small>
          </div>,
          document.body,
        )}
    </Card>
  );
}
