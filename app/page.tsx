import HomePage from "./components/HomePage";
import { HomeLanguage } from "./context/LanguageContext";
import { homeMetadata } from "./seo";

export const metadata = homeMetadata("en");

export default function Page() {
  return (
    <HomeLanguage language="en">
      <HomePage />
    </HomeLanguage>
  );
}
