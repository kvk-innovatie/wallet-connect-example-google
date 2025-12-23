import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "wallet-connect-button": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "client-id"?: string;
        "api-key"?: string;
        business?: string;
        label?: string;
        lang?: string;
      };
    }
  }
}

export {};

