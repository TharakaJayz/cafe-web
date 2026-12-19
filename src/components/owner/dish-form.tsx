"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { IconArrowLeft, IconCamera, IconCheck, IconLanguage, IconLock, IconPhoto } from "@tabler/icons-react";
import { DishPhoto } from "@/components/guest/dish-card";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Banner, ChipRow, ErrorText, Field, Label, SelectInput, TextArea, TextInput, focusFirstError } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import type { Locale } from "@/i18n/locales";
import { deleteDish, saveDish, uploadDishPhoto } from "@/lib/data/repository";
import { categoryIds, type CategoryId, type Dish, type Spice } from "@/lib/data/types";
import { useDemoStore } from "@/lib/data/use-store";
import { localized } from "@/lib/format";
import { Card, PageHeader } from "./ui";
import { useRole } from "./role-provider";
import { useUnsavedGuard } from "./use-unsaved-guard";

const newPalette: Dish["palette"] = ["#E3ECE4", "#E3A72F", "#B04722"];
const seafoodAllergens = ["shellfish", "fish"];

type Form = {
  name: string;
  price: string;
  category: CategoryId;
  description: string;
  vegetarian: boolean;
  vegan: boolean;
  nuts: boolean;
  seafood: boolean;
  spice: Spice;
  photoUrl: string;
};

function toForm(d: Dish | null, locale: Locale): Form {
  return {
    name: d ? localized(d.name, locale) : "",
    price: d ? String(d.priceLkr) : "",
    category: d?.category ?? "rice",
    description: d ? localized(d.description, locale) : "",
    vegetarian: !!d?.tags.includes("veg"),
    vegan: !!d?.tags.includes("vegan"),
    nuts: !!d?.allergens.includes("nuts"),
    seafood: !!d?.allergens.some((a) => seafoodAllergens.includes(a)),
    spice: d?.spice ?? 0,
    photoUrl: d?.photoUrl ?? "",
  };
}

