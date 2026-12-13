"use client";

import { useRef, useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import {
  AddBtn,
  AreaInput,
  EmptyHint,
  Field,
  FormHead,
  ItemCard,
  Row,
  SelectInput,
  TextInput,
} from "./fields";
import { useSectionOps } from "@/lib/store";
import { uid } from "@/lib/types";
import type {
  Achievement,
  Certification,
  Education,
  Experience,
  Language,
  Project,
  Reference,
  Resume,
  Skill,
  SkillCategory,
  Volunteer,
} from "@/lib/types";

export interface FormProps {
  r: Resume;
  set: (patch: Partial<Resume>) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ============================== 01 PERSONAL ============================== */
export function PersonalForm({ r, set }: FormProps) {
  const p = r.personal;
  const setP = (patch: Partial<typeof p>) => set({ personal: { ...p, ...patch } });
  const fileRef = useRef<HTMLInputElement>(null);

  const emailBad = p.email.trim().length > 0 && !EMAIL_RE.test(p.email.trim());

  const onPhoto = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 280;
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.width * s));
        cv.height = Math.max(1, Math.round(img.height * s));
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        setP({ photo: cv.toDataURL("image/jpeg", 0.86) });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <FormHead
        index="01"
        title="Personal Information"
        desc="Only your name is really required. Fill in what you want the employer to see — everything else is optional and simply stays off the page when left blank."
      />

      <div className="space-y-4">
        <Row>
          <Field label="Full name *">
            <TextInput
              value={p.fullName}
              onChange={(v) => setP({ fullName: v })}
              placeholder="Priya Nair"
            />
          </Field>
          <Field label="Professional job title">
            <TextInput
              value={p.jobTitle}
              onChange={(v) => setP({ jobTitle: v })}
              placeholder="Senior Product Designer"
            />
          </Field>
        </Row>

        <Row>
          <Field label="Email" hint={emailBad ? "That doesn't look like an email address." : undefined}>
            <TextInput
              type="email"
              value={p.email}
              onChange={(v) => setP({ email: v })}
              placeholder="you@example.com"
              invalid={emailBad}
            />
          </Field>
          <Field label="Phone number">
            <TextInput
              value={p.phone}
              onChange={(v) => setP({ phone: v })}
              placeholder="+91 98450 22117"
            />
          </Field>
        </Row>

        <Row cols={3}>
          <Field label="City">
            <TextInput value={p.city} onChange={(v) => setP({ city: v })} placeholder="Bengaluru" />
          </Field>
          <Field label="State / Province">
            <TextInput value={p.state} onChange={(v) => setP({ state: v })} placeholder="Karnataka" />
          </Field>
          <Field label="Country">
            <TextInput value={p.country} onChange={(v) => setP({ country: v })} placeholder="India" />
          </Field>
        </Row>

        <Row>
          <Field label="LinkedIn URL">
            <TextInput
              value={p.linkedin}
              onChange={(v) => setP({ linkedin: v })}
              placeholder="linkedin.com/in/you"
            />
          </Field>
          <Field label="GitHub URL">
            <TextInput
              value={p.github}
              onChange={(v) => setP({ github: v })}
              placeholder="github.com/you"
            />
          </Field>
        </Row>

        <Field label="Portfolio URL">
          <TextInput
            value={p.portfolio}
            onChange={(v) => setP({ portfolio: v })}
            placeholder="yourname.design"
          />
        </Field>

        <div className="rounded-xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-desk">
              {p.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photo} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span className="eyebrow">Photo</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold">Profile photo (optional)</p>
              <p className="mt-0.5 text-[13px] text-muted">
                Resized to 280px before storage. Turn it on for the Creative and Student
                layouts; most ATS templates hide it by default.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onPhoto(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-semibold transition-colors hover:border-ink"
                >
                  {p.photo ? "Replace photo" : "Upload photo"}
                </button>
                {p.photo && (
                  <button
                    type="button"
                    onClick={() => setP({ photo: "" })}
                    className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-semibold text-muted transition-colors hover:border-reg hover:text-reg"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => set({ customization: { ...r.customization, showPhoto: !r.customization.showPhoto } })}
                  className="rounded-full border border-line bg-white px-4 py-2 text-[13px] font-semibold transition-colors hover:border-ink"
                >
                  {r.customization.showPhoto ? "Hide on resume" : "Show on resume"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================== 02 SUMMARY ============================== */
const SUMMARY_EXAMPLES = [
  "Product designer with 8 years of experience shaping B2B SaaS platforms used by 2M+ people. I run the full arc from discovery research to shipped interface, and I partner closely with engineering to keep design systems honest in production.",
  "Results-driven marketing manager who grew inbound pipeline 3.2× in 18 months across three markets. Comfortable owning budget, agency relationships and the weekly reporting that keeps leadership honest.",
  "Computer science graduate with two shipped open-source projects and a internship in backend services. Looking for a first role where strong fundamentals and a appetite for code review matter.",
];

export function SummaryForm({ r, set }: FormProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const len = r.summary.length;

  return (
    <div>
      <FormHead
        index="02"
        title="Professional Summary"
        desc="Two or three sentences that say who you are, what you have done and what you want next. Write it last — it is much easier once the rest of the page exists."
      />

      <div className="rounded-xl border border-line bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="label mb-0">Summary text</span>
          <span
            className={`tnum font-mono text-[11px] ${
              len > 600 ? "text-reg" : len > 0 ? "text-blue" : "text-muted"
            }`}
          >
            {len} / 600 chars
          </span>
        </div>
        <AreaInput
          rows={7}
          value={r.summary}
          onChange={(v) => set({ summary: v })}
          placeholder="Summarise your experience, your strongest outcome and the kind of role you are looking for…"
        />
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, (len / 600) * 100)}%`,
              background: len > 600 ? "#dc2626" : "#2563eb",
            }}
          />
        </div>
      </div>

      <div className="mt-5">
        <p className="label">Example summaries — click to insert</p>
        <div className="space-y-2.5">
          {SUMMARY_EXAMPLES.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                set({ summary: s });
                setPicked(i);
              }}
              className={`group flex w-full items-start gap-3 rounded-xl border bg-white p-4 text-left transition-colors ${
                picked === i ? "border-blue" : "border-line hover:border-ink/40"
              }`}
            >
              <Sparkles
                size={15}
                className={`mt-0.5 shrink-0 ${picked === i ? "text-blue" : "text-muted"}`}
              />
              <span className="text-[13.5px] leading-relaxed text-muted group-hover:text-ink">
                {s}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] text-muted">
          These are written examples, not generated text — edit them until they sound like you.
        </p>
      </div>
    </div>
  );
}

/* ============================== 03 EXPERIENCE ============================== */
export function ExperienceForm({ r, set }: FormProps) {
  const ops = useSectionOps<Experience>(r.experience, (next) => set({ experience: next }));

  return (
    <div>
      <FormHead
        index="03"
        title="Work Experience"
        desc="Newest role first. One bullet per achievement, starting with a verb and ending with a number wherever you can."
      />
      <div className="space-y-4">
        {r.experience.length === 0 && (
          <EmptyHint text="No roles yet. Add your most recent position — an internship, a part-time job or freelance work all count." />
        )}
        {r.experience.map((e, i) => (
          <ItemCard
            key={e.id}
            index={i}
            title={e.jobTitle || e.company || "Untitled role"}
            onRemove={() => ops.remove(e.id)}
            onMove={(d) => ops.move(e.id, d)}
            canUp={i > 0}
            canDown={i < r.experience.length - 1}
          >
            <Row>
              <Field label="Job title">
                <TextInput
                  value={e.jobTitle}
                  onChange={(v) => ops.update(e.id, { jobTitle: v })}
                  placeholder="Senior Product Designer"
                />
              </Field>
              <Field label="Company name">
                <TextInput
                  value={e.company}
                  onChange={(v) => ops.update(e.id, { company: v })}
                  placeholder="Ledgerline"
                />
              </Field>
            </Row>
            <Row cols={3}>
              <Field label="Location">
                <TextInput
                  value={e.location}
                  onChange={(v) => ops.update(e.id, { location: v })}
                  placeholder="Bengaluru / Remote"
                />
              </Field>
              <Field label="Start date">
                <TextInput
                  value={e.startDate}
                  onChange={(v) => ops.update(e.id, { startDate: v })}
                  placeholder="Mar 2021"
                />
              </Field>
              <Field label="End date">
                <TextInput
                  value={e.endDate}
                  onChange={(v) => ops.update(e.id, { endDate: v })}
                  placeholder="Feb 2024"
                />
              </Field>
            </Row>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-desk px-3 py-2.5">
              <input
                type="checkbox"
                checked={e.current}
                onChange={(ev) =>
                  ops.update(e.id, { current: ev.target.checked, endDate: ev.target.checked ? "" : e.endDate })
                }
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span className="text-[13.5px] font-medium">I currently work here</span>
            </label>
            <Field label="Job description" hint="One achievement per line — blank lines are dropped.">
              <AreaInput
                rows={5}
                value={e.description}
                onChange={(v) => ops.update(e.id, { description: v })}
                placeholder={"Redesigned onboarding, lifting activation from 52% to 71%.\nLed a design system adopted by 4 squads."}
              />
            </Field>
          </ItemCard>
        ))}
        <AddBtn
          label="Add experience"
          onClick={() =>
            ops.add({
              id: uid("exp"),
              jobTitle: "",
              company: "",
              location: "",
              startDate: "",
              endDate: "",
              current: false,
              description: "",
            })
          }
        />
      </div>
    </div>
  );
}

/* ============================== 04 EDUCATION ============================== */
export function EducationForm({ r, set }: FormProps) {
  const ops = useSectionOps<Education>(r.education, (next) => set({ education: next }));
  return (
    <div>
      <FormHead
        index="04"
        title="Education"
        desc="Degrees, diplomas and relevant coursework. If you have no degree yet, list the programme you are on and your expected graduation year."
      />
      <div className="space-y-4">
        {r.education.length === 0 && (
          <EmptyHint text="No education added yet. Add your highest qualification first." />
        )}
        {r.education.map((e, i) => (
          <ItemCard
            key={e.id}
            index={i}
            title={e.degree || e.institution || "Untitled"}
            onRemove={() => ops.remove(e.id)}
            onMove={(d) => ops.move(e.id, d)}
            canUp={i > 0}
            canDown={i < r.education.length - 1}
          >
            <Row>
              <Field label="Degree">
                <TextInput
                  value={e.degree}
                  onChange={(v) => ops.update(e.id, { degree: v })}
                  placeholder="M.Des, Interaction Design"
                />
              </Field>
              <Field label="Institution name">
                <TextInput
                  value={e.institution}
                  onChange={(v) => ops.update(e.id, { institution: v })}
                  placeholder="National Institute of Design"
                />
              </Field>
            </Row>
            <Row cols={3}>
              <Field label="Location">
                <TextInput
                  value={e.location}
                  onChange={(v) => ops.update(e.id, { location: v })}
                  placeholder="Ahmedabad"
                />
              </Field>
              <Field label="Start year">
                <TextInput
                  value={e.startYear}
                  onChange={(v) => ops.update(e.id, { startYear: v })}
                  placeholder="2014"
                />
              </Field>
              <Field label="Graduation year">
                <TextInput
                  value={e.endYear}
                  onChange={(v) => ops.update(e.id, { endYear: v })}
                  placeholder="2016"
                />
              </Field>
            </Row>
            <Field label="Grade / CGPA">
              <TextInput
                value={e.grade}
                onChange={(v) => ops.update(e.id, { grade: v })}
                placeholder="CGPA 8.9 / 10"
              />
            </Field>
            <Field label="Description">
              <AreaInput
                rows={3}
                value={e.description}
                onChange={(v) => ops.update(e.id, { description: v })}
                placeholder="Thesis, relevant projects, honours…"
              />
            </Field>
          </ItemCard>
        ))}
        <AddBtn
          label="Add education"
          onClick={() =>
            ops.add({
              id: uid("edu"),
              degree: "",
              institution: "",
              location: "",
              startYear: "",
              endYear: "",
              grade: "",
              description: "",
            })
          }
        />
      </div>
    </div>
  );
}

/* ============================== 05 SKILLS ============================== */
const CATEGORIES: { value: SkillCategory; label: string }[] = [
  { value: "Technical", label: "Technical skills" },
  { value: "Programming", label: "Programming languages" },
  { value: "Tools", label: "Tools & technologies" },
  { value: "Soft", label: "Soft skills" },
];

const SUGGESTIONS: Record<SkillCategory, string[]> = {
  Technical: ["User research", "Data analysis", "Technical writing", "QA testing", "SEO"],
  Programming: ["Python", "JavaScript", "TypeScript", "SQL", "Java", "Go"],
  Tools: ["Figma", "Git", "Jira", "Notion", "Docker", "Excel"],
  Soft: ["Communication", "Leadership", "Negotiation", "Mentoring", "Time management"],
};

export function SkillsForm({ r, set }: FormProps) {
  const ops = useSectionOps<Skill>(r.skills, (next) => set({ skills: next }));
  const [draft, setDraft] = useState("");
  const [cat, setCat] = useState<SkillCategory>("Technical");

  const addSkill = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (r.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }
    ops.add({ id: uid("sk"), name: clean, category: cat });
    setDraft("");
  };

  return (
    <div>
      <FormHead
        index="05"
        title="Skills"
        desc="Group skills so a recruiter can scan them in seconds. Keep each one to two words — the category label does the explaining."
      />

      <div className="rounded-xl border border-line bg-white p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="flex-1">
            <TextInput
              value={draft}
              onChange={setDraft}
              placeholder="Type a skill and press Enter"
            />
          </div>
          <div className="sm:w-52">
            <SelectInput value={cat} onChange={(v) => setCat(v as SkillCategory)} options={CATEGORIES} />
          </div>
          <button
            type="button"
            onClick={() => addSkill(draft)}
            className="flex items-center justify-center gap-2 rounded-[9px] bg-ink px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-blue"
          >
            <Plus size={15} strokeWidth={2.6} />
            Add
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS[cat].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addSkill(s)}
              className="rounded-full border border-line px-3 py-1.5 text-[12.5px] text-muted transition-colors hover:border-blue hover:text-blue"
            >
              + {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {r.skills.length === 0 && (
          <EmptyHint text="No skills yet. Type one above or tap a suggestion — it lands in the selected category." />
        )}
        {CATEGORIES.map((c) => {
          const items = r.skills.filter((s) => s.category === c.value);
          if (items.length === 0) return null;
          return (
            <div key={c.value} className="rounded-xl border border-line bg-white p-4">
              <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                <span className="text-[13.5px] font-semibold">{c.label}</span>
                <span className="eyebrow tnum">{String(items.length).padStart(2, "0")}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((s) => (
                  <span
                    key={s.id}
                    className="group inline-flex items-center gap-1.5 rounded-full bg-blue-soft px-3 py-1.5 text-[13px] font-medium text-blue-deep"
                  >
                    {s.name}
                    <button
                      type="button"
                      aria-label={`Remove ${s.name}`}
                      onClick={() => ops.remove(s.id)}
                      className="grid h-4 w-4 place-items-center rounded-full text-blue/60 transition-colors hover:bg-blue hover:text-white"
                    >
                      <X size={10} strokeWidth={3} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================== 06 PROJECTS ============================== */
export function ProjectsForm({ r, set }: FormProps) {
  const ops = useSectionOps<Project>(r.projects, (next) => set({ projects: next }));
  return (
    <div>
      <FormHead
        index="06"
        title="Projects"
        desc="Side projects, course work, open source. Anything you built and can talk about for two minutes."
      />
      <div className="space-y-4">
        {r.projects.length === 0 && <EmptyHint text="No projects added yet. Add one you would happily demo in an interview." />}
        {r.projects.map((pr, i) => (
          <ItemCard
            key={pr.id}
            index={i}
            title={pr.name || "Untitled project"}
            onRemove={() => ops.remove(pr.id)}
            onMove={(d) => ops.move(pr.id, d)}
            canUp={i > 0}
            canDown={i < r.projects.length - 1}
          >
            <Field label="Project name">
              <TextInput
                value={pr.name}
                onChange={(v) => ops.update(pr.id, { name: v })}
                placeholder="Kiln — open-source colour tokens"
              />
            </Field>
            <Field label="Description">
              <AreaInput
                rows={3}
                value={pr.description}
                onChange={(v) => ops.update(pr.id, { description: v })}
                placeholder="What it does, who uses it, what it achieved."
              />
            </Field>
            <Field label="Technologies used">
              <TextInput
                value={pr.technologies}
                onChange={(v) => ops.update(pr.id, { technologies: v })}
                placeholder="TypeScript, Style Dictionary, GitHub Actions"
              />
            </Field>
            <Row>
              <Field label="Project URL">
                <TextInput
                  value={pr.url}
                  onChange={(v) => ops.update(pr.id, { url: v })}
                  placeholder="kiln.design"
                />
              </Field>
              <Field label="GitHub URL">
                <TextInput
                  value={pr.github}
                  onChange={(v) => ops.update(pr.id, { github: v })}
                  placeholder="github.com/you/kiln"
                />
              </Field>
            </Row>
          </ItemCard>
        ))}
        <AddBtn
          label="Add project"
          onClick={() =>
            ops.add({
              id: uid("pr"),
              name: "",
              description: "",
              technologies: "",
              url: "",
              github: "",
            })
          }
        />
      </div>
    </div>
  );
}

/* ============================== 07 CERTIFICATIONS ============================== */
export function CertificationsForm({ r, set }: FormProps) {
  const ops = useSectionOps<Certification>(r.certifications, (next) =>
    set({ certifications: next }),
  );
  return (
    <div>
      <FormHead
        index="07"
        title="Certifications"
        desc="Courses, licences and assessments with a recognisable issuer."
      />
      <div className="space-y-4">
        {r.certifications.length === 0 && <EmptyHint text="No certifications yet — skip this section if you have none." />}
        {r.certifications.map((c, i) => (
          <ItemCard
            key={c.id}
            index={i}
            title={c.name || "Untitled certification"}
            onRemove={() => ops.remove(c.id)}
            onMove={(d) => ops.move(c.id, d)}
            canUp={i > 0}
            canDown={i < r.certifications.length - 1}
          >
            <Field label="Certification name">
              <TextInput
                value={c.name}
                onChange={(v) => ops.update(c.id, { name: v })}
                placeholder="Certified Usability Analyst"
              />
            </Field>
            <Row>
              <Field label="Issuing organisation">
                <TextInput
                  value={c.issuer}
                  onChange={(v) => ops.update(c.id, { issuer: v })}
                  placeholder="Human Factors International"
                />
              </Field>
              <Field label="Date">
                <TextInput
                  value={c.date}
                  onChange={(v) => ops.update(c.id, { date: v })}
                  placeholder="2022"
                />
              </Field>
            </Row>
          </ItemCard>
        ))}
        <AddBtn
          label="Add certification"
          onClick={() => ops.add({ id: uid("ct"), name: "", issuer: "", date: "" })}
        />
      </div>
    </div>
  );
}

/* ============================== 08 LANGUAGES ============================== */
const LEVELS = ["Native", "Fluent", "Professional", "Conversational", "Basic", "Elementary"];

export function LanguagesForm({ r, set }: FormProps) {
  const ops = useSectionOps<Language>(r.languages, (next) => set({ languages: next }));
  return (
    <div>
      <FormHead index="08" title="Languages" desc="Be honest about the level — recruiters ask." />
      <div className="space-y-4">
        {r.languages.length === 0 && <EmptyHint text="No languages listed yet." />}
        {r.languages.map((l, i) => (
          <ItemCard
            key={l.id}
            index={i}
            title={l.name || "Untitled language"}
            onRemove={() => ops.remove(l.id)}
            onMove={(d) => ops.move(l.id, d)}
            canUp={i > 0}
            canDown={i < r.languages.length - 1}
          >
            <Row>
              <Field label="Language">
                <TextInput
                  value={l.name}
                  onChange={(v) => ops.update(l.id, { name: v })}
                  placeholder="German"
                />
              </Field>
              <Field label="Proficiency">
                <SelectInput
                  value={l.level || "Conversational"}
                  onChange={(v) => ops.update(l.id, { level: v })}
                  options={LEVELS.map((x) => ({ value: x, label: x }))}
                />
              </Field>
            </Row>
          </ItemCard>
        ))}
        <AddBtn
          label="Add language"
          onClick={() => ops.add({ id: uid("lg"), name: "", level: "Conversational" })}
        />
      </div>
    </div>
  );
}

/* ============================== 09 ACHIEVEMENTS ============================== */
export function AchievementsForm({ r, set }: FormProps) {
  const ops = useSectionOps<Achievement>(r.achievements, (next) => set({ achievements: next }));
  return (
    <div>
      <FormHead
        index="09"
        title="Achievements"
        desc="Awards, scholarships, rankings, published work — anything that proves an outcome."
      />
      <div className="space-y-4">
        {r.achievements.length === 0 && <EmptyHint text="No achievements added yet." />}
        {r.achievements.map((a, i) => (
          <ItemCard
            key={a.id}
            index={i}
            title={a.title || "Untitled achievement"}
            onRemove={() => ops.remove(a.id)}
            onMove={(d) => ops.move(a.id, d)}
            canUp={i > 0}
            canDown={i < r.achievements.length - 1}
          >
            <Field label="Title">
              <TextInput
                value={a.title}
                onChange={(v) => ops.update(a.id, { title: v })}
                placeholder="Design Team Lead of the Year"
              />
            </Field>
            <Field label="Detail">
              <AreaInput
                rows={3}
                value={a.description}
                onChange={(v) => ops.update(a.id, { description: v })}
                placeholder="Why you received it, when, and what it recognised."
              />
            </Field>
          </ItemCard>
        ))}
        <AddBtn
          label="Add achievement"
          onClick={() => ops.add({ id: uid("ach"), title: "", description: "" })}
        />
      </div>
    </div>
  );
}

/* ============================== 10 VOLUNTEER ============================== */
export function VolunteerForm({ r, set }: FormProps) {
  const ops = useSectionOps<Volunteer>(r.volunteer, (next) => set({ volunteer: next }));
  return (
    <div>
      <FormHead
        index="10"
        title="Volunteer Experience"
        desc="Unpaid work counts. Mentorship, community organising, event crew — it all reads as evidence."
      />
      <div className="space-y-4">
        {r.volunteer.length === 0 && <EmptyHint text="No volunteer experience added yet." />}
        {r.volunteer.map((v, i) => (
          <ItemCard
            key={v.id}
            index={i}
            title={v.role || v.organization || "Untitled role"}
            onRemove={() => ops.remove(v.id)}
            onMove={(d) => ops.move(v.id, d)}
            canUp={i > 0}
            canDown={i < r.volunteer.length - 1}
          >
            <Row>
              <Field label="Role">
                <TextInput
                  value={v.role}
                  onChange={(v2) => ops.update(v.id, { role: v2 })}
                  placeholder="Mentor"
                />
              </Field>
              <Field label="Organisation">
                <TextInput
                  value={v.organization}
                  onChange={(v2) => ops.update(v.id, { organization: v2 })}
                  placeholder="Design for India"
                />
              </Field>
            </Row>
            <Row>
              <Field label="Start date">
                <TextInput
                  value={v.startDate}
                  onChange={(v2) => ops.update(v.id, { startDate: v2 })}
                  placeholder="2022"
                />
              </Field>
              <Field label="End date">
                <TextInput
                  value={v.endDate}
                  onChange={(v2) => ops.update(v.id, { endDate: v2 })}
                  placeholder="Present"
                />
              </Field>
            </Row>
            <Field label="Description">
              <AreaInput
                rows={3}
                value={v.description}
                onChange={(v2) => ops.update(v.id, { description: v2 })}
                placeholder="What you did and the impact it had."
              />
            </Field>
          </ItemCard>
        ))}
        <AddBtn
          label="Add volunteer experience"
          onClick={() =>
            ops.add({
              id: uid("vo"),
              role: "",
              organization: "",
              startDate: "",
              endDate: "",
              description: "",
            })
          }
        />
      </div>
    </div>
  );
}

/* ============================== 11 REFERENCES ============================== */
export function ReferencesForm({ r, set }: FormProps) {
  const ops = useSectionOps<Reference>(r.references, (next) => set({ references: next }));
  return (
    <div>
      <FormHead
        index="11"
        title="References"
        desc="People who will vouch for you. Many employers prefer 'References available on request' — add that as a single entry if so."
      />
      <div className="space-y-4">
        {r.references.length === 0 && <EmptyHint text="No references added yet. You can also leave this section empty entirely." />}
        {r.references.map((ref, i) => (
          <ItemCard
            key={ref.id}
            index={i}
            title={ref.name || "Untitled reference"}
            onRemove={() => ops.remove(ref.id)}
            onMove={(d) => ops.move(ref.id, d)}
            canUp={i > 0}
            canDown={i < r.references.length - 1}
          >
            <Field label="Name">
              <TextInput
                value={ref.name}
                onChange={(v) => ops.update(ref.id, { name: v })}
                placeholder="Anand Menon"
              />
            </Field>
            <Row>
              <Field label="Relationship / title">
                <TextInput
                  value={ref.relationship}
                  onChange={(v) => ops.update(ref.id, { relationship: v })}
                  placeholder="VP Design, Ledgerline"
                />
              </Field>
              <Field label="Contact">
                <TextInput
                  value={ref.contact}
                  onChange={(v) => ops.update(ref.id, { contact: v })}
                  placeholder="anand@ledgerline.com"
                />
              </Field>
            </Row>
          </ItemCard>
        ))}
        <AddBtn
          label="Add reference"
          onClick={() => ops.add({ id: uid("rf"), name: "", relationship: "", contact: "" })}
        />
      </div>
    </div>
  );
}
