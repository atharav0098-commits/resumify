import {
  ItemRow,
  PhotoAvatar,
  SectionHeading,
  bullets,
  contactLine,
  hexA,
  mm,
  range,
  sectionLabel,
  visibleSections,
  type SheetProps,
} from "./sheet";
import type { ReactNode } from "react";
import type { Customization, SectionId } from "./types";

/* ============================================================
   1 — MODERN PROFESSIONAL  (tinted sidebar + main column)
   ============================================================ */
const SIDE_SET: SectionId[] = ["skills", "languages", "certifications", "references"];

function sideList(c: Customization, title: string, rows: { a: string; b?: string }[]) {
  return (
    <div style={{ marginBottom: c.sectionSpacing }}>
      <div
        style={{
          fontSize: c.fontSize - 1,
          fontWeight: 700,
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: c.primaryColor,
          marginBottom: 6,
        }}
      >
        {title}
      </div>
      {rows.map((row, i) => (
        <div key={i} style={{ marginBottom: 4, fontSize: c.fontSize - 1, lineHeight: 1.45 }}>
          <span style={{ fontWeight: 600, color: c.headingColor }}>{row.a}</span>
          {row.b && (
            <span style={{ opacity: 0.65 }}> · {row.b}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function Modern({ r }: SheetProps) {
  const c = r.customization;
  const M = mm(c.margins);
  const p = r.personal;
  const S = visibleSections(r);
  const side = S.filter((s) => SIDE_SET.includes(s));
  const main = S.filter((s) => !SIDE_SET.includes(s));

  const skillsByCat = () => {
    const cats = ["Technical", "Programming", "Tools", "Soft"] as const;
    return cats
      .map((cat) => ({ cat, items: r.skills.filter((s) => s.category === cat) }))
      .filter((g) => g.items.length > 0);
  };

  const renderSide = (id: SectionId) => {
    if (id === "skills")
      return sideList(
        c,
        "Skills",
        skillsByCat().flatMap((g) => [
          { a: g.cat, b: undefined },
          ...g.items.map((s) => ({ a: `  ${s.name}` })),
        ]),
      );
    if (id === "languages")
      return sideList(c, "Languages", r.languages.map((l) => ({ a: l.name, b: l.level })));
    if (id === "certifications")
      return sideList(
        c,
        "Certifications",
        r.certifications.map((x) => ({ a: x.name, b: `${x.issuer}${x.date ? `, ${x.date}` : ""}` })),
      );
    if (id === "references")
      return sideList(
        c,
        "References",
        r.references.map((x) => ({ a: x.name, b: `${x.relationship} · ${x.contact}` })),
      );
    return null;
  };

  const renderMain = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            <div style={{ fontSize: c.fontSize - 0.5 }}>{r.summary}</div>
          </div>
        );
      case "experience":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            {r.experience.map((e) => (
              <ItemRow
                key={e.id}
                c={c}
                accent={c.primaryColor}
                title={e.jobTitle}
                left={e.company}
                sub={e.location}
                right={range(e.startDate, e.current ? "Present" : e.endDate)}
                body={bullets(e.description)}
              />
            ))}
          </div>
        );
      case "education":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            {r.education.map((e) => (
              <ItemRow
                key={e.id}
                c={c}
                accent={c.primaryColor}
                title={e.degree}
                left={e.institution}
                sub={`${e.location}${e.grade ? ` · ${e.grade}` : ""}`}
                right={range(e.startYear, e.endYear)}
                body={e.description ? [e.description] : undefined}
              />
            ))}
          </div>
        );
      case "projects":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            {r.projects.map((pr) => (
              <ItemRow
                key={pr.id}
                c={c}
                accent={c.primaryColor}
                title={pr.name}
                left={pr.technologies}
                right={[pr.url, pr.github].filter(Boolean).map((u) => u.replace(/^https?:\/\//, "")).join("  ·  ") || undefined}
                body={pr.description ? bullets(pr.description) : undefined}
              />
            ))}
          </div>
        );
      case "achievements":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            {r.achievements.map((a) => (
              <ItemRow key={a.id} c={c} accent={c.primaryColor} title={a.title} body={[a.description]} />
            ))}
          </div>
        );
      case "volunteer":
        return (
          <div key={id} style={{ marginBottom: c.sectionSpacing }}>
            <SectionHeading color={c.headingColor} ruleColor={hexA(c.primaryColor, 0.5)}>
              {sectionLabel(id)}
            </SectionHeading>
            {r.volunteer.map((v) => (
              <ItemRow
                key={v.id}
                c={c}
                accent={c.primaryColor}
                title={v.role}
                left={v.organization}
                right={range(v.startDate, v.endDate)}
                body={bullets(v.description)}
              />
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
          paddingBottom: 12,
          borderBottom: `2px solid ${c.primaryColor}`,
          marginBottom: c.sectionSpacing,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: c.fontSize * 2.4,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
              color: c.headingColor,
            }}
          >
            {p.fullName || "Your Name"}
          </div>
          {p.jobTitle && (
            <div
              style={{
                fontSize: c.fontSize + 2.5,
                fontWeight: 600,
                color: c.primaryColor,
                marginTop: 3,
                letterSpacing: "-0.01em",
              }}
            >
              {p.jobTitle}
            </div>
          )}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: c.fontSize - 1.5,
              color: c.textColor,
              opacity: 0.82,
              marginTop: 6,
            }}
          >
            {contactLine(r).map((x, i) => (
              <span key={i} style={{ marginRight: 10 }}>
                {i > 0 && (
                  <span style={{ color: c.primaryColor, marginRight: 10, opacity: 0.7 }}>•</span>
                )}
                {x.href ? (
                  <a href={x.href} style={{ color: "inherit", textDecoration: "none" }}>
                    {x.label}
                  </a>
                ) : (
                  x.label
                )}
              </span>
            ))}
          </div>
        </div>
        <PhotoAvatar r={r} />
      </header>

      <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
        <aside
          style={{
            width: 226,
            marginLeft: -M,
            marginBottom: -M,
            paddingLeft: 18,
            paddingRight: 16,
            paddingTop: 4,
            paddingBottom: M,
            background: hexA(c.primaryColor, 0.05),
            borderRight: `1px solid ${hexA(c.primaryColor, 0.18)}`,
            boxSizing: "border-box",
            flex: "0 0 auto",
          }}
        >
          {side.map(renderSide)}
          {side.length === 0 && (
            <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.5 }}>
              Add skills, languages or certifications from the left panel.
            </div>
          )}
        </aside>
        <div style={{ flex: 1, minWidth: 0, paddingLeft: 28 }}>{main.map(renderMain)}</div>
      </div>
    </>
  );
}

/* ============================================================
   2 — CLASSIC PROFESSIONAL  (centered serif header, ruled sections)
   ============================================================ */
export function Classic({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r);

  const Head = ({ id }: { id: SectionId }) => (
    <div style={{ marginBottom: 8, breakInside: "avoid" }}>
      <div
        style={{
          fontSize: c.fontSize + 0.5,
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: c.headingColor,
          textAlign: "center",
        }}
      >
        {sectionLabel(id)}
      </div>
      <div
        style={{
          height: 1,
          background: c.headingColor,
          opacity: 0.45,
          margin: "5px auto 0",
          width: "100%",
        }}
      />
    </div>
  );

  const render = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            <div style={{ textAlign: "center", fontSize: c.fontSize - 0.5, fontStyle: "italic" }}>
              {r.summary}
            </div>
          </section>
        );
      case "experience":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: c.sectionSpacing * 0.7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{e.jobTitle}</strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.8 }}>
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.85 }}>
                  <em>
                    {e.company}
                    {e.location ? `, ${e.location}` : ""}
                  </em>
                </div>
                <ul style={{ margin: "4px 0 0", paddingLeft: 16 }}>
                  {bullets(e.description).map((b, i) => (
                    <li key={i} style={{ marginBottom: 2 }}>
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
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: c.headingColor }}>{e.degree}</strong>
                  <span style={{ fontSize: c.fontSize - 1.5, opacity: 0.8 }}>
                    {range(e.startYear, e.endYear)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.85 }}>
                  <em>
                    {e.institution}
                    {e.location ? `, ${e.location}` : ""}
                  </em>
                  {e.grade ? ` — ${e.grade}` : ""}
                </div>
                {e.description && (
                  <div style={{ fontSize: c.fontSize - 1, opacity: 0.8 }}>{e.description}</div>
                )}
              </div>
            ))}
          </section>
        );
      case "skills":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            <div style={{ fontSize: c.fontSize - 0.5, textAlign: "center" }}>
              {r.skills.map((s, i) => (
                <span key={s.id}>
                  {i > 0 && <span style={{ opacity: 0.5 }}>  ·  </span>}
                  {s.name}
                </span>
              ))}
            </div>
          </section>
        );
      case "projects":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            {r.projects.map((pr) => (
              <div key={pr.id} style={{ marginBottom: 7 }}>
                <strong style={{ color: c.headingColor }}>{pr.name}</strong>
                {pr.technologies && (
                  <span style={{ opacity: 0.75 }}> — {pr.technologies}</span>
                )}
                <div style={{ fontSize: c.fontSize - 0.5 }}>{pr.description}</div>
                {(pr.url || pr.github) && (
                  <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>
                    {[pr.url, pr.github].filter(Boolean).join("  ·  ")}
                  </div>
                )}
              </div>
            ))}
          </section>
        );
      case "certifications":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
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
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            <div style={{ fontSize: c.fontSize - 0.5, textAlign: "center" }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && <span style={{ opacity: 0.5 }}>  ·  </span>}
                  {l.name} ({l.level})
                </span>
              ))}
            </div>
          </section>
        );
      case "achievements":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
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
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 6, fontSize: c.fontSize - 0.5 }}>
                <strong>{v.role}</strong>, {v.organization}{" "}
                <span style={{ opacity: 0.8 }}>
                  ({range(v.startDate, v.endDate)})
                </span>
                {v.description && <div style={{ opacity: 0.85 }}>{v.description}</div>}
              </div>
            ))}
          </section>
        );
      case "references":
        return (
          <section key={id} style={{ marginBottom: c.sectionSpacing + 2 }}>
            <Head id={id} />
            <div style={{ fontSize: c.fontSize - 0.5, textAlign: "center" }}>
              {r.references.map((x) => (
                <div key={x.id}>
                  <strong>{x.name}</strong>, {x.relationship} — {x.contact}
                </div>
              ))}
            </div>
          </section>
        );
      default:
        return null;
    }
  };

  const p = r.personal;
  return (
    <>
      <header style={{ textAlign: "center", marginBottom: c.sectionSpacing + 4 }}>
        <div
          style={{
            fontSize: c.fontSize * 2.6,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: c.headingColor,
            lineHeight: 1.1,
          }}
        >
          {p.fullName || "Your Name"}
        </div>
        {p.jobTitle && (
          <div
            style={{
              fontSize: c.fontSize + 1.5,
              fontStyle: "italic",
              color: c.primaryColor,
              marginTop: 2,
            }}
          >
            {p.jobTitle}
          </div>
        )}
        <div
          style={{
            fontSize: c.fontSize - 1.5,
            marginTop: 7,
            opacity: 0.85,
          }}
        >
          {contactLine(r)
            .map((x) => x.label)
            .join("   |   ")}
        </div>
        <div
          style={{
            height: 3,
            borderTop: `1px solid ${c.headingColor}`,
            borderBottom: `1px solid ${c.headingColor}`,
            marginTop: 9,
            opacity: 0.5,
          }}
        />
      </header>
      {S.map(render)}
    </>
  );
}

