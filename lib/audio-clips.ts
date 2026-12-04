// 음성을 미리 메모리에 받아 두면 클릭 즉시 재생된다.
const ready = new Map<string, string>();
const pending = new Set<string>();

export function preloadClip(src: string) {
  if (ready.has(src) || pending.has(src)) return;
  pending.add(src);
  void fetch(src)
    .then(async response => {
      if (response.status === 200) ready.set(src, URL.createObjectURL(await response.blob()));
    })
    .catch(() => {})
    .finally(() => pending.delete(src));
}

export function clipUrl(src: string) {
  return ready.get(src) ?? src;
}
