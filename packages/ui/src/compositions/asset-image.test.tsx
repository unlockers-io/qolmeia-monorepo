import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AssetImage } from "./asset-image";

describe("AssetImage", () => {
  it.each([
    "/assets/0b6f5d1e-4a8c-4f0e-9a51-6c2d3b7e8f90",
    "blob:https://app.example.com/upload-preview",
  ])("fetches %s directly without putting private content in the optimizer cache", (src) => {
    render(<AssetImage alt="Referência de marca" height={800} src={src} width={800} />);
    const image = screen.getByRole("img", { name: "Referência de marca" });
    expect(image.getAttribute("src")).toBe(new URL(src, window.location.href).href);
    expect(image.getAttribute("height")).toBe("800");
    expect(image.getAttribute("width")).toBe("800");
    expect(image.getAttribute("decoding")).toBe("async");
  });

  it("lazy-loads remote asset thumbnails", () => {
    render(
      <AssetImage alt="Arquivo" height={64} src="https://assets.example.com/a.png" width={64} />,
    );
    expect(screen.getByRole("img", { name: "Arquivo" }).getAttribute("loading")).toBe("lazy");
  });

  it("replaces an image that fails to load with a labelled placeholder", () => {
    render(<AssetImage alt="Arquivo" height={64} src="/assets/missing" width={64} />);
    fireEvent.error(screen.getByRole("img", { name: "Arquivo" }));
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Arquivo").tagName).toBe("SPAN");
  });
});
