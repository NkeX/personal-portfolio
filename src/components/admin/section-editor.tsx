"use client";

import Image from "next/image";
import type { Dispatch, SetStateAction } from "react";
import { maxSectionTitle, readDescription, writeDescription } from "@/lib/projects/description";
import type { ProjectGalleryImage } from "@/types/project";
import { Panel } from "./dashboard";
import { Field } from "./fields";
import styles from "./dashboard.module.css";

type Section = { id: string; title: string; text: string; frame: string };
export type PageText = { intro: string; sections: Section[] };
type Frame = { key: string; url: string; alt: string };

export function readPageText(description: string | null, gallery: ProjectGalleryImage[]): PageText {
  const { intro, sections } = readDescription(description);
  return {
    intro,
    sections: sections.map((section, index) => ({
      ...section, id: `stored-${index}`, frame: gallery.find((image) => image.section === index + 1)?.path ?? "",
    })),
  };
}

/** The number a section gets once the text is saved and read again, for the image attached to it. */
export function sectionNumber({ intro, sections }: PageText, frame: string) {
  const index = sections.findIndex((section) => section.frame === frame);
  if (index < 0) return undefined;
  return readDescription(writeDescription({ intro, sections: sections.slice(0, index) })).sections.length + 1;
}

export function SectionEditor({ text, onChange, frames }: {
  text: PageText; onChange: Dispatch<SetStateAction<PageText>>; frames: Frame[];
}) {
  const { intro, sections } = text;

  function change(id: string, values: Partial<Section>) {
    onChange((current) => ({ ...current, sections: current.sections.map((section) => {
      if (section.id === id) return { ...section, ...values };
      // An image illustrates one section only.
      return values.frame && section.frame === values.frame ? { ...section, frame: "" } : section;
    }) }));
  }

  function move(index: number, offset: number) {
    const reordered = [...sections];
    [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
    onChange({ intro, sections: reordered });
  }

  return <Panel title="Описание работы">
    <input type="hidden" name="description" value={writeDescription(text)} readOnly />
    <Field label="Вступление"><textarea rows={4} maxLength={24000} value={intro}
      onChange={(event) => onChange((current) => ({ ...current, intro: event.target.value }))} /></Field>
    <p className={styles.muted}>Раздел с кадром показывается крупно: картинка рядом с текстом. Разделы без кадра собираются ниже, в блоке «Разработка».</p>
    {sections.map(({ id, title, text: body, frame }, index) => {
      const image = frames.find(({ key }) => key === frame);
      return <div key={id} className={`${styles.divided} mt-3`}>
        <Field label={`Раздел ${index + 1}, заголовок`}><input value={title} required maxLength={maxSectionTitle} pattern=".*\S.*"
          onChange={(event) => change(id, { title: event.target.value })} /></Field>
        <Field label={`Раздел ${index + 1}, текст`}><textarea value={body} required rows={5} maxLength={24000}
          onChange={(event) => change(id, { text: event.target.value })} /></Field>
        <div className={styles.galleryPreview}>
          <span className={styles.thumb}>{image && <Image src={image.url} alt="" fill unoptimized />}</span>
          <Field label={`Раздел ${index + 1}, кадр из галереи`}><select value={image ? frame : ""}
            onChange={(event) => change(id, { frame: event.target.value })}>
            <option value="">Без кадра</option>
            {frames.map(({ key, alt }, number) => <option key={key} value={key}>{number + 1}. {alt || "Без подписи"}</option>)}
          </select></Field>
          <div className={styles.actions}>
            <button data-edit type="button" className={styles.secondary} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Раздел ${index + 1} выше`}>↑</button>
            <button data-edit type="button" className={styles.secondary} disabled={index === sections.length - 1} onClick={() => move(index, 1)} aria-label={`Раздел ${index + 1} ниже`}>↓</button>
            <button data-edit type="button" className={styles.secondary} aria-label={`Убрать раздел ${index + 1}`}
              onClick={() => onChange({ intro, sections: sections.filter((section) => section.id !== id) })}>Убрать</button>
          </div>
        </div>
      </div>;
    })}
    <button data-edit type="button" className={`${styles.secondary} mt-3`}
      onClick={() => onChange({ intro, sections: [...sections, { id: crypto.randomUUID(), title: "", text: "", frame: "" }] })}>Добавить раздел</button>
  </Panel>;
}
