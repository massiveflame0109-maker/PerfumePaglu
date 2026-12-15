import { AdminProductEditorClient } from '@/components/AdminProductEditorClient';

export default async function AdminProductEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminProductEditorClient productId={id} />;
}
