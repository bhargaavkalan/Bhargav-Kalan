export type SkillGroup = {
  label: string
  items: string[]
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
  },
]
