import type { ReactNode } from "react";
import {
  bullets,
  contactLine,
  hexA,
  mm,
  range,
  sectionLabel,
  visibleSections,
  type SheetProps,
} from "./sheet";
import type { SectionId } from "./types";

/* ============================================================
   5 — CORPORATE  (full-bleed brand band + numbered sections)
   ============================================================ */
export function Corporate({ r }: SheetProps) {
  const c = r.customization;
  const M = mm(c.margins);
  const S = visibleSections(r);
  const p = r.personal;

  const H = ({ id, n }: { id: SectionId; n: number }) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 7,
        breakInside: "avoid",
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          background: c.primaryColor,
          color: "#fff",
          fontSize: c.fontSize - 3,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "0 0 auto",
        }}
      >
        {String(n).padStart(2, "0")}
      </span>
      <span
        style={{
          fontSize: c.fontSize,
          fontWeight: 700,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: c.headingColor,
        }}
      >
        {sectionLabel(id)}
      </span>
      <span
        style={{
          flex: 1,
          height: 1,
          background: hexA(c.headingColor, 0.2),
        }}
      />
    </div>
  );

  const Item = ({
    title,
    meta,
    right,
    body,
  }: {
    title: string;
    meta?: string;
    right?: string;
    body?: string[];
  }) => (
    <div style={{ marginBottom: c.sectionSpacing * 0.7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <strong style={{ color: c.headingColor, fontSize: c.fontSize + 0.5 }}>{title}</strong>
        {right && (
          <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.7, whiteSpace: "nowrap" }}>
            {right}
          </span>
        )}
      </div>
      {meta && (
        <div style={{ fontSize: c.fontSize - 1, color: c.primaryColor, fontWeight: 600 }}>
          {meta}
        </div>
      )}
      {body && body.length > 0 && (
        <ul style={{ margin: "4px 0 0", padding: 0, listStyle: "none" }}>
          {body.map((b, i) => (
            <li
              key={i}
              style={{
                fontSize: c.fontSize - 0.5,
                marginBottom: 2,
                paddingLeft: 11,
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: c.primaryColor,
                }}
              >
                ›
              </span>
              {b}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const render = (id: SectionId, idx: number) => {
    const n = idx + 1;
    switch (id) {
      case "summary":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>{r.summary}</div>
          </section>
        );
      case "experience":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.experience.map((e) => (
              <Item
                key={e.id}
                title={e.jobTitle}
                meta={`${e.company}${e.location ? ` — ${e.location}` : ""}`}
                right={range(e.startDate, e.current ? "Present" : e.endDate)}
                body={bullets(e.description)}
              />
            ))}
          </section>
        );
      case "education":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.education.map((e) => (
              <Item
                key={e.id}
                title={e.degree}
                meta={`${e.institution}${e.location ? ` — ${e.location}` : ""}${
                  e.grade ? ` · ${e.grade}` : ""
                }`}
                right={range(e.startYear, e.endYear)}
                body={e.description ? [e.description] : undefined}
              />
            ))}
          </section>
        );
      case "skills":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {r.skills.map((s) => (
                <span
                  key={s.id}
                  style={{
                    fontSize: c.fontSize - 1.5,
                    padding: "2px 8px",
                    background: hexA(c.primaryColor, 0.09),
                    color: c.headingColor,
                    border: `1px solid ${hexA(c.primaryColor, 0.3)}`,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        );
      case "projects":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.projects.map((pr) => (
              <Item
                key={pr.id}
                title={pr.name}
                meta={pr.technologies}
                right={[pr.url, pr.github].filter(Boolean).join(" · ") || undefined}
                body={pr.description ? [pr.description] : undefined}
              />
            ))}
          </section>
        );
      case "certifications":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.certifications.map((x) => (
              <div key={x.id} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span style={{ fontSize: c.fontSize - 0.5 }}>
                  <strong>{x.name}</strong> — {x.issuer}
                </span>
                <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.7 }}>{x.date}</span>
              </div>
            ))}
          </section>
        );
      case "languages":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && "  ·  "}
                  {l.name} ({l.level})
                </span>
              ))}
            </div>
          </section>
        );
      case "achievements":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.achievements.map((a) => (
              <Item key={a.id} title={a.title} body={[a.description]} />
            ))}
          </section>
        );
      case "volunteer":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.volunteer.map((v) => (
              <Item
                key={v.id}
                title={v.role}
                meta={v.organization}
                right={range(v.startDate, v.endDate)}
                body={bullets(v.description)}
              />
            ))}
          </section>
        );
      case "references":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.references.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                <strong>{x.name}</strong>, {x.relationship} — {x.contact}
              </div>
            ))}
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header
        style={{
          marginLeft: -M,
          marginRight: -M,
          marginTop: -M,
          paddingLeft: M,
          paddingRight: M,
          paddingTop: M + 8,
          paddingBottom: M - 4,
          background: c.primaryColor,
          color: "#ffffff",
          marginBottom: c.sectionSpacing + 4,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div>
            <div
              style={{
                fontSize: c.fontSize * 2.4,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
              }}
            >
              {p.fullName || "Your Name"}
            </div>
            <div
              style={{
                fontSize: c.fontSize + 1.5,
                fontWeight: 500,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                opacity: 0.92,
                marginTop: 3,
              }}
            >
              {p.jobTitle}
            </div>
          </div>
          <div
            style={{
              fontSize: c.fontSize - 1.5,
              textAlign: "right",
              opacity: 0.9,
              lineHeight: 1.5,
            }}
          >
            {contactLine(r).map((x, i) => (
              <div key={i}>{x.label}</div>
            ))}
          </div>
        </div>
      </header>
      {S.map(render)}
    </>
  );
}

