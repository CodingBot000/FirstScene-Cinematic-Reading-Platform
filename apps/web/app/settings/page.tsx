import { SiteShell } from "../../components/SiteShell";
import { SettingsPanel } from "./_components/SettingsPanel";
export const metadata = { title: "읽기 설정" };
export default function Settings() {
  return (
    <SiteShell>
      <article className="prose-page settings-page">
        <h1 className="fs-sr-only">읽기 설정</h1>
        <SettingsPanel />
        <p>
          <a href="/about" className="fs-text-link">
            AI 제작·개인정보 안내
          </a>
        </p>
      </article>
    </SiteShell>
  );
}
