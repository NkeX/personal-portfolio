"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { saveProject } from "@/app/admin/(protected)/works/actions";
import { makeSlug } from "@/lib/admin/slug";
import { adminAssetUrl, maxProjectAssetBytes, projectAssetTypes, readGallery } from "@/lib/projects/assets";
import type { Database } from "@/lib/supabase/database.types";
import { AdminForm } from "./admin-form";
import { Panel, Publication } from "./dashboard";
import { Field, RevisionFields } from "./fields";
import { readPageText, SectionEditor, sectionNumber } from "./section-editor";
import styles from "./dashboard.module.css";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type LocalFile = { key: string; url: string; file: File };
type GalleryEntry = ({ kind: "existing"; key: string; url: string } | ({ kind: "new" } & LocalFile)) & { alt: string };

export function ProjectEditor({ project, base }: { project?: ProjectRow; base: string }) {
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [manualSlug, setManualSlug] = useState(Boolean(project));
  const [keepCover, setKeepCover] = useState(Boolean(project?.cover_image));
  const [cover, setCover] = useState<LocalFile | null>(null);
  const [gallery, setGallery] = useState<GalleryEntry[]>(() => readGallery(project?.gallery ?? []).map(({ path, alt }) => ({
    kind: "existing", key: path, url: adminAssetUrl(base, path) ?? "", alt,
  })));
  const [text, setText] = useState(() => readPageText(project?.description ?? null, readGallery(project?.gallery ?? [])));
  const [error, setError] = useState("");
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const current = urls.current;
    return () => { for (const url of current) URL.revokeObjectURL(url); };
  }, []);

  function release(url: string) {
    if (urls.current.delete(url)) URL.revokeObjectURL(url);
  }

  function addFiles(files: FileList | File[], area: "cover" | "gallery") {
    const chosen = Array.from(files);
    if (!chosen.length) return;
    if (chosen.some((file) => !projectAssetTypes.has(file.type) || file.size === 0 || file.size > maxProjectAssetBytes)) {
      setError("Выберите непустые JPEG, PNG, WebP или AVIF размером до 5 МиБ каждый.");
      return;
    }
    setError("");
    function preview(file: File): LocalFile {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      return { file, url, key: crypto.randomUUID() };
    }
    if (area === "cover") {
      if (cover) release(cover.url);
      setCover(preview(chosen[0]));
    } else {
      const additions = chosen.map((file): GalleryEntry => ({ ...preview(file), kind: "new", alt: "" }));
      setGallery((current) => [...current, ...additions]);
    }
  }

  function drop(event: DragEvent, area: "cover" | "gallery") {
    event.preventDefault();
    addFiles(event.dataTransfer.files, area);
  }

  function move(index: number, offset: number) {
    const reordered = [...gallery];
    [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
    setGallery(reordered);
  }

  function attach(data: FormData) {
    if (cover) data.set(`file-${cover.key}`, cover.file);
    for (const entry of gallery) if (entry.kind === "new") data.set(`file-${entry.key}`, entry.file);
    if (!data.has("intent")) data.set("intent", "save");
  }

  const coverUrl = cover?.url ?? (keepCover ? adminAssetUrl(base, project?.cover_image ?? null) : null);

  return <AdminForm action={saveProject} prepare={attach}>
    <RevisionFields id={project?.id} version={project?.updated_at} />
    <input type="hidden" name="freshCover" value={cover?.key ?? ""} readOnly />
    <input type="hidden" name="keepCover" value={keepCover ? "yes" : "no"} readOnly />
    <input type="hidden" name="gallery" value={JSON.stringify(gallery.map(({ kind, key, alt }) => ({ kind, key, alt, section: sectionNumber(text, key) })))} readOnly />
    <div className={styles.two}>
      <div>
        <Panel title="Основная информация">
          <Field label="Название"><input name="title" value={title} required minLength={2} maxLength={100}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!manualSlug) setSlug(makeSlug(event.target.value));
            }} /></Field>
          <Field label="Slug"><input name="slug" value={slug} required maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            onChange={(event) => { setManualSlug(true); setSlug(event.target.value); }} /></Field>
          {!project && manualSlug && <button className={`${styles.secondary} mb-4`} type="button" onClick={() => {
            setManualSlug(false);
            setSlug(makeSlug(title));
          }}>Сгенерировать из названия</button>}
          {project && slug !== project.slug && <p className={`${styles.draft} mb-4`} role="status">После сохранения прежний публичный адрес перестанет работать.</p>}
          <Field label="Категория"><input name="category" defaultValue={project?.category ?? ""} maxLength={80} /></Field>
          <Field label="Краткое описание"><textarea name="short_description" required minLength={10} maxLength={240} defaultValue={project?.short_description} /></Field>
          <Field label="Заголовок SEO"><input name="seo_title" maxLength={100} defaultValue={project?.seo_title ?? ""} /></Field>
          <Field label="Описание SEO"><textarea name="seo_description" maxLength={240} defaultValue={project?.seo_description ?? ""} /></Field>
          <Field label="Внешняя ссылка"><input name="project_url" type="url" defaultValue={project?.project_url ?? ""} /></Field>
          <Field label="Трейлер, ссылка на YouTube"><input name="trailer_url" type="url" placeholder="https://youtu.be/…" defaultValue={project?.trailer_url ?? ""} /></Field>
          <Field label="Технологии, по одной на строку"><textarea name="technologies" defaultValue={project?.technologies.join("\n")} maxLength={4000} /></Field>
          <label><input name="is_featured" type="checkbox" defaultChecked={project?.is_featured} /> Избранная работа</label>
        </Panel>
        <SectionEditor text={text} onChange={setText} frames={gallery} />
      </div>
      <div>
        <Panel title="Обложка">
          <label className={styles.upload} onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, "cover")}>
            Загрузить или перетащить обложку
            <input aria-label="Файл обложки" type="file" accept={[...projectAssetTypes].join(",")} className="sr-only"
              onChange={(event) => {
                if (event.currentTarget.files) addFiles(event.currentTarget.files, "cover");
                event.currentTarget.value = "";
              }} />
          </label>
          {coverUrl && <div>
            <div className={styles.mediaImage}><Image src={coverUrl} alt="Предпросмотр обложки" fill unoptimized /></div>
            <button type="button" data-edit className={styles.secondary} onClick={() => {
              if (cover) release(cover.url);
              setCover(null);
              setKeepCover(false);
            }}>Убрать обложку</button>
          </div>}
        </Panel>
        <Panel title="Галерея">
          <label className={styles.upload} onDragOver={(event) => event.preventDefault()} onDrop={(event) => drop(event, "gallery")}>
            Добавить или перетащить изображения
            <input aria-label="Файлы галереи" type="file" accept={[...projectAssetTypes].join(",")} className="sr-only" multiple
              onChange={(event) => {
                if (event.currentTarget.files) addFiles(event.currentTarget.files, "gallery");
                event.currentTarget.value = "";
              }} />
          </label>
          <p className={styles.muted}>До 5 МиБ на файл. Порядок меняют кнопки со стрелками. У закреплённой работы первое изображение становится фоном первого экрана.</p>
          {gallery.map((image, index) => <div key={image.key} className={`${styles.galleryPreview} ${styles.divided}`}>
            <span className={styles.thumb}><Image src={image.url} alt="" fill unoptimized /></span>
            <Field label={`Альтернативный текст ${index + 1}`}><input value={image.alt} maxLength={240} onChange={(event) =>
              setGallery((current) => current.map((item) => item.key === image.key ? { ...item, alt: event.target.value } : item))
            } /></Field>
            <div className={styles.actions}>
              <button data-edit type="button" className={styles.secondary} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Изображение ${index + 1} выше`}>↑</button>
              <button data-edit type="button" className={styles.secondary} disabled={index === gallery.length - 1} onClick={() => move(index, 1)} aria-label={`Изображение ${index + 1} ниже`}>↓</button>
              <button data-edit type="button" className={styles.secondary} onClick={() => {
                release(image.url);
                setGallery((current) => current.filter(({ key }) => key !== image.key));
              }}>Убрать</button>
            </div>
          </div>)}
        </Panel>
        <Panel title="Публикация">
          <Publication status={project?.status ?? "draft"} />
          {project && <div className="mt-3"><Link className={styles.secondary} prefetch={false}
            href={`${base}/works/${project.id}/preview`}>Предпросмотр</Link></div>}
          {!project && <p className={`${styles.muted} mt-2`}>Сохраните работу, чтобы открыть предпросмотр.</p>}
        </Panel>
      </div>
    </div>
    {error && <p className={styles.dangerText} role="alert">{error}</p>}
    <div className={styles.actions}>
      <button className={styles.secondary} type="submit" name="intent" value="save">
        {project ? "Сохранить изменения" : "Сохранить черновик"}
      </button>
      {project?.status !== "published" && <button className={styles.button} type="submit" name="intent" value="published">Опубликовать</button>}
    </div>
  </AdminForm>;
}
