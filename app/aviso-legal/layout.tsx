import { pageMetadata } from "../seo";

export const metadata = pageMetadata({
  title: "Aviso Legal (Legal Notice)",
  description:
    "Aviso legal de Paprs según la LSSI-CE: titular del sitio web, datos de contacto y condiciones de uso. Legal notice for paprs.app.",
  path: "/aviso-legal",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
