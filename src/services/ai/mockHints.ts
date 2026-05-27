const mockKeywords = ["prisma", "mongoose", "pg", "mysql", "redis", "axios", "fetch", "fs", "s3", "boto3"];

export function buildMockHints(dependencies: string[]): string {
  const matches = dependencies.filter((dep) => mockKeywords.some((keyword) => dep.includes(keyword)));
  if (matches.length === 0) return "No external dependencies detected.";
  return `Mock these dependencies: ${matches.join(", ")}`;
}
