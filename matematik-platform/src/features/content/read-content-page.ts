type PageResult<T> = {
  status: number;
  count: number | null;
  data: T[] | null;
  error: unknown;
};

export async function readContentPage<T>(
  query: { range: (from: number, to: number) => PromiseLike<PageResult<T>> },
  from: number,
  to: number,
) {
  const page = await query.range(from, to);
  if (from <= 0 || page.status !== 416) return page;
  // Son sayfa silinmiş olabilir. Aynı filtrelerle güncel toplamı al,
  // ilk kaydı eski sayfanın sonuna ekleme.
  const first = await query.range(0, 0);
  return { ...first, data: [] };
}
