import { redirect } from 'next/navigation';

/**
 * Ödevlendirme özelliği geçici olarak donduruldu; tüm istekler ana sayfaya yönlenir.
 */
export default function OdevlerPage() {
  redirect('/');
}
