import ContentProtection from "@/app/components/shared/ContentProtection";

// Cubre /conejito y sus clientes con la protección de contenido, y carga las
// fuentes del diseño (Patrick Hand para el contador y el título del modal,
// Quicksand para botones y textos). El catálogo (/) queda fuera a propósito.
export default function ConejitoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=Quicksand:wght@500;600;700&display=swap"
        precedence="default"
      />
      <ContentProtection />
      {children}
    </>
  );
}
