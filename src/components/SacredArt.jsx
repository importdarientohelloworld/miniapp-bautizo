import { useState } from 'react';

/**
 * Cruz litúrgica estilizada de trazo fino dorado.
 */
export function LiturgicalCross({ className = 'w-6 h-8' }) {
  return (
    <svg
      viewBox="0 0 36 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 3V45M7 16H29"
        stroke="#B8924A"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M18 3L16 6.5M18 3L20 6.5M18 45L16 41.5M18 45L20 41.5M7 16L10.5 14M7 16L10.5 18M29 16L25.5 14M29 16L25.5 18"
        stroke="#D8C292"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="18" cy="16" r="2.2" fill="#FDFBF7" stroke="#B8924A" strokeWidth="1" />
      <path
        d="M18 11.5C18.9 12.8 18.9 13.7 18 14.5C17.1 13.7 17.1 12.8 18 11.5Z"
        fill="#D8C292"
      />
    </svg>
  );
}

/**
 * Paloma del Espíritu Santo con rayos suaves de luz dorada.
 */
export function HolySpiritDove({ className = 'w-16 h-12' }) {
  return (
    <svg
      viewBox="0 0 96 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rayos celestiales */}
      <g stroke="#D8C292" strokeWidth="0.9" strokeLinecap="round" opacity="0.85">
        <path d="M48 6V16" />
        <path d="M35 10L40 19" />
        <path d="M61 10L56 19" />
        <path d="M23 19L33 25" />
        <path d="M73 19L63 25" />
        <path d="M31 53L37 46" />
        <path d="M65 53L59 46" />
        <path d="M48 56V48" />
      </g>
      {/* Silueta fina de paloma */}
      <path
        d="M48.5 34.5C45 27.5 37.5 21.5 24 22.5C28.5 26 30.5 30 30 33.5C34.5 33 38.5 34.5 41.5 37C38 39.5 34 42 29.5 43.5C35.5 44.5 41 43 45.5 39.5C48 41.8 51.5 43 56 42.5C60.5 42 64.5 39 66.5 35.5C63.5 35.8 60.5 35 58 33.5C63.5 31 69 27.5 73 21.5C63.5 23 55.5 27.5 51.5 32.5C50.6 31.3 49.5 30.8 48.3 31.2C47.7 31.4 47.2 31.9 47 32.6L44.8 33.4L47.3 34.1C47.6 34.5 48 34.7 48.5 34.5Z"
        fill="#FFFFFF"
        stroke="#B8924A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Detalles de alas */}
      <path
        d="M32 27.5C37 28 41.5 30.5 44.5 34M64 27C59.5 28 55.5 30.5 52.5 33.5"
        stroke="#D8C292"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Concha bautismal con gotas de agua bendita.
 */
export function BaptismalShell({ className = 'w-12 h-12' }) {
  return (
    <svg
      viewBox="0 0 64 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 10C18.5 10 9.5 19.2 11.5 29.8C12.7 36.2 17.8 40 24.5 41.2L27.5 44.5H36.5L39.5 41.2C46.2 40 51.3 36.2 52.5 29.8C54.5 19.2 45.5 10 32 10Z"
        fill="#FFFFFF"
        stroke="#B8924A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Estrías de la concha */}
      <g stroke="#D8C292" strokeWidth="1" strokeLinecap="round">
        <path d="M32 42V13" />
        <path d="M29.5 41.5L21 15.5" />
        <path d="M34.5 41.5L43 15.5" />
        <path d="M26.5 40.5L14.5 22.5" />
        <path d="M37.5 40.5L49.5 22.5" />
      </g>
      {/* Tres gotas de agua */}
      <path
        d="M23.5 49.5C23.5 49.5 21 52.2 21 53.7C21 55.1 22.1 56.2 23.5 56.2C24.9 56.2 26 55.1 26 53.7C26 52.2 23.5 49.5 23.5 49.5Z"
        stroke="#B8924A"
        strokeWidth="1.05"
        fill="#FDFBF7"
      />
      <path
        d="M32 48C32 48 29.3 51.2 29.3 53C29.3 54.6 30.5 55.8 32 55.8C33.5 55.8 34.7 54.6 34.7 53C34.7 51.2 32 48 32 48Z"
        stroke="#B8924A"
        strokeWidth="1.05"
        fill="#FDFBF7"
      />
      <path
        d="M40.5 49.5C40.5 49.5 38 52.2 38 53.7C38 55.1 39.1 56.2 40.5 56.2C41.9 56.2 43 55.1 43 53.7C43 52.2 40.5 49.5 40.5 49.5Z"
        stroke="#B8924A"
        strokeWidth="1.05"
        fill="#FDFBF7"
      />
    </svg>
  );
}

/**
 * Separador ornamental de ramas de olivo y azucenas alrededor de una pequeña cruz.
 */
export function OliveLilyDivider({ className = 'w-full max-w-[260px] h-7 mx-auto' }) {
  return (
    <svg
      viewBox="0 0 280 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rama izquierda */}
      <path d="M18 16C58 16 86 16 118 16" stroke="#D8C292" strokeWidth="1" strokeLinecap="round" />
      <path d="M52 16C48 11 42 10 38 11C42 14 47 15.5 52 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M52 16C48 21 42 22 38 21C42 18 47 16.5 52 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M78 16C74 10.5 68 9.5 64 10.5C68 14 73 15.5 78 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M78 16C74 21.5 68 22.5 64 21.5C68 18 73 16.5 78 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M104 16C101 12 97 11 93.5 11.8C96.5 14.5 100 15.6 104 16Z" stroke="#B8924A" strokeWidth="0.9" fill="#FDFBF7" />
      <path d="M104 16C101 20 97 21 93.5 20.2C96.5 17.5 100 16.4 104 16Z" stroke="#B8924A" strokeWidth="0.9" fill="#FDFBF7" />

      {/* Motivo central: cruz + azucena geométrica */}
      <path d="M140 6V26M131 16H149" stroke="#B8924A" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="140" cy="16" r="2.2" fill="#FFFFFF" stroke="#8F6D2E" strokeWidth="1" />
      <circle cx="126" cy="16" r="1.4" fill="#D8C292" />
      <circle cx="154" cy="16" r="1.4" fill="#D8C292" />

      {/* Rama derecha */}
      <path d="M162 16C194 16 222 16 262 16" stroke="#D8C292" strokeWidth="1" strokeLinecap="round" />
      <path d="M176 16C179 12 183 11 186.5 11.8C183.5 14.5 180 15.6 176 16Z" stroke="#B8924A" strokeWidth="0.9" fill="#FDFBF7" />
      <path d="M176 16C179 20 183 21 186.5 20.2C183.5 17.5 180 16.4 176 16Z" stroke="#B8924A" strokeWidth="0.9" fill="#FDFBF7" />
      <path d="M202 16C206 10.5 212 9.5 216 10.5C212 14 207 15.5 202 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M202 16C206 21.5 212 22.5 216 21.5C212 18 207 16.5 202 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M228 16C232 11 238 10 242 11C238 14 233 15.5 228 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
      <path d="M228 16C232 21 238 22 242 21C238 18 233 16.5 228 16Z" stroke="#B8924A" strokeWidth="0.95" fill="#FDFBF7" />
    </svg>
  );
}

/**
 * Sello dorado para la portada de invitación.
 */
export function WaxSealEmblem({ className = 'w-16 h-16' }) {
  return (
    <div
      className={`relative flex items-center justify-center rounded-full bg-gradient-to-br from-[#D8C292] via-[#B8924A] to-[#8F6D2E] shadow-[0_8px_20px_-6px_rgba(143,109,46,0.55)] ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-[4px] rounded-full border border-[#FDFBF7]/75" />
      <div className="absolute inset-[8px] rounded-full border border-dashed border-[#FDFBF7]/45" />
      <svg viewBox="0 0 36 36" fill="none" className="w-7 h-7">
        <path
          d="M18 7V29M11 15H25"
          stroke="#FDFBF7"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="15" r="2.2" fill="#B8924A" stroke="#FDFBF7" strokeWidth="1" />
        <path
          d="M18 29C15.5 26 12.5 25.5 9.5 26.5M18 29C20.5 26 23.5 25.5 26.5 26.5"
          stroke="#FDFBF7"
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

/**
 * Marco arquitectónico en arco ojival católico (usado como fallback o contenedor sacro).
 */
export function CatholicArchFrame({ children, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-t-[999px] rounded-b-2xl border border-[#D8C292] bg-[#FFFFFF] p-2 shadow-[0_14px_32px_-20px_rgba(143,109,46,0.3)] ${className}`}
    >
      <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl border border-[#D8C292]/60 bg-[#FDFBF7]">
        {children}
      </div>
    </div>
  );
}

/**
 * Ilustración principal: muestra /og-preview.jpg dentro de un marco sagrado;
 * si no está disponible en disco o falla la carga, despliega una composición SVG sacra elegante.
 */
export function HeroSacredArtwork({ className = '', alt = 'Ilustración del Sacramento del Bautismo' }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className={`relative mx-auto w-full ${className}`}>
      <div className="relative overflow-hidden rounded-2xl border border-[#D8C292] bg-[#FFFFFF] p-1.5 shadow-[0_16px_36px_-22px_rgba(143,109,46,0.38)]">
        <div className="relative overflow-hidden rounded-xl border border-[#D8C292]/55 bg-[#FDFBF7] aspect-[16/9]">
          {!imageFailed ? (
            <img
              src="/og-preview.jpg"
              alt={alt}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-center transition-transform duration-700"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#FDFBF7] via-[#FFFFFF] to-[#F4EDE0]/60 px-6 py-4">
              <svg
                viewBox="0 0 360 190"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-full w-full max-w-[320px]"
                aria-hidden="true"
              >
                {/* Arco arquitectónico católico */}
                <path
                  d="M112 178V100C112 58 140 28 180 14C220 28 248 58 248 100V178"
                  stroke="#B8924A"
                  strokeWidth="1.4"
                  fill="#FFFFFF"
                />
                <path
                  d="M124 178V102C124 66 147 40 180 28C213 40 236 66 236 102V178"
                  stroke="#D8C292"
                  strokeWidth="1"
                  fill="#FDFBF7"
                />
                {/* Rayos */}
                <g stroke="#D8C292" strokeWidth="0.9" strokeLinecap="round" opacity="0.9">
                  <path d="M180 38V52" />
                  <path d="M158 46L166 57" />
                  <path d="M202 46L194 57" />
                  <path d="M142 62L153 69" />
                  <path d="M218 62L207 69" />
                </g>
                {/* Paloma */}
                <path
                  d="M180 86C174 75 162 68 144 70C150 75 153 80 152 85C158 84 164 86 168 90C163 93 157 96 151 98C159 99 167 97 173 93C177 96 182 98 189 97C195 96 201 92 204 87C200 87 195 86 192 84C200 80 208 75 214 67C201 69 189 75 184 82C182 81 180 81 179 83L175 84.5L179 85.5Z"
                  fill="#FFFFFF"
                  stroke="#B8924A"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                {/* Pila bautismal */}
                <path
                  d="M156 122H204C201 134 193 141 180 142C167 141 159 134 156 122Z"
                  fill="#FFFFFF"
                  stroke="#B8924A"
                  strokeWidth="1.25"
                />
                <ellipse cx="180" cy="122" rx="24" ry="4.5" fill="#FDFBF7" stroke="#B8924A" strokeWidth="1.1" />
                <path d="M174 142H186L189 166H171L174 142Z" fill="#FFFFFF" stroke="#B8924A" strokeWidth="1.2" />
                <path d="M161 166H199L203 175H157L161 166Z" fill="#FFFFFF" stroke="#B8924A" strokeWidth="1.2" />
                {/* Ramas de olivo inferiores */}
                <path d="M52 175C72 162 90 156 108 158" stroke="#B8924A" strokeWidth="1.1" strokeLinecap="round" />
                <path d="M308 175C288 162 270 156 252 158" stroke="#B8924A" strokeWidth="1.1" strokeLinecap="round" />
                <circle cx="72" cy="160" r="3" fill="#D8C292" />
                <circle cx="88" cy="153" r="2.6" fill="#D8C292" />
                <circle cx="288" cy="160" r="3" fill="#D8C292" />
                <circle cx="272" cy="153" r="2.6" fill="#D8C292" />
              </svg>
            </div>
          )}
          {/* Suave viñeta cálida en el borde inferior */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FDFBF7]/35 to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