/* ============================================================
   6 — EXECUTIVE  (dark serif masthead + credentials rail)
   ============================================================ */
const RAIL: SectionId[] = ["education", "skills", "certifications", "languages", "references"];

export function Executive({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r);
  const rail = S.filter((s) => RAIL.includes(s));
  const main = S.filter((s) => !RAIL.includes(s));
  const p = r.personal;
  const dark = c.headingColor;

  const RailHead = ({ children }: { children: ReactNode }) => (
    <div
      style={{
        fontSize: c.fontSize - 2,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: c.primaryColor,
        fontWeight: 700,
        marginBottom: 6,
        paddingBottom: 3,
        borderBottom: `1px solid ${hexA(c.primaryColor, 0.35)}`,
      }}
    >
      {children}
    </div>
  );

  const MainHead = ({ id }: { id: SectionId }) => (
    <div
      style={{
        fontSize: c.fontSize + 1,
        fontWeight: 700,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: c.headingColor,
        marginBottom: 7,
        paddingBottom: 3,
        borderBottom: `2px solid ${c.headingColor}`,
      }}
    >
      {sectionLabel(id)}
    </div>
  );

  const renderRail = (id: SectionId) => {
    switch (id) {
      case "education":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <RailHead>Education</RailHead>
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 7 }}>
                <div style={{ fontWeight: 700, fontSize: c.fontSize - 0.5, color: c.headingColor }}>
                  {e.degree}
                </div>
                <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.8 }}>
                  {e.institution}
                  {e.location ? `, ${e.location}` : ""}
                </div>
                <div style={{ fontSize: c.fontSize - 2, opacity: 0.65 }}>
                  {range(e.startYear, e.endYear)}
                  {e.grade ? ` · ${e.grade}` : ""}
                </div>
              </div>
            ))}
          </div>
        );
      case "skills":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <RailHead>Expertise</RailHead>
            <div style={{ fontSize: c.fontSize - 1 }}>
              {r.skills.map((s, i) => (
                <div key={s.id} style={{ marginBottom: 2.5 }}>
                  {i > 0 && <span style={{ color: c.primaryColor }}>— </span>}
                  {s.name}
                </div>
              ))}
            </div>
          </div>
        );
      case "certifications":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <RailHead>Certifications</RailHead>
            {r.certifications.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 1.5, marginBottom: 4 }}>
                <strong style={{ color: c.headingColor }}>{x.name}</strong>
                <div style={{ opacity: 0.7 }}>
                  {x.issuer}
                  {x.date ? `, ${x.date}` : ""}
                </div>
              </div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <RailHead>Languages</RailHead>
            <div style={{ fontSize: c.fontSize - 1.5 }}>
              {r.languages.map((l) => (
                <div key={l.id} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{l.name}</span>
                  <span style={{ opacity: 0.65 }}>{l.level}</span>
                </div>
              ))}
            </div>
          </div>
        );
      case "references":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <RailHead>References</RailHead>
            {r.references.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 1.5, marginBottom: 4 }}>
                <strong style={{ color: c.headingColor }}>{x.name}</strong>
                <div style={{ opacity: 0.7 }}>
                  {x.relationship}
                  <br />
                  {x.contact}
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  const renderMain = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <MainHead id={id} />
            <div style={{ fontSize: c.fontSize, fontStyle: "italic", lineHeight: c.lineHeight + 0.15 }}>
              {r.summary}
            </div>
          </section>
        );
      case "experience":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <MainHead id={id} />
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: c.sectionSpacing * 0.75 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor, fontSize: c.fontSize + 1 }}>
                    {e.jobTitle}
                  </strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.75, whiteSpace: "nowrap" }}>
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: c.fontSize - 0.5,
                    color: c.primaryColor,
                    fontWeight: 600,
                    marginBottom: 3,
                  }}
                >
                  {e.company}
                  {e.location ? ` · ${e.location}` : ""}
                </div>
                <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                  {bullets(e.description).map((b, i) => (
                    <li
                      key={i}
                      style={{
                        fontSize: c.fontSize - 0.5,
                        marginBottom: 2.5,
                        paddingLeft: 12,
                        position: "relative",
                      }}
                    >
                      <span style={{ position: "absolute", left: 0, color: c.primaryColor }}>
                        —
                      </span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );
      case "projects":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <MainHead id={id} />
            {r.projects.map((pr) => (
              <div key={pr.id} style={{ marginBottom: 7 }}>
                <strong style={{ color: c.headingColor }}>{pr.name}</strong>
                {pr.technologies && (
                  <span style={{ color: c.primaryColor, fontSize: c.fontSize - 1.5 }}>
                    {" "}
                    · {pr.technologies}
                  </span>
                )}
                <div style={{ fontSize: c.fontSize - 0.5 }}>{pr.description}</div>
                {(pr.url || pr.github) && (
                  <div style={{ fontSize: c.fontSize - 2, opacity: 0.7 }}>
                    {[pr.url, pr.github].filter(Boolean).join("  ·  ")}
                  </div>
                )}
              </div>
            ))}
          </section>
        );
      case "achievements":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <MainHead id={id} />
            {r.achievements.map((a) => (
              <div key={a.id} style={{ marginBottom: 6 }}>
                <strong style={{ color: c.headingColor }}>{a.title}</strong>
                <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.85 }}>{a.description}</div>
              </div>
            ))}
          </section>
        );
      case "volunteer":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <MainHead id={id} />
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{v.role}</strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.7 }}>
                    {range(v.startDate, v.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 1, color: c.primaryColor }}>
                  {v.organization}
                </div>
                <div style={{ fontSize: c.fontSize - 0.5 }}>{v.description}</div>
              </div>
            ))}
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header
        style={{
          background: dark,
          color: "#ffffff",
          margin: `0 0 ${c.sectionSpacing + 4}px`,
          padding: `${mm(6)}px ${mm(6)}px`,
          marginLeft: -mm(c.margins),
          marginRight: -mm(c.margins),
          marginTop: -mm(c.margins),
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: c.fontSize * 2.7,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
                fontFamily: "'Instrument Serif', Georgia, serif",
              }}
            >
              {p.fullName || "Your Name"}
            </div>
            <div
              style={{
                fontSize: c.fontSize + 1,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: hexA("#ffffff", 0.75),
                marginTop: 5,
              }}
            >
              {p.jobTitle}
            </div>
          </div>
          <div style={{ fontSize: c.fontSize - 1.5, textAlign: "right", opacity: 0.8, lineHeight: 1.6 }}>
            {contactLine(r).map((x, i) => (
              <div key={i}>{x.label}</div>
            ))}
          </div>
        </div>
      </header>

      <div style={{ display: "flex", alignItems: "flex-start", gap: mm(7) }}>
        <div style={{ flex: "1 1 62%", minWidth: 0 }}>{main.map(renderMain)}</div>
        <div
          style={{
            flex: "0 0 32%",
            minWidth: 0,
            borderLeft: `1px solid ${hexA(c.headingColor, 0.15)}`,
            paddingLeft: mm(4),
          }}
        >
          {rail.map(renderRail)}
        </div>
      </div>
    </>
  );
}

