import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "The terms that govern your use of Paprs, the self-service tool for Spanish bureaucracy, residency and tax paperwork.",
  path: "/terms",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
