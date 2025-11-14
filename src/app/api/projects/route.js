// GET /api/projects
export async function GET() {
  const projects = [
    {
      title: "Conway's Game of Life",
      description: "Cellular automaton visualizer.",
      image: "/images/placeholder-300x300.png",
      link: "https://example.com/game-of-life",
      keywords: ["algorithms", "simulation"],
    },
    {
      title: "Generative Type Playground",
      description: "Interactive typography experiments driven by user input.",
      image: "/images/placeholder-300x300.png",
      link: "https://example.com/generative-type",
      keywords: ["creative coding", "interaction"],
    },
    {
      title: "Inclusive Transit Map",
      description: "Accessibility-focused redesign of a metro guidance system.",
      image: "/images/placeholder-300x300.png",
      link: "https://example.com/transit-map",
      keywords: ["ux", "accessibility", "wayfinding"],
    },
  ];

  return Response.json({ projects });
}
