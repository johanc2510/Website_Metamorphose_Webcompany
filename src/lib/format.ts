import { getCollection } from 'astro:content';

const dateFmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatDate = (d: Date) => dateFmt.format(d);

export const readingTime = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 210));

const isPublished = ({ data }: { data: { draft?: boolean } }) => import.meta.env.DEV || !data.draft;

export async function getServicos() {
  return (await getCollection('servicos')).sort((a, b) => a.data.order - b.data.order);
}

export async function getProjetos() {
  return (await getCollection('projetos', isPublished)).sort(
    (a, b) => a.data.order - b.data.order || b.data.year - a.data.year,
  );
}

export async function getConteudos() {
  return (await getCollection('conteudos', isPublished)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const pad = (n: number) => String(n).padStart(2, '0');
