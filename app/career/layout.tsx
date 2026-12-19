import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Careers — Open Roles in Legal, Tax and Product Design",
  description:
    "Join Paprs and help expats, freelancers and digital nomads get through Spanish and European bureaucracy. Open roles: co-founder (legal, tax and ops), product designer and startup mentor.",
  path: "/career",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
