export async function createGist(fileName: string, content: string, token: string): Promise<string> {
  const response = await fetch("https://api.github.com/gists", {
    method: "POST",
    headers: {
      "Authorization": `token ${token}`,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      description: "Generated unit tests",
      public: false,
      files: {
        [fileName]: { content },
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Gist creation failed");
  }

  const data = await response.json();
  return data.html_url;
}
