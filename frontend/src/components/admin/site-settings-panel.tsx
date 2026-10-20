"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Camera, Heart, Loader2, Package, Save, Settings2, Share2, Sparkles, Trash2, Users } from "lucide-react";
import { apiForm, http, toUserError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { TagInput } from "@/components/ui/tag-input";
import { AvatarCropDialog } from "@/components/avatar-crop";
import { toast } from "@/components/providers";
import type { AdminTabId } from "@/components/admin/nav";
import { cn } from "@/lib/utils";

type SettingsMap = Record<string, string>;

type SponsorDraft = { name: string; url: string; blurb: string };
type SocialDraft = { name: string; url: string };
type ContributorDraft = { name: string; role: string; bio: string; url: string; avatar: string; contributions: string[] };

function ContributorAvatarPicker({
  value,
  name,
  onChange,
}: {
  value: string;
  name: string;
  onChange: (url: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "؟";

  const onUpload = async (blob: Blob) => {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", new File([blob], "avatar.png", { type: "image/png" }), "avatar.png");
      const { url } = await apiForm<{ url: string }>("/api/admin/contributor-avatar", form);
      onChange(url);
      setPending(null);
    } catch (e) {
      setError(toUserError(e, "خطا در آپلود"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        {value ? (
          <img
            src={value}
            alt={name}
            className="h-14 w-14 rounded-full border-2 border-border object-cover"
          />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-border bg-muted text-sm font-bold text-muted-foreground">
            {initials}
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-background/70">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className={cn(
              "flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground disabled:opacity-50",
            )}
          >
            <Camera className="h-3 w-3" />
            {value ? "تغییر" : "آپلود"}
          </button>
          {value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => onChange("")}
              className="flex items-center gap-1 rounded-md bg-destructive/10 px-2.5 py-1 text-xs font-bold text-destructive disabled:opacity-50"
            >
              <Trash2 className="h-3 w-3" />
              حذف
            </button>
          )}
        </div>
        {error && <p className="text-[11px] text-destructive">{error}</p>}
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setPending(f);
            e.target.value = "";
          }}
        />
      </div>
      <AvatarCropDialog
        file={pending}
        busy={uploading}
        error={error}
        onCancel={() => {
          if (uploading) return;
          setPending(null);
          setError(null);
        }}
        onInvalid={() => {
          setPending(null);
          setError("خواندن این عکس ممکن نشد. JPEG، PNG یا WebP را انتخاب کنید.");
        }}
        onCrop={(blob) => onUpload(blob)}
      />
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  hint,
}: {
  icon: typeof Settings2;
  title: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1 border-b border-border pb-2">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SiteSettingsPanel({
  onNavigate,
}: {
  onNavigate?: (tab: AdminTabId) => void;
}) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState<SettingsMap>({});
  const [sponsors, setSponsors] = useState<SponsorDraft[]>([]);
  const [socials, setSocials] = useState<SocialDraft[]>([]);
  const [contributors, setContributors] = useState<ContributorDraft[]>([]);
  const [busy, setBusy] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => http.get<{ settings: SettingsMap }>("/api/admin/settings"),
  });

  useEffect(() => {
    if (!data?.settings) return;
    setDraft(data.settings);
    try {
      const parsed = JSON.parse(data.settings.sponsors || "[]") as SponsorDraft[];
      setSponsors(
        Array.isArray(parsed)
          ? parsed.map((s) => ({
              name: s.name ?? "",
              url: s.url ?? "",
              blurb: s.blurb ?? "",
            }))
          : [],
      );
    } catch {
      setSponsors([]);
    }
    try {
      const parsed = JSON.parse(data.settings.social_links || "[]") as SocialDraft[];
      setSocials(Array.isArray(parsed) ? parsed.map((s) => ({ name: s.name ?? "", url: s.url ?? "" })) : []);
    } catch {
      setSocials([]);
    }
    try {
      const parsed = JSON.parse(data.settings.contributors || "[]") as Array<Record<string, unknown>>;
      setContributors(
        Array.isArray(parsed)
          ? parsed.map((c) => ({
              name: typeof c.name === "string" ? c.name : "",
              role: typeof c.role === "string" ? c.role : "",
              bio: typeof c.bio === "string" ? c.bio : "",
              url: typeof c.url === "string" ? c.url : "",
              avatar: typeof c.avatar === "string" ? c.avatar : "",
              contributions: Array.isArray(c.contributions)
                ? (c.contributions as unknown[]).filter((x): x is string => typeof x === "string")
                : [],
            }))
          : [],
      );
    } catch {
      setContributors([]);
    }
  }, [data]);

  const set = (key: string, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  const save = async () => {
    const price = Number(draft.physical_cert_price_irr);
    const days = Number(draft.physical_cert_window_days);
    if (!Number.isFinite(price) || price < 0) {
      toast.error("قیمت گواهینامه نامعتبر است");
      return;
    }
    if (!Number.isFinite(days) || days < 1 || days > 3650) {
      toast.error("مهلت گواهینامه باید بین ۱ تا ۳۶۵۰ روز باشد");
      return;
    }
    if (sponsors.length > 20) {
      toast.error("حداکثر ۲۰ اسپانسر مجاز است");
      return;
    }
    for (const s of sponsors) {
      if (!s.name.trim()) continue;
      if ([...s.name.trim()].length > 100) {
        toast.error("نام اسپانسر خیلی طولانی است");
        return;
      }
      if ([...s.blurb.trim()].length > 300) {
        toast.error("توضیح اسپانسر خیلی طولانی است");
        return;
      }
      if ([...s.url.trim()].length > 500) {
        toast.error("لینک اسپانسر خیلی طولانی است");
        return;
      }
    }
    setBusy(true);
    try {
      const settings = {
        ...draft,
        social_links: JSON.stringify(
          socials.filter((s) => s.name.trim() && s.url.trim()).map((s) => ({ name: s.name.trim(), url: s.url.trim() })),
        ),
        sponsors: JSON.stringify(
          sponsors
            .filter((s) => s.name.trim())
            .map((s) => ({
              name: s.name.trim(),
              url: s.url.trim(),
              blurb: s.blurb.trim(),
            })),
        ),
        contributors: JSON.stringify(
          contributors
            .filter((c) => c.name.trim())
            .map((c) => ({
              name: c.name.trim(),
              role: c.role.trim(),
              bio: c.bio.trim(),
              url: c.url.trim(),
              avatar: c.avatar.trim(),
              contributions: c.contributions.map((s) => s.trim()).filter(Boolean),
            })),
        ),
      };
      await http.put("/api/admin/settings", { settings });
      toast.success("تنظیمات ذخیره شد");
      qc.invalidateQueries({ queryKey: ["admin", "settings"] });
      qc.invalidateQueries({ queryKey: ["community"] });
      qc.invalidateQueries({ queryKey: ["contributors"] });
      qc.invalidateQueries({ queryKey: ["sponsors"] });
      qc.invalidateQueries({ queryKey: ["auth", "register-status"] });
    } catch (e) {
      toast.error(toUserError(e));
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">گزینه‌های قابل ذخیره</CardTitle>
          <Button size="sm" disabled={busy} onClick={() => void save()}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            ذخیره
          </Button>
        </CardHeader>
        <CardContent className="space-y-8">
          {onNavigate && (
            <section className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3">
              <p className="text-sm font-bold">ثبت‌نام و دسترسی</p>
              <p className="mt-1 text-xs text-muted-foreground">
                روشن/خاموش کردن ثبت‌نام عمومی، لینک عضویت، فهرست مجاز و فهرست سیاه در بخش جداگانه
                هستند.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => onNavigate("registration")}
              >
                رفتن به ثبت‌نام و دسترسی
              </Button>
            </section>
          )}

          <section className="space-y-3">
            <SectionHeading
              icon={Share2}
              title="شبکه‌های پرگار"
              hint="حداکثر ۸ لینک رسمی. در فوتر و زبانه شبکه‌ها دیده می‌شود."
            />
            {socials.map((s, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={s.name}
                  placeholder="نام"
                  onChange={(e) =>
                    setSocials((list) => list.map((row, idx) => (idx === i ? { ...row, name: e.target.value } : row)))
                  }
                />
                <Input
                  dir="ltr"
                  value={s.url}
                  placeholder="https://"
                  onChange={(e) =>
                    setSocials((list) => list.map((row, idx) => (idx === i ? { ...row, url: e.target.value } : row)))
                  }
                />
              </div>
            ))}
            {socials.length < 8 && (
              <Button type="button" size="sm" variant="outline" onClick={() => setSocials((list) => [...list, { name: "", url: "" }])}>
                افزودن شبکه
              </Button>
            )}
          </section>

          <section className="space-y-3">
            <SectionHeading icon={Heart} title="قلب‌ها" hint="سقف، فاصله بازگشت، و قفل در صفر." />
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                type="number"
                value={draft.hearts_max ?? "5"}
                onChange={(e) => set("hearts_max", e.target.value)}
                aria-label="سقف قلب"
              />
              <Input
                type="number"
                value={draft.hearts_regen_minutes ?? "240"}
                onChange={(e) => set("hearts_regen_minutes", e.target.value)}
                aria-label="فاصله بازگشت به دقیقه"
              />
            </div>
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>صفر قلب حساب را قفل کند</span>
              <Switch
                checked={(draft.hearts_lock_on_empty ?? "false") === "true"}
                onCheckedChange={(v) => set("hearts_lock_on_empty", v ? "true" : "false")}
                aria-label="قفل در صفر"
              />
            </label>
          </section>

          <section className="space-y-3">
            <SectionHeading
              icon={Package}
              title="گواهینامه فیزیکی"
              hint="قیمت و مهلت سفارش گواهینامه چاپی پس از اتمام دوره"
            />
            <label className="flex items-center justify-between gap-3 text-sm">
              <span>فعال باشد</span>
              <Switch
                checked={(draft.physical_cert_enabled ?? "true") === "true"}
                onCheckedChange={(v) => set("physical_cert_enabled", v ? "true" : "false")}
                aria-label="گواهینامه فیزیکی"
              />
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                type="number"
                placeholder="قیمت (ریال)"
                value={draft.physical_cert_price_irr ?? ""}
                onChange={(e) => set("physical_cert_price_irr", e.target.value)}
                dir="ltr"
              />
              <Input
                type="number"
                placeholder="مهلت (روز)"
                value={draft.physical_cert_window_days ?? ""}
                onChange={(e) => set("physical_cert_window_days", e.target.value)}
                dir="ltr"
              />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <SectionHeading
                icon={Sparkles}
                title="اسپانسرهای لندینگ"
                hint="نام، لینک و توضیح کوتاه روی صفحه اصلی"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mb-2 shrink-0"
                onClick={() => setSponsors((s) => [...s, { name: "", url: "", blurb: "" }])}
              >
                افزودن
              </Button>
            </div>
            {sponsors.length === 0 && (
              <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                هنوز اسپانسری ثبت نشده. با «افزودن» شروع کنید.
              </p>
            )}
            {sponsors.map((sp, i) => (
              <div key={i} className="space-y-2 rounded-xl border border-border p-3">
                <Input
                  placeholder="نام"
                  value={sp.name}
                  onChange={(e) =>
                    setSponsors((list) => list.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                  }
                />
                <Input
                  placeholder="https://…"
                  value={sp.url}
                  onChange={(e) =>
                    setSponsors((list) => list.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))
                  }
                  dir="ltr"
                />
                <Input
                  placeholder="توضیح کوتاه"
                  value={sp.blurb}
                  onChange={(e) =>
                    setSponsors((list) => list.map((x, j) => (j === i ? { ...x, blurb: e.target.value } : x)))
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => setSponsors((list) => list.filter((_, j) => j !== i))}
                >
                  حذف
                </Button>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <SectionHeading
                icon={Users}
                title="مشارکت‌کنندگان"
                hint="افرادی که در ساخت پرگار سهیم بوده‌اند. در زبانه جامعه نمایش داده می‌شود."
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mb-2 shrink-0"
                onClick={() =>
                  setContributors((list) => [
                    ...list,
                    { name: "", role: "", bio: "", url: "", avatar: "", contributions: [] },
                  ])
                }
              >
                افزودن
              </Button>
            </div>
            {contributors.length === 0 && (
              <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                هنوز مشارکت‌کننده‌ای ثبت نشده. با «افزودن» شروع کنید.
              </p>
            )}
            {contributors.map((c, i) => (
              <div key={i} className="space-y-3 rounded-xl border border-border p-3">
                <ContributorAvatarPicker
                  value={c.avatar}
                  name={c.name || "مشارکت‌کننده"}
                  onChange={(url) =>
                    setContributors((list) => list.map((x, j) => (j === i ? { ...x, avatar: url } : x)))
                  }
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="نام"
                    value={c.name}
                    onChange={(e) =>
                      setContributors((list) => list.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                    }
                  />
                  <Input
                    placeholder="نقش (مثال: بنیان‌گذار)"
                    value={c.role}
                    onChange={(e) =>
                      setContributors((list) => list.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))
                    }
                  />
                </div>
                <Textarea
                  placeholder="بیوگرافی کوتاه (اختیاری)"
                  value={c.bio}
                  rows={2}
                  onChange={(e) =>
                    setContributors((list) => list.map((x, j) => (j === i ? { ...x, bio: e.target.value } : x)))
                  }
                />
                <Input
                  placeholder="لینک پروفایل (اختیاری، https://…)"
                  value={c.url}
                  dir="ltr"
                  onChange={(e) =>
                    setContributors((list) => list.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))
                  }
                />
                <div className="space-y-1">
                  <p className="text-[11px] text-muted-foreground">دسته‌های مشارکت — Enter یا کاما برای افزودن</p>
                  <TagInput
                    value={c.contributions}
                    onChange={(tags) =>
                      setContributors((list) => list.map((x, j) => (j === i ? { ...x, contributions: tags } : x)))
                    }
                    placeholder="توسعه، طراحی، محتوا…"
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => setContributors((list) => list.filter((_, j) => j !== i))}
                >
                  حذف مشارکت‌کننده
                </Button>
              </div>
            ))}
          </section>

          <p className="text-[11px] text-muted-foreground">
            رمزها، دیتابیس و JWT همچنان در فایل محیط (.env) می‌مانند — اینجا فقط تنظیمات قابل‌تغییر
            روزمره است.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
