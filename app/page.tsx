import Link from 'next/link';

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">CertiSign Control Plane</h1>
      <ul className="mt-4 list-disc pl-5 space-y-1">
        <li>
          <Link href="/templates" className="text-blue-600 underline">
            Templates
          </Link>
        </li>
        <li>
          <Link href="/customers" className="text-blue-600 underline">
            Customers
          </Link>
        </li>
        <li>
          <Link href="/deployments" className="text-blue-600 underline">
            Deployments
          </Link>
        </li>
      </ul>
    </main>
  );
}

