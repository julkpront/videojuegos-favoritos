// Pequeño cartucho dibujado con SVG: es el logotipo de la web
export default function CartridgeIcon() {
  return (
    <svg className="cartridge-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M10 6h34l10 10v42H10z" fill="#d9d2bf" />
      <rect x="16" y="12" width="24" height="5" fill="#b9b19a" />
      <rect x="16" y="22" width="32" height="22" rx="2" fill="#15131f" />
      <rect x="20" y="26" width="24" height="14" fill="#ff5c47" />
      <rect x="26" y="30" width="12" height="6" fill="#ffc533" />
      <rect x="14" y="52" width="36" height="6" fill="#2a2538" />
      <path d="M16 52v6M22 52v6M28 52v6M34 52v6M40 52v6M46 52v6" stroke="#c9a93f" strokeWidth="3" />
    </svg>
  );
}
