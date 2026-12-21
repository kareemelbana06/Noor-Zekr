import { useEffect, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { CompleteActivity } from "@/components/daily-progress";

const defaults = ["سبحان الله", "الحمد لله", "الله أكبر", "أستغفر الله", "لا إله إلا الله"];
const storageKey = "noor-tasbih-v1";
type Bead = { text: string; count: number };
type Session = { beads: Bead[]; selected: string };
const initial = (): Session => ({
  beads: defaults.map((text) => ({ text, count: 0 })),
  selected: defaults[0]!,
});

export function Tasbih() {
  const [session, setSession] = useState<Session>(initial);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Session | null;
      if (saved && Array.isArray(saved.beads)) {
        const beads = saved.beads.filter(
          (b) =>
            b &&
            typeof b.text === "string" &&
            b.text.length > 0 &&
            b.text.length <= 200 &&
            Number.isSafeInteger(b.count) &&
            b.count >= 0,
        );
        if (beads.length)
          setSession({
            beads,
            selected: beads.some((b) => b.text === saved.selected)
              ? saved.selected
              : beads[0]!.text,
          });
      }
    } catch {
      /* Keep the default beads when storage is unavailable. */
    }
  }, []);
  function save(next: Session) {
    setSession(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Session remains usable. */
    }
  }
  const current = session.beads.find((b) => b.text === session.selected)!;
  function changeCount(count: number) {
    save({
      ...session,
      beads: session.beads.map((b) => (b.text === session.selected ? { ...b, count } : b)),
    });
  }
  function add(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const exists = session.beads.some((b) => b.text === text);
    save({
      beads: exists ? session.beads : [...session.beads, { text, count: 0 }],
      selected: text,
    });
    setDraft("");
    setMessage(exists ? "تم اختيار الذكر الموجود." : "تمت إضافة الذكر.");
  }
  function remove() {
    const beads = session.beads.filter((b) => b.text !== session.selected);
    if (!beads.length) return;
    save({ beads, selected: beads[0]!.text });
    setMessage("تم حذف الذكر من المسبحة.");
  }
  return (
    <section className="guide-panel tasbih-panel">
      <h2>المسبحة الإلكترونية</h2>
      <p className="panel-description">اختر ذكرًا أو أضف ذكرك الخاص. يُحفظ عدّاد كل ذكر على جهازك.</p>
      <label>
        الذكر
        <select
          value={session.selected}
          onChange={(e) => {
            save({ ...session, selected: e.target.value });
            setMessage("");
          }}
        >
          {session.beads.map((b) => (
            <option key={b.text} value={b.text}>
              {b.text}
            </option>
          ))}
        </select>
      </label>
      <button
        className="tasbih-button"
        type="button"
        onClick={() => changeCount(Math.min(current.count + 1, Number.MAX_SAFE_INTEGER))}
        aria-label={`تسبيح، العدد الحالي ${current.count}`}
      >
        <strong>{current.count.toLocaleString("ar-EG")}</strong>
        <span>اضغط للتسبيح</span>
      </button>
      <div className="khatma-actions">
        <button className="secondary-button" type="button" onClick={() => changeCount(0)}>
          <RotateCcw size={17} /> إعادة العدّاد
        </button>
        <button
          className="secondary-button"
          type="button"
          disabled={session.beads.length <= 1}
          onClick={remove}
        >
          <Trash2 size={17} /> حذف الذكر المختار
        </button>
      </div>
      <form className="custom-dhikr-form" onSubmit={add}>
        <label>
          أضف ذكرًا من اختيارك
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={200}
            placeholder="اكتب الذكر هنا"
            required
          />
        </label>
        <button className="secondary-button" type="submit" disabled={!draft.trim()}>
          <Plus size={17} /> إضافة الذكر
        </button>
      </form>
      <p role="status" className="form-note">
        {message}
      </p>
      <div className="reader-completion">
        <CompleteActivity id="tasbih" />
      </div>
    </section>
  );
}