/** O6. `id` is a dish id to edit, or undefined to add a new dish. */
export function DishForm({ id }: { id?: string }) {
  const t = useTranslations("dishForm");
  const tc = useTranslations("categories");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const toast = useToast();
  const { isOwner } = useRole();
  const s = useDemoStore();
  const formRef = useRef<HTMLFormElement>(null);

  const existing = s && id ? (s.dishes.find((d) => d.id === id) ?? null) : null;
  // The form fills in once, when the data first arrives, so live updates never wipe typing.
  const [form, setForm] = useState<Form | null>(null);
  const [initial, setInitial] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState<{ name?: string; price?: string; photo?: string }>({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!s || form) return;
    const f = toForm(existing, locale);
    setForm(f);
    setInitial(JSON.stringify(f));
  }, [s, form, existing, locale]);
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const dirty = !!form && !saved && (JSON.stringify(form) !== initial || !!photoFile);
  const guard = useUnsavedGuard(dirty);

  if (!s || !form) return <div aria-busy className="h-[60dvh]" />;
  if (id && !existing) {
    return (
      <>
        <PageHeader title={t("notFound")} />
        <Link href="/owner/menu" className="font-semibold text-tea underline">
          {t("backToMenu")}
        </Link>
      </>
    );
  }

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    if (key === "name" || key === "price") setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const pickPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErrors((e) => ({ ...e, photo: t("photoError") }));
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    const price = Number(form.price.replace(/[,\s]/g, ""));
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = t("errName");
    if (isOwner && !(price > 0)) errs.price = t("errPrice");
    setErrors(errs);
    if (errs.name || errs.price) return focusFirstError(formRef.current);

    setSaving(true);
    try {
      const dishId = existing?.id ?? `dish-${Date.now().toString(36)}`;
      const photoUrl = photoFile ? await uploadDishPhoto(photoFile, dishId) : form.photoUrl;
      const keepAllergens = (existing?.allergens ?? []).filter((a) => a !== "nuts" && !seafoodAllergens.includes(a));
      const dish: Dish = {
        id: dishId,
        category: form.category,
        name: { ...existing?.name, en: form.name.trim(), ...(locale !== "en" ? { [locale]: form.name.trim() } : {}) },
        description: {
          ...existing?.description,
          en: form.description.trim(),
          ...(locale !== "en" ? { [locale]: form.description.trim() } : {}),
        },
        // Staff can't change prices; the old price is kept.
        priceLkr: isOwner ? price : (existing?.priceLkr ?? 0),
        tags: [...(form.vegetarian ? (["veg"] as const) : []), ...(form.vegan ? (["vegan"] as const) : [])],
        spice: form.spice,
        allergens: [
          ...keepAllergens,
          ...(form.nuts ? ["nuts"] : []),
          ...(form.seafood ? [existing?.allergens.find((a) => seafoodAllergens.includes(a)) ?? "shellfish"] : []),
        ],
        soldOut: existing?.soldOut ?? false,
        signature: existing?.signature,
        order: existing?.order ?? Math.max(0, ...s.dishes.map((d) => d.order)) + 1,
        palette: existing?.palette ?? newPalette,
        kind: existing?.kind ?? (form.category === "drinks" ? "cup" : undefined),
        ...(photoUrl ? { photoUrl } : {}),
      };
      await saveDish(dish);
      setSaved(true);
      toast(t("toastSaved", { name: form.name.trim() }));
      router.push("/owner/menu");
    } catch {
      setSaving(false);
      setSaveError(t("errSave"));
    }
  };

  const remove = async () => {
    if (!existing) return;
    const copy = existing;
    await deleteDish(copy.id);
    setSaved(true);
    toast(t("toastRemoved", { name: localized(copy.name, locale) }), { undo: () => saveDish(copy) });
    router.push("/owner/menu");
  };

  const previewDish: Dish = {
    ...(existing ?? {
      id: "new",
      category: form.category,
      name: { en: "" },
      description: { en: "" },
      priceLkr: 0,
      tags: [],
      spice: 0,
      allergens: [],
      soldOut: false,
      order: 0,
      palette: newPalette,
    }),
    photoUrl: previewUrl || form.photoUrl || undefined,
    kind: existing?.kind ?? (form.category === "drinks" ? "cup" : undefined),
  };
  const spiceLabels = ["spice0", "spice1", "spice2", "spice3"] as const;
  const toggles: { key: "vegetarian" | "vegan" | "nuts" | "seafood" }[] = [
    { key: "vegetarian" },
    { key: "vegan" },
    { key: "nuts" },
    { key: "seafood" },
  ];

  return (
    <>
      <Link
        href="/owner/menu"
        className="mb-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-tea"
      >
        <IconArrowLeft size={18} aria-hidden />
        {t("back")}
      </Link>
      <PageHeader title={existing ? t("editTitle") : t("addTitle")} text={t("text")} />

      <form ref={formRef} onSubmit={submit} noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <Label className="mt-0">{t("photo")}</Label>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-tea-soft">
              <DishPhoto dish={previewDish} className="size-full" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {/* `capture` opens the camera on phones; the second button opens the gallery or files. */}
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-tea px-4 font-semibold text-tea focus-within:outline-3 focus-within:outline-turmeric hover:bg-tea-soft">
                <IconCamera size={18} aria-hidden />
                {t("takePhoto")}
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line px-4 font-semibold text-tea focus-within:outline-3 focus-within:outline-turmeric hover:bg-tea-soft">
                <IconPhoto size={18} aria-hidden />
                {t("choosePhoto")}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
              </label>
            </div>
            <p className="mt-2 text-sm text-muted">{t("photoNote")}</p>
            <ErrorText>{errors.photo}</ErrorText>
          </Card>

          <Card>
            <Field label={t("name")} error={errors.name}>
              {(p) => (
                <TextInput
                  {...p}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder={t("namePlaceholder")}
                  autoComplete="off"
                  enterKeyHint="next"
                />
              )}
            </Field>
            <Field label={t("price")} error={errors.price}>
              {(p) => (
                <TextInput
                  {...p}
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder={t("pricePlaceholder")}
                  disabled={!isOwner}
                />
              )}
            </Field>
            {!isOwner && (
              <p className="mt-2 flex items-center gap-2.5 rounded-xl bg-sand px-3.5 py-2.5 text-sm text-sand-ink">
                <IconLock size={18} aria-hidden className="shrink-0" />
                {t("ownerOnlyPrice")}
              </p>
            )}
            <Field label={t("category")}>
              {(p) => (
                <SelectInput {...p} value={form.category} onChange={(e) => set("category", e.target.value as CategoryId)}>
                  {categoryIds.map((c) => (
                    <option key={c} value={c}>
                      {tc(c)}
                    </option>
                  ))}
                </SelectInput>
              )}
            </Field>
          </Card>
        </div>

        <Card className="mt-4">
          <Field label={t("description")}>
            {(p) => (
              <TextArea
                {...p}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder={t("descriptionPlaceholder")}
              />
            )}
          </Field>
          <p className="mt-4 mb-1.5 text-[15px] font-semibold" id="labels-heading">
            {t("labels")}
          </p>
          <ChipRow role="group" aria-labelledby="labels-heading" className="mx-0 px-0 md:flex-wrap">
            {toggles.map(({ key }) => (
              <Chip key={key} active={form[key]} onClick={() => set(key, !form[key])}>
                {t(key)}
              </Chip>
            ))}
          </ChipRow>
          <p className="mt-4 mb-1.5 text-[15px] font-semibold" id="spice-heading">
            {t("spice")}
          </p>
          <ChipRow role="radiogroup" aria-labelledby="spice-heading" className="mx-0 px-0">
            {spiceLabels.map((label, i) => (
              <Chip key={label} role="radio" aria-checked={form.spice === i} aria-pressed={undefined} active={form.spice === i} onClick={() => set("spice", i as Spice)}>
                {t(label)}
              </Chip>
            ))}
          </ChipRow>
          <Banner tone="ok" icon={<IconLanguage size={20} aria-hidden />} className="mt-5 mb-0">
            {t("translations")}
          </Banner>
        </Card>

        {guard.pending && (
          <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-honey px-4 py-3 text-honey-ink">
            <p>
              <b>{t("unsavedTitle")}.</b> {t("unsavedText")}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="min-h-11" onClick={guard.stay} type="button">
                {t("keepEditing")}
              </Button>
              <Button size="sm" variant="dark" className="min-h-11" onClick={guard.leave} type="button">
                {t("leave")}
              </Button>
            </div>
          </div>
        )}

        {/* Sticky save bar: sits above the phone tabs and at the bottom of the screen on desktop. */}
        <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 -mx-4 mt-6 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8 lg:bottom-0 lg:-mx-11 lg:px-11">
          <div aria-live="polite">
            <ErrorText>{saveError}</ErrorText>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            {existing && isOwner && (
              <Button type="button" variant="outline" className="border-clay text-clay hover:bg-clay-soft max-sm:w-full sm:mr-auto" onClick={remove}>
                {t("remove")}
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => guard.guardedNavigate("/owner/menu")} className="max-sm:flex-1">
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={saving} className="max-sm:flex-1">
              <IconCheck size={20} aria-hidden />
              {saving ? t("saving") : t("save")}
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
