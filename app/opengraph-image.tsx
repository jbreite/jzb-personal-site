import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Josh Breite, product engineer in New York";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const assets = join(process.cwd(), "assets");
const [interRegular, interSemiBold, avatar] = await Promise.all([
  readFile(join(assets, "Inter-400.woff")),
  readFile(join(assets, "Inter-600.woff")),
  readFile(join(assets, "avatar.jpg"), "base64"),
]);

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "white",
          color: "#111",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 96,
            bottom: 88,
            display: "flex",
            alignItems: "center",
            gap: 32,
          }}
        >
          <img
            src={`data:image/jpeg;base64,${avatar}`}
            width={120}
            height={120}
            style={{ borderRadius: 60, objectFit: "cover" }}
            alt=""
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 64,
                fontWeight: 600,
                letterSpacing: -1.9,
                lineHeight: 1,
              }}
            >
              Josh Breite
            </div>
            <div style={{ fontSize: 28, color: "#9a9a9a", marginTop: 12 }}>
              Product engineer · New York
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: interRegular, style: "normal", weight: 400 },
        { name: "Inter", data: interSemiBold, style: "normal", weight: 600 },
      ],
    }
  );
}