/* ============================================================
   7 — CREATIVE  (accent rail + indexed headings)
   ============================================================ */
export function Creative({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r);
  const p = r.personal;
  const accent = c.primaryColor;

  const H = ({ id, n }: { id: SectionId; n: number }) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 6 }}>
      <span
        style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontStyle: "italic",
          fontSize: c.fontSize + 5,
          color: accent,
          lineHeight: 1,
        }}
      >
        {String(n).padStart(2, "0")}
      </span>
      <span
        style={{
          fontSize: c.fontSize - 1,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: c.headingColor,
        }}
      >
        {sectionLabel(id)}
      </span>
      <span style={{ flex: 1, height: 1, background: hexA(c.headingColor, 0.18) }} />
    </div>
  );

  const render = (id: SectionId, idx: number) => {
    const n = idx + 1;
    switch (id) {
      case "summary":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize, lineHeight: c.lineHeight + 0.1 }}>{r.summary}</div>
          </section>
        );
      case "experience":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: c.sectionSpacing * 0.7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span
                    style={{
                      fontWeight: 700,
                      color: c.headingColor,
                      fontSize: c.fontSize + 0.5,
                    }}
                  >
                    {e.jobTitle}
                  </span>
                  <span style={{ fontSize: c.fontSize - 2, color: accent, whiteSpace: "nowrap" }}>
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.8, marginBottom: 3 }}>
                  <strong>{e.company}</strong>
                  {e.location ? ` · ${e.location}` : ""}
                </div>
                <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                  {bullets(e.description).map((b, i) => (
                    <li
                      key={i}
                      style={{
                        fontSize: c.fontSize - 0.5,
                        marginBottom: 2,
                        paddingLeft: 13,
                        position: "relative",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          width: 5,
                          height: 5,
                          background: accent,
                          marginTop: "0.55em",
                        }}
                      />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );
      case "education":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{e.degree}</strong>
                  <span style={{ fontSize: c.fontSize - 2, opacity: 0.65 }}>
                    {range(e.startYear, e.endYear)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, color: accent, fontWeight: 600 }}>
                  {e.institution}
                  {e.location ? ` · ${e.location}` : ""}
                </div>
                {e.grade && (
                  <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.7 }}>{e.grade}</div>
                )}
                {e.description && (
                  <div style={{ fontSize: c.fontSize - 0.5 }}>{e.description}</div>
                )}
              </div>
            ))}
          </section>
        );
      case "skills":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {r.skills.map((s) => (
                <span
                  key={s.id}
                  style={{
                    fontSize: c.fontSize - 1.5,
                    padding: "3px 9px",
                    background: accent,
                    color: "#fff",
                    fontWeight: 600,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        );
      case "projects":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: mm(4) }}>
              {r.projects.map((pr) => (
                <div
                  key={pr.id}
                  style={{
                    flex: "1 1 44%",
                    minWidth: 0,
                    border: `1px solid ${hexA(c.headingColor, 0.18)}`,
                    padding: 8,
                    boxSizing: "border-box",
                  }}
                >
                  <div style={{ fontWeight: 700, color: c.headingColor }}>{pr.name}</div>
                  <div style={{ fontSize: c.fontSize - 1, opacity: 0.85 }}>{pr.description}</div>
                  <div style={{ fontSize: c.fontSize - 2, color: accent, marginTop: 3 }}>
                    {[pr.technologies, pr.url, pr.github].filter(Boolean).join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case "certifications":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.certifications.map((x) => (
                <div key={x.id} style={{ marginBottom: 3 }}>
                  <strong style={{ color: c.headingColor }}>{x.name}</strong>
                  <span style={{ opacity: 0.75 }}>
                    {" "}
                    — {x.issuer}
                    {x.date ? `, ${x.date}` : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );
      case "languages":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && "  ·  "}
                  {l.name} <span style={{ opacity: 0.65 }}>({l.level})</span>
                </span>
              ))}
            </div>
          </section>
        );
      case "achievements":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.achievements.map((a) => (
              <div key={a.id} style={{ marginBottom: 5 }}>
                <strong style={{ color: c.headingColor }}>{a.title}</strong>
                <div style={{ fontSize: c.fontSize - 1, opacity: 0.85 }}>{a.description}</div>
              </div>
            ))}
          </section>
        );
      case "volunteer":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 5 }}>
                <strong style={{ color: c.headingColor }}>
                  {v.role} · {v.organization}
                </strong>
                <span style={{ fontSize: c.fontSize - 2, opacity: 0.65 }}>
                  {" "}
                  {range(v.startDate, v.endDate)}
                </span>
                <div style={{ fontSize: c.fontSize - 0.5 }}>{v.description}</div>
              </div>
            ))}
          </section>
        );
      case "references":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} n={n} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.references.map((x) => (
                <div key={x.id} style={{ marginBottom: 3 }}>
                  <strong style={{ color: c.headingColor }}>{x.name}</strong>
                  <span style={{ opacity: 0.75 }}>
                    {" "}
                    — {x.relationship}, {x.contact}
                  </span>
                </div>
              ))}
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: mm(4),
          background: accent,
        }}
        aria-hidden
      />
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          marginBottom: c.sectionSpacing + 4,
        }}
      >
        <div
          style={{
            width: mm(18),
            height: mm(18),
            background: hexA(accent, 0.12),
            border: `2px solid ${accent}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "0 0 auto",
            fontFamily: "'Instrument Serif', Georgia, serif",
            fontStyle: "italic",
            fontSize: c.fontSize * 3,
            color: accent,
            lineHeight: 1,
          }}
        >
          {(p.fullName || "Y").trim().charAt(0).toUpperCase()}
        </div>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: c.fontSize * 2.4,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: c.headingColor,
            }}
          >
            {p.fullName || "Your Name"}
          </div>
          <div style={{ fontSize: c.fontSize + 1.5, color: accent, fontWeight: 600 }}>
            {p.jobTitle}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: c.fontSize - 1.5,
              opacity: 0.75,
              marginTop: 4,
            }}
          >
            {contactLine(r).map((x, i) => (
              <span key={i} style={{ marginRight: 9 }}>
                {x.label}
              </span>
            ))}
          </div>
        </div>
      </header>
      {S.map(render)}
    </>
  );
}

/* ============================================================
   8 — STUDENT / FRESHER  (education-first, snapshot block)
   ============================================================ */
const STUDENT_ORDER: SectionId[] = [
  "summary",
  "education",
  "skills",
  "projects",
  "certifications",
  "achievements",
  "experience",
  "volunteer",
  "languages",
  "references",
];

export function Student({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r).sort(
    (a, b) => STUDENT_ORDER.indexOf(a) - STUDENT_ORDER.indexOf(b),
  );
  const p = r.personal;

  const H = ({ id }: { id: SectionId }) => (
    <div
      style={{
        background: hexA(c.primaryColor, 0.08),
        borderLeft: `3px solid ${c.primaryColor}`,
        padding: "4px 8px",
        fontSize: c.fontSize + 0.5,
        fontWeight: 700,
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: c.headingColor,
        marginBottom: 8,
      }}
    >
      {sectionLabel(id)}
    </div>
  );

  const render = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>{r.summary}</div>
          </section>
        );
      case "education":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 9 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor, fontSize: c.fontSize + 1 }}>
                    {e.degree}
                  </strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>
                    {range(e.startYear, e.endYear)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, color: c.primaryColor, fontWeight: 600 }}>
                  {e.institution}
                  {e.location ? ` · ${e.location}` : ""}
                </div>
                {e.grade && (
                  <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>{e.grade}</div>
                )}
                {e.description && (
                  <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.9 }}>{e.description}</div>
                )}
              </div>
            ))}
          </section>
        );
      case "skills":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {r.skills.map((s) => (
                <span
                  key={s.id}
                  style={{
                    fontSize: c.fontSize - 1.5,
                    padding: "2px 9px",
                    borderRadius: 999,
                    border: `1px solid ${hexA(c.primaryColor, 0.45)}`,
                    color: c.headingColor,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        );
      case "projects":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.projects.map((pr) => (
              <div key={pr.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{pr.name}</strong>
                </div>
                <div style={{ fontSize: c.fontSize - 1.5, color: c.primaryColor }}>
                  {[pr.technologies, pr.url, pr.github].filter(Boolean).join("  ·  ")}
                </div>
                <div style={{ fontSize: c.fontSize - 0.5 }}>{pr.description}</div>
              </div>
            ))}
          </section>
        );
      case "experience":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{e.jobTitle}</strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.85 }}>
                  {e.company}
                  {e.location ? ` · ${e.location}` : ""}
                </div>
                <ul style={{ margin: "3px 0 0", paddingLeft: 15 }}>
                  {bullets(e.description).map((b, i) => (
                    <li key={i} style={{ marginBottom: 1.5 }}>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );
      case "certifications":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.certifications.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                <strong>{x.name}</strong> — {x.issuer}
                {x.date ? `, ${x.date}` : ""}
              </div>
            ))}
          </section>
        );
      case "languages":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && "  ·  "}
                  {l.name} ({l.level})
                </span>
              ))}
            </div>
          </section>
        );
      case "achievements":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.achievements.map((a) => (
              <div key={a.id} style={{ marginBottom: 5, fontSize: c.fontSize - 0.5 }}>
                <strong>{a.title}</strong>
                {a.description && <div style={{ opacity: 0.85 }}>{a.description}</div>}
              </div>
            ))}
          </section>
        );
      case "volunteer":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 5, fontSize: c.fontSize - 0.5 }}>
                <strong>
                  {v.role} — {v.organization}
                </strong>{" "}
                <span style={{ opacity: 0.7 }}>({range(v.startDate, v.endDate)})</span>
                <div style={{ opacity: 0.85 }}>{v.description}</div>
              </div>
            ))}
          </section>
        );
      case "references":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing }}>
            <H id={id} />
            {r.references.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                <strong>{x.name}</strong> — {x.relationship}, {x.contact}
              </div>
            ))}
          </section>
        );
      default:
        return null;
    }
  };

  const facts = [
    { k: "Email", v: p.email },
    { k: "Phone", v: p.phone },
    { k: "Location", v: [p.city, p.state, p.country].filter(Boolean).join(", ") },
    { k: "LinkedIn", v: p.linkedin },
    { k: "GitHub", v: p.github },
    { k: "Portfolio", v: p.portfolio },
  ].filter((f) => f.v);

  return (
    <>
      <header
        style={{
          display: "flex",
          gap: 14,
          alignItems: "center",
          paddingBottom: 12,
          borderBottom: `1px solid ${hexA(c.headingColor, 0.25)}`,
          marginBottom: c.sectionSpacing,
        }}
      >
        <div
          style={{
            width: mm(22),
            height: mm(22),
            flex: "0 0 auto",
            background: hexA(c.primaryColor, 0.1),
            border: `2px solid ${c.primaryColor}`,
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {c.showPhoto && p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.photo}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span
              style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic",
                fontSize: c.fontSize * 3.2,
                color: c.primaryColor,
                lineHeight: 1,
              }}
            >
              {(p.fullName || "Y").trim().charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: c.fontSize * 2.3,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: c.headingColor,
              lineHeight: 1.1,
            }}
          >
            {p.fullName || "Your Name"}
          </div>
          <div style={{ fontSize: c.fontSize + 1.5, color: c.primaryColor, fontWeight: 600 }}>
            {p.jobTitle || "Aspiring Professional"}
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: c.fontSize - 2,
              opacity: 0.78,
              marginTop: 5,
            }}
          >
            {facts.map((f, i) => (
              <span key={i} style={{ marginRight: 12 }}>
                <strong style={{ color: c.primaryColor, fontWeight: 600 }}>{f.k}:</strong> {f.v}
              </span>
            ))}
          </div>
        </div>
      </header>
      {S.map(render)}
    </>
  );
}
