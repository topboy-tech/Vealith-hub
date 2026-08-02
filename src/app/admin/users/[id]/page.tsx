export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <h1>User ID</h1>
      <p>{id}</p>
    </div>
  );
}