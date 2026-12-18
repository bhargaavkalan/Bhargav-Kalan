import { forwardRef } from "react"
import { SKILLS } from "@/data/skills"

export const SkillsSection = forwardRef<HTMLElement>(function SkillsSection(_, ref) {
  return (
    <section
      id="skills"
      ref={ref}
      className="bkm-panel bkm-stars"
      style={{ paddingTop: "clamp(24px, 4vh, 48px)", scrollMarginTop: "80px" }}
      aria-labelledby="bkm-skills"
    >
      <h2 id="bkm-skills" className="bkm-h2">
        Skills
      </h2>
      <div className="bkm-cols bkm-skills-cols">
        {SKILLS.map((group) => (
          <div key={group.label} className="bkm-col">
            <h3 className="bkm-mono">( {group.label} )</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
})
