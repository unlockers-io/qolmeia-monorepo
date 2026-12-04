"use client";

import { ImageOff } from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

import { cn } from "../lib/utils";

type AssetImageProps = Omit<ImageProps, "loader" | "unoptimized">;

// Private assets are session-authorized same-origin paths or browser-local blob URLs.
// Fetch them in the browser, where the session cookie applies, not through the
// optimizer, which fetches without it and caches beyond authorization.
const AssetImage = ({ alt, className, src, ...props }: AssetImageProps) => {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);

  if (failedSrc === src) {
    return (
      <span
        className={cn(
          "flex min-h-16 items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
      >
        <ImageOff aria-hidden className="size-6" />
        <span className="sr-only">{alt}</span>
      </span>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      className={className}
      onError={() => {
        setFailedSrc(src);
      }}
      src={src}
      unoptimized
    />
  );
};

export { AssetImage };
