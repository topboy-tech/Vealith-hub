export default function UserPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div>
      <h1>User ID</h1>
      <p>{params.id}</p>
    </div>
  );
}