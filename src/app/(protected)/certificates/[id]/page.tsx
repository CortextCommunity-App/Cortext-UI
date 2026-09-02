import { notFound } from "next/navigation";

type CertificatePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CertificatePage({ params }: CertificatePageProps) {
  await params;
  notFound();
}
