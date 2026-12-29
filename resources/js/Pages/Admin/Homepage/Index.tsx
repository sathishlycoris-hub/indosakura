import { useState } from "react";
import { useForm, usePage } from "@inertiajs/react";
import Authenticated from "@/Layouts/AuthenticatedLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { HOME_ICON_NAMES } from "@/lib/homeIcons";

// ── Types ──────────────────────────────────────────────────
type Tab =
  | "hero" | "stats" | "services" | "industries" | "solutions"
  | "work" | "why" | "bridge" | "insights" | "contact";

type Lang = "en" | "ja";
type FormState = Record<string, any>;

// ── Small building blocks (defined OUTSIDE the page component so typing
//    never loses focus) ─────────────────────────────────────

const Label = ({ text, lang }: { text: string; lang?: Lang }) => (
  <label className="text-sm font-medium text-muted-foreground">
    {text} {lang && <span className="text-xs text-primary">({lang.toUpperCase()})</span>}
  </label>
);

interface BiProps {
  label: string;
  k: string;                 // base key – EN = k, JA = k_ja
  data: FormState;
  set: (key: string, value: any) => void;
  lang: Lang;
  textarea?: boolean;
  hint?: string;
}
function Bi({ label, k, data, set, lang, textarea, hint }: BiProps) {
  const key = lang === "en" ? k : `${k}_ja`;
  return (
    <div className="space-y-1">
      <Label text={label} lang={lang} />
      {textarea ? (
        <Textarea rows={3} value={data[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
      ) : (
        <Input value={data[key] ?? ""} onChange={(e) => set(key, e.target.value)} />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Plain({ label, k, data, set, placeholder, hint, type = "text" }: {
  label: string; k: string; data: FormState; set: (k: string, v: any) => void;
  placeholder?: string; hint?: string; type?: string;
}) {
  return (
    <div className="space-y-1">
      <Label text={label} />
      <Input type={type} value={data[k] ?? ""} placeholder={placeholder} onChange={(e) => set(k, e.target.value)} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-4">
    <h3 className="font-semibold text-base border-b pb-2">{title}</h3>
    {children}
  </div>
);

// Repeater list ------------------------------------------------------------
interface ListField {
  key: string;
  label: string;
  bilingual?: boolean;       // EN/JA pair (key / key_ja)
  type?: "text" | "textarea" | "icon" | "url";
}
interface ListEditorProps {
  title: string;
  items: any[];
  fields: ListField[];
  newItem: () => any;
  onChange: (items: any[]) => void;
  lang: Lang;
  max?: number;
  itemLabel: (item: any, i: number) => string;
}
function ListEditor({ title, items, fields, newItem, onChange, lang, max = 12, itemLabel }: ListEditorProps) {
  const update = (i: number, key: string, value: string) =>
    onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)));
  const remove = (i: number) => onChange(items.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h3 className="font-semibold text-base">{title}</h3>
        <Button type="button" size="sm" variant="outline" disabled={items.length >= max}
          onClick={() => onChange([...items, newItem()])}>
          <Plus className="w-4 h-4 mr-1" /> Add
        </Button>
      </div>

      {items.length === 0 && <p className="text-sm text-muted-foreground">No items. Click “Add”.</p>}

      {items.map((item, i) => (
        <div key={i} className="border rounded-lg p-4 space-y-3 bg-card">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm">{itemLabel(item, i)}</p>
            <div className="flex gap-1">
              <Button type="button" size="icon" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp className="w-4 h-4" /></Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => move(i, 1)} disabled={i === items.length - 1}><ArrowDown className="w-4 h-4" /></Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => remove(i)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {fields.map((f) => {
              const key = f.bilingual && lang === "ja" ? `${f.key}_ja` : f.key;
              const value = item[key] ?? "";
              return (
                <div key={f.key} className={`space-y-1 ${f.type === "textarea" ? "md:col-span-2" : ""}`}>
                  <Label text={f.label} lang={f.bilingual ? lang : undefined} />
                  {f.type === "textarea" ? (
                    <Textarea rows={2} value={value} onChange={(e) => update(i, key, e.target.value)} />
                  ) : f.type === "icon" ? (
                    <select className="w-full border rounded-md h-10 px-3 text-sm bg-background"
                      value={value || "factory"} onChange={(e) => update(i, key, e.target.value)}>
                      {HOME_ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                  ) : (
                    <Input value={value} onChange={(e) => update(i, key, e.target.value)}
                      placeholder={f.type === "url" ? "/page-path or https://…" : undefined} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Page component ─────────────────────────────────────────
export default function HomepageIndex() {
  const { settings } = usePage<{ settings: FormState }>().props;

  const [activeTab, setActiveTab] = useState<Tab>("hero");
  const [activeLang, setActiveLang] = useState<Lang>("en");

  const { data, setData, post, processing, wasSuccessful, errors } = useForm<FormState>({
    ...settings,
    industries: settings.industries ?? [],
    other_solutions: settings.other_solutions ?? [],
    bridge_links: settings.bridge_links ?? [],
    build_points: settings.build_points ?? [],
    hero_image: null,
  });

  const set = (key: string, value: any) => setData(key, value);
  const save = () => post(route("admin.homepage.update"), { forceFormData: true });
  const bi = { data, set, lang: activeLang };

  const tabs: { key: Tab; label: string }[] = [
    { key: "hero",       label: "Hero" },
    { key: "stats",      label: "Stats Strip" },
    { key: "services",   label: "01 What We Do" },
    { key: "industries", label: "02 Who We Serve" },
    { key: "solutions",  label: "03 Products & Solutions" },
    { key: "work",       label: "04 Our Work" },
    { key: "why",        label: "05 Why Indo-Sakura" },
    { key: "bridge",     label: "06 Japan-India Bridge" },
    { key: "insights",   label: "07 Insights" },
    { key: "contact",    label: "08 Let's Build Together" },
  ];

  const errorList = Object.values(errors ?? {});

  return (
    <Authenticated header={<h2 className="text-xl font-bold">Homepage CMS</h2>}>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Homepage Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Edit every section of the home page. Changes appear on the site immediately after saving.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {wasSuccessful && (
            <span className="flex items-center gap-1 text-sm text-green-600">
              <CheckCircle className="w-4 h-4" /> Saved
            </span>
          )}
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={activeLang === "en" ? "default" : "outline"} onClick={() => setActiveLang("en")}>English</Button>
            <Button type="button" size="sm" variant={activeLang === "ja" ? "default" : "outline"} onClick={() => setActiveLang("ja")}>Japanese</Button>
          </div>
          <Button onClick={save} disabled={processing}>{processing ? "Saving…" : "Save Changes"}</Button>
        </div>
      </div>

      {errorList.length > 0 && (
        <div className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {errorList.slice(0, 5).map((e, i) => <p key={i}>{String(e)}</p>)}
        </div>
      )}

      {/* TABS */}
      <div className="flex gap-1 border-b mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.key} type="button" onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── HERO ── */}
      {activeTab === "hero" && (
        <div className="space-y-6 max-w-2xl">
          <Bi {...bi} label="Small top line (eyebrow)" k="hero_eyebrow" />
          <Bi {...bi} label="Heading" k="hero_heading" />
          <Bi {...bi} label="Highlighted words (shown in pink)" k="hero_highlight"
              hint="Must match part of the heading exactly, e.g. “Software Development”." />
          <Bi {...bi} label="Sub-text" k="hero_subtext" textarea />

          <div className="space-y-1">
            <Label text="Tagline (small text under the buttons)" lang={activeLang} />
            <ReactQuill key={activeLang} theme="snow" style={{ height: "120px", marginBottom: "50px" }}
              value={data[activeLang === "en" ? "hero_tagline" : "hero_tagline_ja"] ?? ""}
              onChange={(v) => set(activeLang === "en" ? "hero_tagline" : "hero_tagline_ja", v)} />
          </div>

          <Group title="Buttons">
            <Bi {...bi} label="Primary button label" k="hero_cta1_label" />
            <Plain label="Primary button link" k="hero_cta1_url" data={data} set={set} placeholder="#contact or /contact" />
            <Bi {...bi} label="Secondary button label" k="hero_cta2_label" />
            <Plain label="Secondary button link" k="hero_cta2_url" data={data} set={set} placeholder="#services" />
            <p className="text-xs text-muted-foreground">Leave a label empty to hide that button.</p>
          </Group>

          <Group title="Hero image">
            <Bi {...bi} label="Caption title" k="hero_image_title" />
            <Bi {...bi} label="Caption sub-text" k="hero_image_sub" />
            {settings.hero_image && (
              <img src={`/storage/${settings.hero_image}`} className="h-32 rounded-md border object-cover w-full" alt="current hero" />
            )}
            <Input type="file" accept="image/*" onChange={(e) => set("hero_image", e.target.files?.[0] || null)} />
            <p className="text-xs text-muted-foreground">Current: {settings.hero_image ?? "osaka.jpg (default)"}</p>
          </Group>
        </div>
      )}

      {/* ── STATS ── */}
      {activeTab === "stats" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="border rounded-lg p-4 space-y-3">
              <p className="font-semibold text-sm">Stat {n}</p>
              <Plain label="Value (e.g. 21+)" k={`stat${n}_value`} data={data} set={set} />
              <Bi {...bi} label="Label" k={`stat${n}_label`} />
              <Bi {...bi} label="Small sub-label (optional)" k={`stat${n}_sub`} />
            </div>
          ))}
        </div>
      )}

      {/* ── 01 SERVICES ── */}
      {activeTab === "services" && (
        <div className="space-y-6 max-w-2xl">
          <Bi {...bi} label="Section label (after “01 /”)" k="services_label" />
          <Bi {...bi} label="Heading" k="services_heading" />
          <Bi {...bi} label="Intro text" k="services_intro" textarea />
          <Bi {...bi} label="Card link text" k="services_card_cta" />
          <p className="text-xs text-muted-foreground">
            The cards are taken automatically from Admin → Services.
          </p>
        </div>
      )}

      {/* ── 02 WHO WE SERVE ── */}
      {activeTab === "industries" && (
        <div className="space-y-8 max-w-4xl">
          <div className="space-y-6 max-w-2xl">
            <Bi {...bi} label="Section label (after “02 /”)" k="industries_label" />
            <Bi {...bi} label="Heading" k="industries_heading" />
            <Bi {...bi} label="Intro text" k="industries_intro" textarea />
          </div>
          <ListEditor
            title="Industry cards" lang={activeLang} max={8}
            items={data.industries} onChange={(v) => set("industries", v)}
            itemLabel={(it, i) => `Card ${i + 1}: ${it.title || "(untitled)"}`}
            newItem={() => ({ icon: "factory", title: "", title_ja: "", description: "", description_ja: "", cta_label: "Explore use cases", cta_label_ja: "活用事例を見る", url: "" })}
            fields={[
              { key: "title", label: "Title", bilingual: true },
              { key: "icon", label: "Icon", type: "icon" },
              { key: "description", label: "Short description", bilingual: true, type: "textarea" },
              { key: "cta_label", label: "Link text", bilingual: true },
              { key: "url", label: "Redirect link (where the card goes)", type: "url" },
            ]}
          />
        </div>
      )}

      {/* ── 03 SOLUTIONS ── */}
      {activeTab === "solutions" && (
        <div className="space-y-8 max-w-4xl">
          <div className="space-y-6 max-w-2xl">
            <Bi {...bi} label="Section label (after “03 /”)" k="solutions_label" />
            <Bi {...bi} label="Heading" k="solutions_heading" />
            <Bi {...bi} label="Intro text" k="solutions_intro" textarea />
            <Bi {...bi} label="Card link text" k="solutions_card_cta" />
            <p className="text-xs text-muted-foreground">The product cards are taken automatically from Admin → Solutions.</p>
            <Bi {...bi} label="“Other solutions” row label" k="other_solutions_label" />
          </div>
          <ListEditor
            title="Other solutions (small pill links)" lang={activeLang} max={8}
            items={data.other_solutions} onChange={(v) => set("other_solutions", v)}
            itemLabel={(it, i) => `Link ${i + 1}: ${it.title || "(untitled)"}`}
            newItem={() => ({ title: "", title_ja: "", url: "" })}
            fields={[
              { key: "title", label: "Title", bilingual: true },
              { key: "url", label: "Redirect link", type: "url" },
            ]}
          />
        </div>
      )}

      {/* ── 04 OUR WORK ── */}
      {activeTab === "work" && (
        <div className="space-y-6 max-w-2xl">
          <Bi {...bi} label="Section label (after “04 /”)" k="work_label" />
          <Bi {...bi} label="Heading" k="work_heading" />
          <Bi {...bi} label="Intro text" k="work_intro" textarea />
          <Bi {...bi} label="Card link text" k="work_card_cta" />
          <p className="text-xs text-muted-foreground">
            The cards (latest 4) are taken from Admin → Home Case Studies. The first tag is shown as the category.
          </p>
        </div>
      )}

      {/* ── 05 WHY INDO-SAKURA ── */}
      {activeTab === "why" && (
        <div className="space-y-8 max-w-2xl">
          <Group title="Text">
            <Bi {...bi} label="Section label (after “05 /”)" k="why_label" />
            <Bi {...bi} label="Heading" k="corp_heading" textarea hint="Press Enter for a new line." />
            <Bi {...bi} label="Paragraph 1" k="corp_para1" textarea />
            <Bi {...bi} label="Paragraph 2 (optional)" k="corp_para2" textarea />
            <Bi {...bi} label="Button label" k="why_cta_label" />
            <Plain label="Button link" k="why_cta_url" data={data} set={set} placeholder="/corporate-info" />
          </Group>
          <Group title="Feature cards">
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="border rounded-lg p-4 space-y-3">
                  <p className="font-semibold text-sm">Card {n}</p>
                  <Bi {...bi} label="Title" k={`feat${n}_label`} />
                  <Bi {...bi} label="Description" k={`feat${n}_sub`} />
                </div>
              ))}
            </div>
          </Group>
        </div>
      )}

      {/* ── 06 BRIDGE ── */}
      {activeTab === "bridge" && (
        <div className="space-y-8 max-w-4xl">
          <div className="space-y-6 max-w-2xl">
            <Bi {...bi} label="Section label (after “06 /”)" k="bridge_label" />
            <Bi {...bi} label="Heading" k="bridge_heading" />
            <Bi {...bi} label="Intro text" k="bridge_intro" textarea />
            <Bi {...bi} label="Button label" k="bridge_cta_label" />
            <Plain label="Button link" k="bridge_cta_url" data={data} set={set} placeholder="/india-desks" />
          </div>
          <ListEditor
            title="Service tiles" lang={activeLang} max={8}
            items={data.bridge_links} onChange={(v) => set("bridge_links", v)}
            itemLabel={(it, i) => `Tile ${i + 1}: ${it.title || "(untitled)"}`}
            newItem={() => ({ title: "", title_ja: "", description: "", description_ja: "", url: "" })}
            fields={[
              { key: "title", label: "Title", bilingual: true },
              { key: "description", label: "Short description", bilingual: true },
              { key: "url", label: "Redirect link", type: "url" },
            ]}
          />
        </div>
      )}

      {/* ── 07 INSIGHTS ── */}
      {activeTab === "insights" && (
        <div className="space-y-6 max-w-2xl">
          <Bi {...bi} label="Section label (after “07 /”)" k="insights_label" />
          <Bi {...bi} label="Heading" k="insights_heading" />
          <Bi {...bi} label="Intro text" k="insights_intro" textarea />
          <Bi {...bi} label="Card link text" k="insights_card_cta" />
          <div className="space-y-1">
            <Label text="Number of blog posts to show (1–6)" />
            <Input type="number" min={1} max={6} value={data.insights_count ?? 3}
              onChange={(e) => set("insights_count", e.target.value)} />
          </div>
          <p className="text-xs text-muted-foreground">
            Posts are the latest published items from Admin → Blogs (date, category, title and short description).
          </p>
        </div>
      )}

      {/* ── 08 LET'S BUILD TOGETHER ── */}
      {activeTab === "contact" && (
        <div className="space-y-8 max-w-4xl">
          <div className="space-y-6 max-w-2xl">
            <Bi {...bi} label="Section label (after “08 /”)" k="build_label" />
            <Bi {...bi} label="Heading" k="build_heading" />
            <Bi {...bi} label="Intro text" k="build_intro" textarea />
            <Bi {...bi} label="Form title" k="build_form_title" />
            <Bi {...bi} label="Submit button label" k="build_submit_label" />
            <p className="text-xs text-muted-foreground">
              Submitted enquiries are saved in Admin → Contacts and emailed to sales@indosakura.com.
            </p>
          </div>
          <ListEditor
            title="Tick-mark points" lang={activeLang} max={6}
            items={data.build_points} onChange={(v) => set("build_points", v)}
            itemLabel={(it, i) => `Point ${i + 1}`}
            newItem={() => ({ text: "", text_ja: "" })}
            fields={[{ key: "text", label: "Text", bilingual: true }]}
          />
        </div>
      )}

      {/* Bottom save bar */}
      <div className="mt-10 pt-6 border-t flex justify-end">
        <Button onClick={save} disabled={processing} size="lg">
          {processing ? "Saving…" : "Save All Changes"}
        </Button>
      </div>
    </Authenticated>
  );
}
