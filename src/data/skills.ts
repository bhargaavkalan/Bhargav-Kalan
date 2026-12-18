export type ToolItem = {
  name: string
  icon: string
}

export type SkillGroup = {
  label: string
  items: string[]
  aiTools?: ToolItem[]
}

export const SKILLS: SkillGroup[] = [
  {
    label: "EDITING",
    items: [
      "Video editing",
      "Reels & short-form editing",
      "Transitions & motion effects",
      "Audio synchronization",
      "Visual storytelling",
    ],
  },
  {
    label: "DESIGN",
    items: [
      "Social media creatives",
      "Poster design",
      "Thumbnail design",
      "Promotional content",
    ],
  },
  {
    label: "SOCIAL MEDIA",
    items: [
      "Instagram content creation",
      "Content planning",
      "Trend research",
      "Event coverage",
    ],
  },
  {
    label: "TOOLS",
    items: ["CapCut", "Canva"],
    aiTools: [
      { name: "Claude", icon: "/tools/claude.svg" },
      { name: "ChatGPT", icon: "/tools/chatgpt.svg" },
      { name: "Gemini", icon: "/tools/gemini.svg" },
      { name: "ElevenLabs", icon: "/tools/elevenlabs.svg" },
      { name: "Claude Code", icon: "/tools/claude-code.svg" },
    ],
  },
]
