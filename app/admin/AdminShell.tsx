// Estilos base del panel. globals.css pinta el <body> oscuro y centrado a 430px
// (es el de las invitaciones): aquí se recupera un fondo claro y el ancho
// completo sin tocar el CSS global.

export const ADMIN_FONT =
  "'DM Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const ADMIN = {
  bg: "#f4f5f7",
  card: "#ffffff",
  ink: "#1f2328",
  muted: "#5b6470",
  border: "#d9dde3",
  accent: "#1f3a2e",
  accentHover: "#2b4f3f",
  error: "#b42318",
  errorBg: "#fef3f2",
};

export const NEGOCIO = "Invitaciones Digitales";

export function AdminBodyStyle() {
  return (
    <style>{`body{background:${ADMIN.bg};display:block;font-family:${ADMIN_FONT};color:${ADMIN.ink};}`}</style>
  );
}
