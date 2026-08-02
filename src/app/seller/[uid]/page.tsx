export default async function SellerPage({
  params,
}: {
  params: Promise<{ uid: string }>;
}) {
  const { uid } = await params;

  return (
    <div>
      <h1>Seller Profile</h1>
      <p>Seller ID: {uid}</p>
    </div>
  );
}