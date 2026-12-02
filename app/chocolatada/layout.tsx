import ContentProtection from "@/app/components/shared/ContentProtection";

// Cubre /chocolatada y todas sus subrutas (clientes) con la protección de
// contenido. El catálogo (/) queda fuera a propósito.
export default function ChocolatadaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ContentProtection />
      {children}
    </>
  );
}
