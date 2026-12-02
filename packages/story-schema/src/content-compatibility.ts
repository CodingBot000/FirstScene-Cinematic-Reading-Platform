// These exact releases differ only in beat effects; text and beat order are identical.
const presentationOnlyRevisions: Readonly<
  Record<string, readonly [string, string]>
> = {
  "post-office": [
    "f60bc06871513809ccb302d950cf98faf59ec7f3a671a5f2c1b0fc2756648d65",
    "70561a6a020083d4dcc4fe271619893d94a5d65c4c4da85916c4cb6aae67ccdd",
  ],
  "tide-station": [
    "cabf9b98c0def39935378bea4dd467b34c93bf73b17796e6d9a68475c0b04e62",
    "161073320d3c32c85c558ed961c1a4cbd72f086e96013493544c3754d5e6401b",
  ],
};

export function compatibleContentHashes(
  storyId: string,
  version: number,
  first: string,
  second: string,
): boolean {
  if (first === second) return true;
  const pair = presentationOnlyRevisions[storyId];
  return (
    version === 1 && !!pair && pair.includes(first) && pair.includes(second)
  );
}
