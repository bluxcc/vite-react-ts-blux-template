// ---------------------------------------------------------------------------
// Central Blux configuration for the whole app.
//
// This is the one file most people will edit first. It holds your app id and
// the networks the template is wired for. `main.tsx` feeds these values into
// <BluxProvider>, and the header's network switcher reads them too.
//
// Docs: https://docs.blux.cc/react  ·  Dashboard: https://dashboard.blux.cc
// ---------------------------------------------------------------------------
import { networks } from "@bluxcc/react";

/**
 * Your Blux app id, copied from https://dashboard.blux.cc.
 * Required for email / passkey / social login. Swap this for your own.
 */
export const APP_ID = "get from https://dashboard.blxu.cc";

/** Display name shown in wallet prompts and the Blux modal. */
export const APP_NAME = "Stellar dApp Starter";

/**
 * The networks this app supports. `switchNetwork` can only move between the
 * networks listed here, so keep this in sync with the header switcher.
 * Available: networks.mainnet | testnet | futurenet | sandbox | standalone
 */
export const SUPPORTED_NETWORKS: string[] = [
  networks.testnet,
  networks.mainnet,
];

/** Which of SUPPORTED_NETWORKS the app boots on. */
export const DEFAULT_NETWORK: string = networks.testnet;

/** Friendly labels for every known network passphrase. */
export const NETWORK_LABELS: Record<string, string> = {
  [networks.mainnet]: "Mainnet",
  [networks.testnet]: "Testnet",
  [networks.futurenet]: "Futurenet",
  [networks.sandbox]: "Sandbox",
  [networks.standalone]: "Standalone",
};

/** Turn a network passphrase into a short human label. */
export const networkName = (passphrase: string): string =>
  NETWORK_LABELS[passphrase] ?? "Custom";

/** External links used around the UI. */
export const LINKS = {
  docs: "https://docs.blux.cc",
  reactDocs: "https://docs.blux.cc/react",
  hooks: "https://docs.blux.cc/react/hooks",
  dashboard: "https://dashboard.blux.cc",
  demo: "https://demo.blux.cc",
  github: "https://github.com/bluxcc",
} as const;
