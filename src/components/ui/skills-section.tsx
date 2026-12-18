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
            {group.aiTools && (
              <>
                <h3 className="bkm-mono" style={{ marginTop: "22px", marginBottom: "8px" }}>
                  ( AI TOOLS )
                </h3>
                <ul>
                  {group.aiTools.map((t) => (
                    <li key={t.name} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <img
                        src={t.icon}
                        alt={t.name}
                        width={16}
                        height={16}
                        loading="lazy"
                        decoding="async"
                        style={{ width: 16, height: 16, flexShrink: 0, filter: "invert(1)" }}
                      />
                      <span>{t.name}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  )
})