/* ============================================================
   3 — MINIMAL CLEAN  (hairlines, airy, no bullet glyphs)
   ============================================================ */
export function Minimal({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r);
  const p = r.personal;

  const H = ({ id, children }: { id: SectionId; children: ReactNode }) => (
    <div
      style={{
        borderTop: `1px solid ${hexA(c.headingColor, 0.18)}`,
        paddingTop: 7,
        marginBottom: 8,
      }}
    >
      <div
        style={{
          fontSize: c.fontSize - 2,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: c.textColor,
          opacity: 0.55,
          fontWeight: 600,
          marginBottom: 6,
        }}
      >
        {id ? sectionLabel(id) : children}
      </div>
      {children}
    </div>
  );

  const Para = ({ text }: { text: string }) => (
    <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.9, whiteSpace: "pre-wrap" }}>{text}</div>
  );

  const render = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <H key={id} id={id}>
            <Para text={r.summary} />
          </H>
        );
      case "experience":
        return (
          <H key={id} id={id}>
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: c.sectionSpacing * 0.7 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "baseline",
                  }}
                >
                  <span style={{ fontWeight: 600, color: c.headingColor }}>
                    {e.jobTitle}
                    <span style={{ fontWeight: 400, opacity: 0.7 }}> — {e.company}</span>
                  </span>
                  <span
                    style={{
                      fontSize: c.fontSize - 2,
                      opacity: 0.6,
                      whiteSpace: "nowrap",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 2, opacity: 0.6, marginBottom: 3 }}>
                  {[e.location, ""].filter(Boolean).join(" · ")}
                </div>
                <Para text={e.description} />
              </div>
            ))}
          </H>
        );
      case "education":
        return (
          <H key={id} id={id}>
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 7 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    alignItems: "baseline",
                  }}
                >
                  <span style={{ fontWeight: 600, color: c.headingColor }}>{e.degree}</span>
                  <span style={{ fontSize: c.fontSize - 2, opacity: 0.6 }}>
                    {range(e.startYear, e.endYear)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 1, opacity: 0.7 }}>
                  {e.institution}
                  {e.location ? ` · ${e.location}` : ""}
                  {e.grade ? ` · ${e.grade}` : ""}
                </div>
                {e.description && <Para text={e.description} />}
              </div>
            ))}
          </H>
        );
      case "skills":
        return (
          <H key={id} id={id}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {r.skills.map((s) => (
                <span
                  key={s.id}
                  style={{
                    fontSize: c.fontSize - 1.5,
                    padding: "2px 8px",
                    border: `1px solid ${hexA(c.headingColor, 0.2)}`,
                    borderRadius: 999,
                    color: c.headingColor,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </H>
        );
      case "projects":
        return (
          <H key={id} id={id}>
            {r.projects.map((pr) => (
              <div key={pr.id} style={{ marginBottom: 7 }}>
                <div style={{ fontWeight: 600, color: c.headingColor }}>{pr.name}</div>
                <Para text={pr.description} />
                <div style={{ fontSize: c.fontSize - 2, opacity: 0.6 }}>
                  {[pr.technologies, pr.url, pr.github].filter(Boolean).join("  ·  ")}
                </div>
              </div>
            ))}
          </H>
        );
      case "certifications":
        return (
          <H key={id} id={id}>
            {r.certifications.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                {x.name}
                <span style={{ opacity: 0.6 }}>
                  {" "}
                  — {x.issuer}
                  {x.date ? `, ${x.date}` : ""}
                </span>
              </div>
            ))}
          </H>
        );
      case "languages":
        return (
          <H key={id} id={id}>
            <div style={{ fontSize: c.fontSize - 0.5, opacity: 0.85 }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && "  ·  "}
                  {l.name} — {l.level}
                </span>
              ))}
            </div>
          </H>
        );
      case "achievements":
        return (
          <H key={id} id={id}>
            {r.achievements.map((a) => (
              <div key={a.id} style={{ marginBottom: 5 }}>
                <span style={{ fontWeight: 600, color: c.headingColor }}>{a.title}</span>
                <div style={{ fontSize: c.fontSize - 1, opacity: 0.8 }}>{a.description}</div>
              </div>
            ))}
          </H>
        );
      case "volunteer":
        return (
          <H key={id} id={id}>
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 5 }}>
                <span style={{ fontWeight: 600, color: c.headingColor }}>
                  {v.role} — {v.organization}
                </span>
                <span style={{ fontSize: c.fontSize - 2, opacity: 0.6 }}>
                  {" "}
                  ({range(v.startDate, v.endDate)})
                </span>
                <div style={{ fontSize: c.fontSize - 1, opacity: 0.8 }}>{v.description}</div>
              </div>
            ))}
          </H>
        );
      case "references":
        return (
          <H key={id} id={id}>
            {r.references.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                <span style={{ fontWeight: 600, color: c.headingColor }}>{x.name}</span>
                <span style={{ opacity: 0.7 }}>
                  {" "}
                  — {x.relationship}, {x.contact}
                </span>
              </div>
            ))}
          </H>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header style={{ marginBottom: c.sectionSpacing + 6 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 14,
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                fontSize: c.fontSize * 2.3,
                fontWeight: 300,
                letterSpacing: "-0.03em",
                color: c.headingColor,
                lineHeight: 1.1,
              }}
            >
              {p.fullName || "Your Name"}
            </div>
            <div style={{ fontSize: c.fontSize + 1, color: c.primaryColor, marginTop: 4 }}>
              {p.jobTitle}
            </div>
          </div>
          <PhotoAvatar r={r} radius={4} />
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: c.fontSize - 1.5,
            opacity: 0.7,
            marginTop: 9,
            gap: 14,
          }}
        >
          {contactLine(r).map((x, i) => (
            <span key={i}>{x.label}</span>
          ))}
        </div>
      </header>
      {S.map(render)}
    </>
  );
}

