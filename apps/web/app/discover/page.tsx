import { SiteShell } from "../../components/SiteShell";
import { Discovery } from "./_components/Discovery";
import { asset, catalog } from "../../lib/catalog";
import { parseDiscoveryParams } from "../../lib/discovery-model";
import { classicCover } from "../../lib/classic-cover";

const { originals, classics, previews } = catalog;
const originalCovers = Object.fromEntries(
  originals.map(({ id, coverAssetId }) => [id, asset(coverAssetId)]),
);
const classicCovers = Object.fromEntries(
  classics.map(({ id }) => [id, classicCover(id, "card")]),
);

export const metadata = {
  title: "이야기 탐색",
  description: `오리지널 ${originals.length}편, 읽을 수 있는 고전 ${classics.length}편과 공개 예정 콘셉트 ${previews.length}편을 둘러보세요.`,
};

export default async function Discover({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const initialFilters = parseDiscoveryParams(await searchParams);
  return (
    <SiteShell>
      <div className="page-intro discovery-intro">
        <p className="preview-eyebrow">THE FIRSTSCENE COLLECTION</p>
        <h1>
          어떤 장면에
          <br />
          머무르고 싶나요?
        </h1>
        <p>
          지금 읽을 수 있는 오리지널 {originals.length}편과 고전{" "}
          {classics.length}편, 그리고 공개 예정 콘셉트 {previews.length}편.
        </p>
      </div>
      <Discovery
        originals={originals}
        classics={classics}
        originalCovers={originalCovers}
        classicCovers={classicCovers}
        initialFilters={initialFilters}
      />
    </SiteShell>
  );
}
