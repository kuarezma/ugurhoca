/** `<script>` içine gömülecek JSON-LD; başlıktaki `</script>` etiketi kapatamaz. */
export const serializeJsonLd = (value: unknown): string =>
  JSON.stringify(value).replace(/</g, '\\u003c');
