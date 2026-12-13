"use client";

import { Plus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CategoryTile } from "@/components/category-icons";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { friendlyError } from "@/lib/messages/messages";
import { useCategoryActions, useCategoryList } from "@/lib/queries/categories";
import { useApp } from "../../_components/app-provider";
import { FROM_MY_BUSINESS_CATEGORY_ID } from "@/lib/business/business-fields";
import { nameTaken } from "../_lib/settings";
import { useSheetParam } from "../_lib/use-sheet-param";
import { ChoiceTile, PageHeader, ReadProblem, selectClass, useSettingsCopy } from "./parts";

type Category = NonNullable<ReturnType<typeof useCategoryList>["data"]>[number];
type Kind = "EXPENSE" | "INCOME";

/**
 * Categories: the built-in ones are always there and cannot be changed; people add their own for things only they
 * spend on, rename them, and remove them (past entries keep a removed category).
 */
export function CategoriesScreen() {
  const t = useSettingsCopy();
  const { lang } = useApp();
  const categories = useCategoryList();
  const actions = useCategoryActions();
  const sheet = useSheetParam("category");
  const [removing, setRemoving] = useState<Category | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  if (categories.isPending) return <Skeleton aria-busy="true" aria-label="Loading" className="h-96 rounded-pp-lg" />;
  if (categories.isError) return <ReadProblem error={categories.error} onRetry={() => void categories.refetch()} retrying={categories.isFetching} />;

  // (the category of a business withdrawal's personal side is not one the person manages)
  const all = categories.data.filter((c) => c.id !== FROM_MY_BUSINESS_CATEGORY_ID);
  const own = all.filter((c) => !c.isDefault);
  const builtIn = (kind: Kind) => all.filter((c) => c.isDefault && c.kind === kind);
  const editing = sheet.value && sheet.value !== "new" ? (own.find((c) => c.id === sheet.value) ?? null) : null;

  async function confirmRemove() {
    if (!removing) return;
    setRemoveBusy(true);
    try {
      await actions.remove.mutateAsync(removing.id);
      toast(t.categoryRemoved(removing.name), { duration: 3000 });
      setRemoving(null);
    } catch (error) {
      const message = friendlyError(error, lang);
      toast(message.title, { description: message.body });
    } finally {
      setRemoveBusy(false);
    }
  }

  return (
    <main className="space-y-5">
      <PageHeader title={t.categoriesTitle} intro={t.categoriesIntro} />

      <section aria-labelledby="cat-own" className="space-y-2">
        <h2 id="cat-own" className="text-overline uppercase text-pp-ink-muted">
          {t.categoriesYours}
        </h2>
        {own.length === 0 ? (
          <p className="rounded-pp-lg border border-dashed border-pp-outline-strong p-5 text-center text-body-md text-pp-ink-muted">{t.categoriesNoneOwn}</p>
        ) : (
          <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
            {own.map((c) => (
              <button key={c.id} type="button" onClick={() => sheet.open(c.id)} className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-pp-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pp-brand">
                <CategoryTile categoryId={c.id} type={c.kind} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-md font-semibold">{c.name}</span>
                  <span className="block text-body-sm text-pp-ink-muted">{t.categoryKinds[c.kind]}</span>
                </span>
              </button>
            ))}
          </Card>
        )}
        <Button type="button" size="app" block onClick={() => sheet.open("new")} className="gap-2">
          <Plus aria-hidden strokeWidth={2} />
          {t.categoryAdd}
        </Button>
      </section>

      {(["EXPENSE", "INCOME"] as const).map((kind) => (
        <section key={kind} aria-labelledby={`cat-built-${kind}`} className="space-y-2">
          <h2 id={`cat-built-${kind}`} className="text-overline uppercase text-pp-ink-muted">
            {t.categoriesBuiltIn} · {t.categoryKinds[kind]}
          </h2>
          <Card className="divide-y divide-pp-outline overflow-hidden rounded-pp-lg p-0 shadow-none">
            {builtIn(kind).map((c) => (
              <div key={c.id} className={`flex min-h-12 items-center gap-3 px-4 py-2 ${c.parentId ? "pl-12" : ""}`}>
                <CategoryTile categoryId={c.id} type={c.kind} size={32} />
                <span className="min-w-0 flex-1 truncate text-body-md">{c.name}</span>
              </div>
            ))}
          </Card>
        </section>
      ))}

      <CategorySheet
        target={sheet.value}
        editing={editing}
        all={all}
        onClose={sheet.close}
        onRemove={(category) => {
          sheet.close(); // close the sheet first, then ask (a dialog never sits on top of a sheet)
          setRemoving(category);
        }}
      />

      <Dialog open={!!removing} onOpenChange={(o) => !o && !removeBusy && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{removing ? t.categoryRemoveTitle(removing.name) : ""}</DialogTitle>
            <DialogDescription>{t.categoryRemoveBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" size="app" variant="secondary" onClick={() => setRemoving(null)} disabled={removeBusy}>
              {t.keepIt}
            </Button>
            <Button type="button" size="app" variant="destructive" loading={removeBusy} onClick={() => void confirmRemove()}>
              {removeBusy ? t.removing : t.remove}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

/** Add a category (a name, spending or money in, and optionally where it goes under) or rename one of your own. */
function CategorySheet({ target, editing, all, onClose, onRemove }: { target: string | null; editing: Category | null; all: Category[]; onClose: () => void; onRemove: (c: Category) => void }) {
  const t = useSettingsCopy();
  const { lang, copy } = useApp();
  const actions = useCategoryActions();
  const open = target === "new" || !!editing;

  const [name, setName] = useState("");
  const [kind, setKind] = useState<Kind>("EXPENSE");
  const [parentId, setParentId] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!target) return;
    setProblem(null);
    setName(editing?.name ?? "");
    setKind(editing?.kind ?? "EXPENSE");
    setParentId(editing?.parentId ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset on opening, not on every refresh of the list
  }, [target, editing?.id]);

  const parents = all.filter((c) => c.kind === kind && c.parentId === null);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    const clean = name.trim();
    if (!clean) return setProblem(t.categoryNameNeeded);
    if (nameTaken(all.filter((c) => c.kind === kind), clean, editing?.id)) return setProblem(t.categoryNameTaken);
    setProblem(null);
    setSaving(true);
    try {
      if (editing) {
        await actions.rename.mutateAsync({ id: editing.id, name: clean });
        toast(t.categoryRenamed, { duration: 3000 });
      } else {
        await actions.create.mutateAsync({ name: clean, kind, parentId: parentId || null });
        toast(t.categoryAdded(clean), { duration: 3000 });
      }
      onClose();
    } catch (error) {
      const message = friendlyError(error, lang);
      setProblem(`${message.title}. ${message.body}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ResponsiveSheet open={open} onClose={onClose} title={editing ? t.categoryEditTitle : t.categoryAdd}>
      {open && (
        <form onSubmit={save} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="category-name" className="text-label-md">
              {t.categoryNameLabel}
            </Label>
            <Input id="category-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus={!editing} aria-invalid={!!problem} className="h-[52px] rounded-lg px-[14px] text-base" />
          </div>

          {!editing && (
            <>
              <div className="space-y-1.5">
                <p id="category-kind" className="text-label-md">
                  {t.categoryKindLabel}
                </p>
                <div role="group" aria-labelledby="category-kind" className="grid grid-cols-2 gap-2">
                  {(["EXPENSE", "INCOME"] as const).map((k) => (
                    <ChoiceTile
                      key={k}
                      selected={kind === k}
                      onClick={() => {
                        setKind(k);
                        setParentId(""); // a category sits under one of the same kind
                      }}
                    >
                      {t.categoryKinds[k]}
                    </ChoiceTile>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category-parent" className="text-label-md">
                  {t.categoryUnderLabel}
                </Label>
                <select id="category-parent" value={parentId} onChange={(e) => setParentId(e.target.value)} className={selectClass}>
                  <option value="">{t.categoryUnderNone}</option>
                  {parents.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {problem && (
            <p role="alert" className="rounded-lg bg-pp-warning-container p-3 text-body-sm text-pp-ink">
              {problem}
            </p>
          )}

          <div className="sticky bottom-0 -mx-1 grid gap-2 bg-background px-1 pb-1 pt-2">
            <Button size="app" type="submit" block loading={saving}>
              {saving ? copy.saving : copy.save}
            </Button>
            {editing && (
              <Button size="app" type="button" variant="ghost" block disabled={saving} onClick={() => onRemove(editing)}>
                {t.remove}
              </Button>
            )}
          </div>
        </form>
      )}
    </ResponsiveSheet>
  );
}
