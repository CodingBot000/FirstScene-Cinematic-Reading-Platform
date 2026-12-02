// These exact releases differ only in beat effects; text and beat order are identical.
const presentationOnlyRevisions: Readonly<Record<string, readonly string[]>> = {
  "post-office": [
    "f60bc06871513809ccb302d950cf98faf59ec7f3a671a5f2c1b0fc2756648d65",
    "70561a6a020083d4dcc4fe271619893d94a5d65c4c4da85916c4cb6aae67ccdd",
    "8debd5ee622cea0a56fdedad0dca58650f8ed6ae21a46c20bf968caf257b3e6d",
  ],
  "tide-station": [
    "cabf9b98c0def39935378bea4dd467b34c93bf73b17796e6d9a68475c0b04e62",
    "161073320d3c32c85c558ed961c1a4cbd72f086e96013493544c3754d5e6401b",
    "4e033c72c7516ed16d7b49829a324cdae09bacb8701625320271b68be8249b8d",
  ],
};

export function compatibleContentHashes(
  storyId: string,
  version: number,
  first: string,
  second: string,
): boolean {
  if (first === second) return true;
  const revisions = presentationOnlyRevisions[storyId];
  return (
    version === 1 &&
    !!revisions &&
    revisions.includes(first) &&
    revisions.includes(second)
  );
}
