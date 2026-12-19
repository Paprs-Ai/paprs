import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How Paprs collects, uses and protects your personal data under the GDPR and Spanish data-protection law (LOPDGDD), and how to exercise your rights.",
  path: "/privacy",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
