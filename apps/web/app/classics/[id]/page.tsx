import { notFound, permanentRedirect } from "next/navigation";
import { catalog } from "../../../lib/catalog";

export default async function ClassicReadRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const story = catalog.readableById((await params).id);
  if (story?.kind !== "classic") notFound();
  permanentRedirect("/read/" + story.id);
}
