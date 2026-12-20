export default async function DocumentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <h1>দলিলের বিবরণ</h1>
      <p>দলিল ID: {id}</p>
    </>
  );
}
