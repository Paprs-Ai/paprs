import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "Which cookies and local storage the Paprs website uses, why, and how to manage or refuse them.",
  path: "/cookies",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
