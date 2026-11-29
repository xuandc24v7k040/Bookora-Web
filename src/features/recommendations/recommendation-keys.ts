export const recommendationKeys = {
  all: ["recommendations"] as const,
  scope: (scope: string) => ["recommendations", scope] as const,
  list: (scope: string, viewedIds: readonly string[]) =>
    ["recommendations", scope, viewedIds] as const,
};
