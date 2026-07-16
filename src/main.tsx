import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BluxProvider } from "@bluxcc/react";
import App from "./App.tsx";
import { APP_ID, APP_NAME, DEFAULT_NETWORK, SUPPORTED_NETWORKS } from "./blux";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/*
      BluxProvider initializes the SDK and must wrap anything that uses Blux
      hooks. It also supplies the TanStack QueryClient the data hooks depend on,
      so you don't need your own <QueryClientProvider>.

      Every field below is optional except appId, appName and networks.
      Full reference: https://docs.blux.cc/configuration
    */}
    <BluxProvider
      config={{
        appId: APP_ID,
        appName: APP_NAME,
        networks: SUPPORTED_NETWORKS,
        defaultNetwork: DEFAULT_NETWORK,

        // Which auth methods appear in the login modal. 'email' / 'passkey' /
        // 'google' need your appId (and socials must be enabled on the
        // dashboard). Start with just ['wallet'] if you prefer.
        loginMethods: ["wallet", "email", "passkey"],
        // Block explorer used for the links Blux renders.
        explorer: "stellarexpert",

        // Theme the modal to match your brand. All tokens are optional —
        // see the Appearance card and https://docs.blux.cc/configuration.
        appearance: {
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          accentColor: "#aa3bff",
          borderRadius: "14px",
        },

        // A few more options you can uncomment:
        // lang: 'en',
        // excludeWallets: ['trezor'],
        // orderWallets: ['freighter', 'xbull', 'lobstr'],
        // walletConnect: { projectId: '…', url: '…', description: '…', icons: ['…'] },
      }}
    >
      <App />
    </BluxProvider>
  </StrictMode>,
);