/* ============================================================
   4 — ATS SIMPLE  (single column, zero decoration)
   ============================================================ */
export function Ats({ r }: SheetProps) {
  const c = r.customization;
  const S = visibleSections(r);
  const p = r.personal;
  const ink = c.headingColor;

  const H = ({ id }: { id: SectionId }) => (
    <div
      style={{
        fontSize: c.fontSize + 0.5,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        color: ink,
        borderBottom: `1px solid ${ink}`,
        paddingBottom: 2,
        marginTop: c.sectionSpacing * 0.8,
        marginBottom: 6,
      }}
    >
      {sectionLabel(id)}
    </div>
  );

  const render = (id: SectionId) => {
    switch (id) {
      case "summary":
        return (
          <div key={id}>
            <H id={id} />
            <div style={{ fontSize: c.fontSize - 0.5, marginBottom: 4 }}>{r.summary}</div>
          </div>
        );
      case "experience":
        return (
          <div key={id}>
            <H id={id} />
            {r.experience.map((e) => (
              <div key={e.id} style={{ marginBottom: 7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: ink }}>
                    {e.jobTitle}, {e.company}
                  </strong>
                  <span style={{ fontSize: c.fontSize - 1.5, whiteSpace: "nowrap" }}>
                    {range(e.startDate, e.current ? "Present" : e.endDate)}
                  </span>
                </div>
                {e.location && (
                  <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>{e.location}</div>
                )}
                <ul style={{ margin: "3px 0 0", paddingLeft: 16 }}>
                  {bullets(e.description).map((b, i) => (
                    <li key={i} style={{ marginBottom: 1.5 }}>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
      case "education":
        return (
          <div key={id}>
            <H id={id} />
            {r.education.map((e) => (
              <div key={e.id} style={{ marginBottom: 5 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: ink }}>
                    {e.degree}, {e.institution}
                  </strong>
                  <span style={{ fontSize: c.fontSize - 1.5 }}>
                    {range(e.startYear, e.endYear)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>
                  {[e.location, e.grade].filter(Boolean).join(" · ")}
                </div>
                {e.description && (
                  <div style={{ fontSize: c.fontSize - 1 }}>{e.description}</div>
                )}
              </div>
            ))}
          </div>
        );
      case "skills":
        return (
          <div key={id}>
            <H id={id} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.skills.map((s, i) => (
                <span key={s.id}>
                  {i > 0 && ", "}
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        );
      case "projects":
        return (
          <div key={id}>
            <H id={id} />
            {r.projects.map((pr) => (
              <div key={pr.id} style={{ marginBottom: 5 }}>
                <strong style={{ color: ink }}>{pr.name}</strong>
                {pr.technologies && <> ({pr.technologies})</>}
                <div style={{ fontSize: c.fontSize - 0.5 }}>{pr.description}</div>
                {(pr.url || pr.github) && (
                  <div style={{ fontSize: c.fontSize - 1.5, opacity: 0.75 }}>
                    {[pr.url, pr.github].filter(Boolean).join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      case "certifications":
        return (
          <div key={id}>
            <H id={id} />
            {r.certifications.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5 }}>
                {x.name} — {x.issuer}
                {x.date ? `, ${x.date}` : ""}
              </div>
            ))}
          </div>
        );
      case "languages":
        return (
          <div key={id}>
            <H id={id} />
            <div style={{ fontSize: c.fontSize - 0.5 }}>
              {r.languages.map((l, i) => (
                <span key={l.id}>
                  {i > 0 && ", "}
                  {l.name} ({l.level})
                </span>
              ))}
            </div>
          </div>
        );
      case "achievements":
        return (
          <div key={id}>
            <H id={id} />
            {r.achievements.map((a) => (
              <div key={a.id} style={{ fontSize: c.fontSize - 0.5, marginBottom: 3 }}>
                <strong>{a.title}</strong>
                {a.description && <> — {a.description}</>}
              </div>
            ))}
          </div>
        );
      case "volunteer":
        return (
          <div key={id}>
            <H id={id} />
            {r.volunteer.map((v) => (
              <div key={v.id} style={{ marginBottom: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <strong style={{ color: ink }}>
                    {v.role}, {v.organization}
                  </strong>
                  <span style={{ fontSize: c.fontSize - 1.5 }}>
                    {range(v.startDate, v.endDate)}
                  </span>
                </div>
                <div style={{ fontSize: c.fontSize - 0.5 }}>{v.description}</div>
              </div>
            ))}
          </div>
        );
      case "references":
        return (
          <div key={id}>
            <H id={id} />
            {r.references.map((x) => (
              <div key={x.id} style={{ fontSize: c.fontSize - 0.5 }}>
                {x.name}, {x.relationship} — {x.contact}
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header style={{ marginBottom: 4 }}>
        <div
          style={{
            fontSize: c.fontSize * 2.3,
            fontWeight: 700,
            color: ink,
            letterSpacing: "-0.01em",
          }}
        >
          {p.fullName || "Your Name"}
        </div>
        <div style={{ fontSize: c.fontSize + 1.5, fontWeight: 500 }}>{p.jobTitle}</div>
        <div style={{ fontSize: c.fontSize - 1.5, marginTop: 4 }}>
          {contactLine(r)
            .map((x) => x.label)
            .join(" | ")}
        </div>
      </header>
      {S.map(render)}
    </>
  );
}
