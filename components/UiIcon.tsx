import type { ComponentType } from "react";

/** Icons drawn for the Hisaabi design (public/icons/ui/*.png, alpha masks): they take the text colour and are sized by CSS (.ui-ic). */
export type IconType = ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;

export const uiIcon = (name: string): IconType =>
  function UiIcon({ className }) {
    const m = `url(/icons/ui/${name}.png) center / contain no-repeat`;
    return <span aria-hidden className={"ui-ic" + (className ? " " + className : "")} style={{ WebkitMask: m, mask: m }} />;
  };
