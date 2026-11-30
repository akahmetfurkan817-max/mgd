"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2, UserPlus, Users } from "lucide-react";
import { Card, Field, IDLE, PageHeader, SaveStatus, type SaveState } from "@/components/admin/ui";
import ImagePickerField from "@/components/admin/ImagePickerField";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import { useLeaders, usePresident } from "@/hooks/useSiteData";
import { deleteItem, saveSection } from "@/lib/adminApi";
import type { Leader, LeaderDeputy, President } from "@/types";

const emptyLeader = (): Leader => ({
  id: "",
  name: "",
  title: "",
  photo: "",
  bio: "",
  group: "divan",
});

function BoardManager({
  initialPresident,
  initialLeaders,
}: {
  initialPresident: President;
  initialLeaders: Leader[];
}) {
  const [president, setPresident] = useState<President>(initialPresident);
  const [leaders, setLeaders] = useState<Leader[]>(initialLeaders);
  const [state, setState] = useState<SaveState>(IDLE);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newLeader, setNewLeader] = useState<Leader>(emptyLeader());

  const [deputiesLeaderId, setDeputiesLeaderId] = useState<string | null>(null);
  const [newDeputyName, setNewDeputyName] = useState("");
  const [newDeputyRole, setNewDeputyRole] = useState("");
  const [deputySaveState, setDeputySaveState] = useState<SaveState>(IDLE);

  const activeDeputiesLeader = deputiesLeaderId
    ? leaders.find((l) => l.id === deputiesLeaderId) || null
    : null;

  const openDeputiesModal = (leaderId: string) => {
    setDeputiesLeaderId(leaderId);
    setNewDeputyName("");
    setNewDeputyRole("");
    setDeputySaveState(IDLE);
  };

  const updateLeaderDeputies = (leaderId: string, deputies: LeaderDeputy[]) => {
    setState(IDLE);
    setDeputySaveState(IDLE);
    setLeaders((prev) => prev.map((l) => (l.id === leaderId ? { ...l, deputies } : l)));
  };

  const handleAddDeputy = () => {
    if (!activeDeputiesLeader) return;
    const name = newDeputyName.trim();
    const role = newDeputyRole.trim();
    if (!name) return;
    const current = Array.isArray(activeDeputiesLeader.deputies) ? activeDeputiesLeader.deputies : [];
    const next: LeaderDeputy[] = [
      ...current,
      { id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, role },
    ];
    updateLeaderDeputies(activeDeputiesLeader.id, next);
    setNewDeputyName("");
    setNewDeputyRole("");
  };

  const handleUpdateDeputy = (depId: string, field: "name" | "role", value: string) => {
    if (!activeDeputiesLeader) return;
    const current = Array.isArray(activeDeputiesLeader.deputies) ? activeDeputiesLeader.deputies : [];
    const next = current.map((d) => (d.id === depId ? { ...d, [field]: value } : d));
    updateLeaderDeputies(activeDeputiesLeader.id, next);
  };

  const handleDeleteDeputy = (depId: string) => {
    if (!activeDeputiesLeader) return;
    const current = Array.isArray(activeDeputiesLeader.deputies) ? activeDeputiesLeader.deputies : [];
    updateLeaderDeputies(
      activeDeputiesLeader.id,
      current.filter((d) => d.id !== depId),
    );
  };

  const handleMoveDeputy = (index: number, direction: -1 | 1) => {
    if (!activeDeputiesLeader) return;
    const current = Array.isArray(activeDeputiesLeader.deputies) ? [...activeDeputiesLeader.deputies] : [];
    const target = index + direction;
    if (target < 0 || target >= current.length) return;
    [current[index], current[target]] = [current[target], current[index]];
    updateLeaderDeputies(activeDeputiesLeader.id, current);
  };

  const handleSaveDeputies = async () => {
    if (!activeDeputiesLeader) return;
    setDeputySaveState({ status: "saving" });
    const cleanedDeputies = (activeDeputiesLeader.deputies || [])
      .map((d) => ({ ...d, name: d.name.trim(), role: d.role.trim() }))
      .filter((d) => Boolean(d.name));
    const updatedLeader: Leader = { ...activeDeputiesLeader, deputies: cleanedDeputies };
    setLeaders((prev) => prev.map((l) => (l.id === updatedLeader.id ? updatedLeader : l)));

    const res = await saveSection("board", { leader: updatedLeader });
    if (res.ok) {
      setDeputySaveState({ status: "saved" });
      setTimeout(() => setDeputySaveState(IDLE), 2500);
    } else {
      setDeputySaveState({ status: "error", message: res.error || "Kaydedilirken hata oluştu." });
    }
  };

  const patch = (id: string, p: Partial<Leader>) => {
    setState(IDLE);
    setLeaders((prev) => prev.map((l) => (l.id === id ? { ...l, ...p } : l)));
  };

  const handleAddNewLeader = async () => {
    if (!newLeader.name.trim() || !newLeader.title.trim()) return;

    const created: Leader = {
      ...newLeader,
      id: `lead-${Date.now()}`,
    };

    const updatedList = [created, ...leaders];
    setLeaders(updatedList);
    setIsAddOpen(false);
    setNewLeader(emptyLeader());

    setState({ status: "saving" });
    const res = await saveSection("board", { leader: created });
    if (res.ok) {
      setState({ status: "saved" });
      setTimeout(() => setState(IDLE), 2500);
    } else {
      setState({ status: "error", message: res.error || "Eklenirken hata oluştu." });
    }
  };

  const handleDeleteLeader = async (id: string, name: string) => {
    if (!window.confirm(`${name} isimli yöneticiyi kadrodan çıkarmak istediğinize emin misiniz?`)) return;

    const updatedList = leaders.filter((l) => l.id !== id);
    setLeaders(updatedList);

    setState({ status: "saving" });
    const res = await deleteItem("board", id);
    if (res.ok) {
      setState({ status: "saved" });
      setTimeout(() => setState(IDLE), 2500);
    } else {
      setState({ status: "error", message: res.error || "Silme başarısız." });
    }
  };

  const handleSaveAll = async () => {
    setState({ status: "saving" });
    const res = await saveSection("board", { president, leaders });
    if (res.ok) {
      setState({ status: "saved" });
      setTimeout(() => setState(IDLE), 2500);
    } else {
      setState({ status: "error", message: res.error || "Hata oluştu." });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-primary-dark">
            Başkanlık Divanı ({leaders.length} Üye)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Genel Başkan ve Başkanlık Divanı üyelerini, fotoğraflarını, görevlerini ve özgeçmişlerini yönetin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="btn-primary text-xs px-4 py-2"
          >
            <UserPlus size={15} /> Yeni Yönetici Ekle
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={state.status === "saving"}
            className="btn-outline text-xs px-4 py-2"
          >
            <Save size={15} /> {state.status === "saving" ? "Kaydediliyor..." : "Tümünü Kaydet"}
          </button>
        </div>
      </div>

      <SaveStatus state={state} />

      {/* GENEL BAŞKAN */}
      <Card>
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
          <Avatar name={president.name} src={president.photo} size={52} rounded="lg" />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
              Genel Başkanlık Makamı
            </span>
            <h3 className="text-base font-bold text-ink">{president.name}</h3>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Genel Başkan Adı Soyadı"
            value={president.name}
            onChange={(v) => setPresident({ ...president, name: v })}
          />
          <Field
            label="Unvan / Görev"
            value={president.title}
            onChange={(v) => setPresident({ ...president, title: v })}
          />
          <div className="sm:col-span-2">
            <ImagePickerField
              label="Genel Başkan Fotoğrafı"
              recommendedSize="800 × 1000 px (Dikey Portre 4:5)"
              value={president.photo}
              onChange={(url) => setPresident({ ...president, photo: url })}
            />
          </div>
          <Field
            label="Resmî E-Posta"
            value={president.email || ""}
            onChange={(v) => setPresident({ ...president, email: v })}
          />
          <Field
            label="X (Twitter) URL"
            value={president.xUrl || ""}
            onChange={(v) => setPresident({ ...president, xUrl: v })}
          />
          <div className="sm:col-span-2">
            <Field
              label="Instagram URL"
              value={president.instagramUrl || ""}
              onChange={(v) => setPresident({ ...president, instagramUrl: v })}
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              label="Genel Başkanın Mesajı"
              multiline
              value={president.message}
              onChange={(v) => setPresident({ ...president, message: v })}
            />
          </div>
          <div className="sm:col-span-2">
            <Field
              label="Özgeçmiş & Biyografi (Her paragrafı yeni satıra yazabilirsiniz)"
              multiline
              value={president.bio}
              onChange={(v) => setPresident({ ...president, bio: v })}
            />
          </div>
        </div>
      </Card>

      {/* BAŞKANLIK DİVANI ÜYELERİ */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
          <h3 className="font-bold text-primary-dark text-lg flex items-center gap-2">
            <Users size={18} className="text-gold" /> Başkanlık Divanı Üyeleri ({leaders.length})
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {leaders.map((l) => (
            <div
              key={l.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <Avatar name={l.name} src={l.photo} size={44} rounded="lg" />
                  <div>
                    <h4 className="font-bold text-sm text-ink">{l.name || "İsimsiz"}</h4>
                    <span className="text-[11px] font-semibold text-gold">{l.title || "Başkanlık Divanı"}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteLeader(l.id, l.name)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                  title="Kişiyi Sil"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <Field label="Ad Soyad" value={l.name} onChange={(v) => patch(l.id, { name: v })} />
              <Field label="Görev / Unvan" value={l.title} onChange={(v) => patch(l.id, { title: v })} />
              <ImagePickerField
                label="Yönetici Fotoğrafı"
                recommendedSize="800 × 1000 px (Dikey Portre 4:5)"
                value={l.photo}
                onChange={(url) => patch(l.id, { photo: url })}
              />
              <Field
                label="Özgeçmiş / Biyografi"
                multiline
                value={l.bio}
                onChange={(v) => patch(l.id, { bio: v })}
              />

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  Başkan Yardımcıları:{" "}
                  <strong className="text-primary-dark">{l.deputies?.length || 0} kişi</strong>
                </span>
                <button
                  type="button"
                  onClick={() => openDeputiesModal(l.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary-dark hover:bg-primary hover:text-white transition"
                >
                  <Users size={14} />
                  <span>Yardımcıları Yönet</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={handleSaveAll}
          disabled={state.status === "saving"}
          className="btn-primary"
        >
          <Save size={16} /> {state.status === "saving" ? "Kaydediliyor..." : "Tüm Yönetim Kurulunu Kaydet"}
        </button>
      </div>

      {/* YENİ YÖNETİCİ EKLEME MODALI */}
      <Modal open={isAddOpen} onClose={() => setIsAddOpen(false)} title="Yeni Başkanlık Divanı Üyesi Ekle">
        <div className="space-y-4 pt-2">
          <Field
            label="Ad Soyad *"
            value={newLeader.name}
            onChange={(v) => setNewLeader({ ...newLeader, name: v })}
          />
          <Field
            label="Görev / Unvan *"
            value={newLeader.title}
            onChange={(v) => setNewLeader({ ...newLeader, title: v })}
          />
          <ImagePickerField
            label="Fotoğraf"
            recommendedSize="800 × 1000 px (Dikey Portre 4:5)"
            value={newLeader.photo}
            onChange={(url) => setNewLeader({ ...newLeader, photo: url })}
          />
          <Field
            label="Özgeçmiş & Biyografi"
            multiline
            value={newLeader.bio}
            onChange={(v) => setNewLeader({ ...newLeader, bio: v })}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setIsAddOpen(false)} className="btn-outline text-xs">
              Vazgeç
            </button>
            <button type="button" onClick={handleAddNewLeader} className="btn-primary text-xs">
              <Plus size={15} /> Divana Ekle
            </button>
          </div>
        </div>
      </Modal>

      {/* BAŞKAN YARDIMCILARI YÖNETİM MODALI */}
      <Modal
        open={Boolean(activeDeputiesLeader)}
        onClose={() => setDeputiesLeaderId(null)}
        title={
          activeDeputiesLeader
            ? `${activeDeputiesLeader.name} — Başkan Yardımcıları`
            : "Başkan Yardımcıları"
        }
      >
        {activeDeputiesLeader && (
          <div className="space-y-4 pt-1">
            <p className="text-xs text-slate-500">
              <strong className="text-primary-dark">{activeDeputiesLeader.title}</strong> kartındaki
              &ldquo;Başkan Yardımcıları&rdquo; butonuna basıldığında görünecek isim, soyisim ve görevleri buradan hızlıca ekleyip güncelleyebilirsiniz.
            </p>

            <SaveStatus state={deputySaveState} />

            {/* Hızlı Ekleme Formu */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Yeni Başkan Yardımcısı Ekle
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Ad Soyad"
                  value={newDeputyName}
                  onChange={(e) => setNewDeputyName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddDeputy();
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-primary"
                />
                <input
                  type="text"
                  placeholder="Görevi (örn. İl Müfettişi)"
                  value={newDeputyRole}
                  onChange={(e) => setNewDeputyRole(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddDeputy();
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-ink outline-none focus:border-primary"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddDeputy}
                  disabled={!newDeputyName.trim()}
                  className="btn-primary text-xs px-3.5 py-1.5 disabled:opacity-50"
                >
                  <Plus size={14} /> Listeye Ekle
                </button>
              </div>
            </div>

            {/* Mevcut Yardımcılar Listesi */}
            <div className="space-y-2 max-h-[42vh] overflow-y-auto pr-1">
              {(activeDeputiesLeader.deputies || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                  Henüz başkan yardımcısı eklenmemiş.
                </div>
              ) : (
                (activeDeputiesLeader.deputies || []).map((dep, idx) => (
                  <div
                    key={dep.id}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2"
                  >
                    <div className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => handleMoveDeputy(idx, -1)}
                        disabled={idx === 0}
                        title="Yukarı Taşı"
                        className="p-0.5 text-slate-400 hover:text-primary disabled:opacity-25"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDeputy(idx, 1)}
                        disabled={idx === (activeDeputiesLeader.deputies || []).length - 1}
                        title="Aşağı Taşı"
                        className="p-0.5 text-slate-400 hover:text-primary disabled:opacity-25"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>

                    <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={dep.name}
                        onChange={(e) => handleUpdateDeputy(dep.id, "name", e.target.value)}
                        placeholder="Ad Soyad"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-ink outline-none focus:border-primary"
                      />
                      <input
                        type="text"
                        value={dep.role}
                        onChange={(e) => handleUpdateDeputy(dep.id, "role", e.target.value)}
                        placeholder="Görev"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-primary"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteDeputy(dep.id)}
                      title="Sil"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Toplam <strong>{activeDeputiesLeader.deputies?.length || 0}</strong> yardımcı
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeputiesLeaderId(null)}
                  className="btn-outline text-xs"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={handleSaveDeputies}
                  disabled={deputySaveState.status === "saving"}
                  className="btn-primary text-xs"
                >
                  <Save size={14} />
                  {deputySaveState.status === "saving" ? "Kaydediliyor..." : "Kaydet ve Yayınla"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function BoardEditor() {
  const pres = usePresident();
  const lead = useLeaders();

  return (
    <div>
      <PageHeader
        title="Başkanlık Divanı Yönetimi"
        description="Genel Başkan mesajını, fotoğrafını, biyografisini ve Başkanlık Divanı üyelerini yönetin."
      />
      <BoardManager
        key={`${pres.live}-${lead.live}`}
        initialPresident={pres.data}
        initialLeaders={lead.data}
      />
    </div>
  );
}
