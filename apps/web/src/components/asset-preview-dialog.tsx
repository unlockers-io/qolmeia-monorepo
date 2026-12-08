"use client";

import { buttonVariants } from "@repo/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { AssetImage } from "@repo/ui/compositions/asset-image";
import { DialogCloseButton } from "@repo/ui/compositions/dialog-close-button";
import { MarkdownResponse } from "@repo/ui/compositions/markdown-response";
import { cn } from "@repo/ui/lib/utils";
import type { LibraryAsset } from "@repo/worker-api/contracts";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "skullet/react";

import { queryKeys } from "@/lib/query-keys";

type AssetPreviewDialogProps = {
  asset: LibraryAsset | null;
  onClose: () => void;
};

const isImage = (mime: string): boolean => mime.startsWith("image/");
const isAudio = (mime: string): boolean => mime.startsWith("audio/");
const isText = (mime: string): boolean => mime.startsWith("text/") || mime === "application/json";

const SAMPLE_TEXT = [
  "Plano de conteúdo de verão",
  "",
  "Três posts por semana no Instagram, com foco nos lançamentos do cardápio de verão.",
  "",
  "Segunda: bastidores da cozinha.",
  "Quarta: produto da semana.",
  "Sexta: depoimento de cliente.",
].join("\n");

const AssetPreviewDialog = ({ asset: current, onClose }: AssetPreviewDialogProps) => {
  const [asset, setAsset] = useState(current);

  if (current !== null && current !== asset) {
    setAsset(current);
  }

  const wantsText = asset !== null && isText(asset.mimeType);

  const { data, isError } = useQuery({
    enabled: wantsText,
    queryFn: async (): Promise<string> => {
      if (!asset) {
        throw new Error("no asset");
      }

      const res = await fetch(asset.url);

      if (!res.ok) {
        throw new Error(`asset fetch failed (${res.status})`);
      }

      return res.text();
    },
    queryKey: queryKeys.assetText(asset?.id),
    staleTime: 5 * 60 * 1000,
  });

  const renderText = () => (
    <Skeleton
      data={data}
      error={
        isError ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            Não foi possível abrir este arquivo. Use o botão Baixar.
          </p>
        ) : undefined
      }
      label="Carregando arquivo"
      sample={SAMPLE_TEXT}
    >
      {(text) =>
        asset?.mimeType === "text/markdown" ? (
          <div className="text-sm leading-relaxed text-foreground">
            <MarkdownResponse>{text}</MarkdownResponse>
          </div>
        ) : (
          <pre className="overflow-auto rounded-lg bg-muted p-4 font-mono text-xs whitespace-pre-wrap text-foreground">
            {text}
          </pre>
        )
      }
    </Skeleton>
  );

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open={current !== null}
    >
      <DialogContent
        className="max-h-(--layout-max-h-dialog-viewport) gap-4 overflow-hidden sm:max-w-2xl"
        showCloseButton={false}
      >
        <DialogCloseButton />
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{asset?.name ?? "Arquivo"}</DialogTitle>
          <DialogDescription className="sr-only">Pré-visualização do arquivo</DialogDescription>
        </DialogHeader>

        <div className="max-h-dialog-body overflow-auto">
          {asset && isImage(asset.mimeType) ? (
            <AssetImage
              alt={asset.name}
              className="mx-auto max-h-popover-viewport rounded-lg object-contain"
              height={800}
              src={asset.url}
              width={1200}
            />
          ) : null}

          {asset && isAudio(asset.mimeType) ? (
            <audio aria-label={asset.name} className="w-full" controls src={asset.url}>
              <track kind="captions" />
            </audio>
          ) : null}

          {asset && isText(asset.mimeType) ? renderText() : null}

          {asset &&
          !isImage(asset.mimeType) &&
          !isAudio(asset.mimeType) &&
          !isText(asset.mimeType) ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Pré-visualização indisponível para este tipo de arquivo.
            </p>
          ) : null}
        </div>

        <DialogFooter>
          {asset ? (
            <a
              className={cn(buttonVariants({ variant: "outline" }))}
              href={asset.url}
              rel="noreferrer"
              target="_blank"
            >
              <Download aria-hidden className="size-4" />
              Baixar
            </a>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export { AssetPreviewDialog };
