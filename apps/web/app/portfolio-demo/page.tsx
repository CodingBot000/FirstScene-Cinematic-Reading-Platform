import type { Metadata } from "next";
import { SiteShell } from "../../components/SiteShell";

export const metadata: Metadata = {
  title: "포트폴리오 데모",
  description: "FirstScene의 시네마틱 리딩을 영상으로 만나보세요.",
};

export default function PortfolioDemoPage() {
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;
  const videoPath = "/portfolio-demo/latest.mp4";
  const videoUrl = revision
    ? videoPath + "?v=" + encodeURIComponent(revision)
    : videoPath;

  return (
    <SiteShell>
      <section className="page-intro">
        <h1>FirstScene 포트폴리오 데모</h1>
        <video
          aria-label="FirstScene 포트폴리오 데모 영상"
          controls
          playsInline
          preload="metadata"
          src={videoUrl}
          style={{
            display: "block",
            width: "100%",
            maxHeight: "70svh",
            borderRadius: 8,
            backgroundColor: "var(--fs-text)",
          }}
        >
          <a href={videoUrl}>MP4 영상 열기</a>
        </video>
      </section>
    </SiteShell>
  );
}
