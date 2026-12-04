"use client";
import dynamic from "next/dynamic";
import { CanvasGuard } from "./CanvasGuard";
import { ENVIRONMENTS } from "@/lib/horror-assets";

const MansionCanvas = dynamic(() => import("./MansionCanvas").then((m) => m.MansionCanvas), { ssr: false });

export function MeetingBackdrop() {
  return (
    <div className="meeting-atmosphere" aria-hidden="true">
      <CanvasGuard label="meeting" background={ENVIRONMENTS["meeting-chamber"]}>
        <MansionCanvas variant="meeting" />
      </CanvasGuard>
    </div>
  );
}
