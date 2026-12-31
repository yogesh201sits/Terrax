import type { ReactNode } from "react";
import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { Head } from "nextra/components";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";

export const metadata = {
  title: {
    default: "Terrax Documentation",
    template: "%s – Terrax Docs",
  },
  description: "Official documentation for the Terrax Python SDK and observability platform.",
};

const navbar = (
  <Navbar
    logo={
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
        <img
          src="/logo.png"
          alt="Terrax"
          style={{ width: 24, height: 24, objectFit: "contain" }}
        />
        <strong>Terrax</strong>
        <span style={{ fontSize: "0.75rem", opacity: 0.6 }}>Docs</span>
      </span>
    }
    projectLink="https://github.com/yogesh201sits/Terrax"
  />
);

const footer = (
  <Footer>
    Terrax Documentation © {new Date().getFullYear()} — OpenTelemetry-powered observability for AI agents.
  </Footer>
);

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <Head />
      <body>
        <Layout
          navbar={navbar}
          footer={footer}
          pageMap={await getPageMap()}
          docsRepositoryBase="https://github.com/yogesh201sits/Terrax/tree/main/apps/docs"
          sidebar={{ defaultMenuCollapseLevel: 2 }}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
