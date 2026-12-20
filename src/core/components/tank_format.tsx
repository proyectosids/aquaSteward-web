import { useEffect, useId, useRef } from 'react';
import { formatCleanNumber } from '../utils/number_format';
import styles from './tank-format.module.css';

export interface TankFormatProps {
    nivel: number;
    capacidadLitros?: number;
    nombre?: string;
    compact?: boolean;
    className?: string;
}

// Genera el trazado matemático de ondas sinusoidales continuas
function generarOnda(tiempo: number, amplitud: number, desplazamiento: number): string {
    let trayectoria = 'M -30 0';

    for (let x = -30; x <= 370; x += 6) {
        const y =
            Math.sin(x / 43 + tiempo + desplazamiento) * amplitud +
            Math.sin(x / 24 - tiempo * 0.7 + desplazamiento) * 2;

        trayectoria += ` L ${x} ${y}`;
    }

    return `${trayectoria} L 370 360 L -30 360 Z`;
}

// Componente de tinaco/depósito con animación fluida de agua y diseño limpio
export function TankFormat({
    nivel,
    capacidadLitros = 1100,
    nombre = 'Depósito',
    compact = false,
    className = '',
}: TankFormatProps) {
    const id = useId().replace(/:/g, '');
    const ondaFrontal = useRef<SVGPathElement>(null);
    const ondaTrasera = useRef<SVGPathElement>(null);

    const porcentaje = Number.isFinite(nivel) ? Math.max(0, Math.min(100, nivel)) : 0;
    const litros = Math.round((capacidadLitros * porcentaje) / 100);
    const alturaAgua = 310 - (258 * porcentaje) / 100;

    // Animación continua mediante requestAnimationFrame
    useEffect(() => {
        let solicitud = 0;
        let anterior = 0;
        let fase = 0;

        function dibujar(tiempo: number) {
            const diferencia = anterior ? Math.min(tiempo - anterior, 50) : 0;
            anterior = tiempo;
            fase += diferencia * 0.0018;

            ondaFrontal.current?.setAttribute('d', generarOnda(fase, 8, 0));
            ondaTrasera.current?.setAttribute('d', generarOnda(-fase * 0.7, 6, 1.8));

            solicitud = requestAnimationFrame(dibujar);
        }

        solicitud = requestAnimationFrame(dibujar);

        return () => cancelAnimationFrame(solicitud);
    }, []);

    const estado =
        porcentaje <= 20
            ? 'Nivel bajo'
            : porcentaje >= 90
                ? 'Casi lleno'
                : 'Nivel óptimo';

    // Ilustración vectorial limpia del tinaco
    const svgContent = (
        <svg
            className={compact ? styles.tinacoIlustracionCompact : styles.tinacoIlustracion}
            viewBox="0 0 340 340"
            role="img"
            aria-label={`Nivel del depósito al ${formatCleanNumber(porcentaje)} por ciento`}
        >
            <defs>
                {/* Degradado translúcido para el cuerpo del contenedor */}
                <linearGradient id={`${id}-carcasa`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="var(--color-parameter-aqua)" stopOpacity="0.14" />
                    <stop offset="45%" stopColor="var(--color-accent-light)" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.18" />
                </linearGradient>

                {/* Degradado de agua usando los tokens de color de index.css */}
                <linearGradient id={`${id}-agua`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-parameter-aqua)" />
                    <stop offset="55%" stopColor="var(--color-accent)" />
                    <stop offset="100%" stopColor="var(--color-primary)" />
                </linearGradient>

                {/* Máscara de contención del líquido */}
                <clipPath id={`${id}-interior`}>
                    <path d="M77 77 Q77 52 170 52 Q263 52 263 77 L275 281 Q275 310 170 310 Q65 310 65 281 Z" />
                </clipPath>
            </defs>

            {/* Cuerpo translúcido */}
            <path
                d="M77 77 Q77 52 170 52 Q263 52 263 77 L275 281 Q275 310 170 310 Q65 310 65 281 Z"
                fill={`url(#${id}-carcasa)`}
            />

            {/* Nivel de agua animado con olas fluidas */}
            <g clipPath={`url(#${id}-interior)`}>
                <g
                    className={styles.tinacoNivel}
                    style={{
                        transform: `translateY(${alturaAgua}px)`,
                        opacity: porcentaje === 0 ? 0 : 1,
                    }}
                >
                    {/* Ola trasera semitransparente */}
                    <path
                        ref={ondaTrasera}
                        d={generarOnda(0, 6, 1.8)}
                        fill="var(--color-parameter-aqua)"
                        opacity="0.45"
                        transform="translate(0 -4)"
                    />
                    {/* Ola frontal principal */}
                    <path
                        ref={ondaFrontal}
                        d={generarOnda(0, 8, 0)}
                        fill={`url(#${id}-agua)`}
                    />
                </g>
            </g>

            {/* Relieves sutiles del contorno */}
            <g fill="none" stroke="var(--color-parameter-aqua)" strokeOpacity="0.22" strokeWidth="1.5">
                <path d="M77 77 Q77 52 170 52 Q263 52 263 77 L275 281 Q275 310 170 310 Q65 310 65 281 Z" />
                <path d="M73 119 Q170 138 267 119 M71 164 Q170 183 269 164 M68 209 Q170 228 272 209 M66 254 Q170 273 274 254" />
            </g>

            {/* Reflejos de luz de cristal */}
            <g fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1">
                <path d="M73 121 Q170 140 267 121 M71 166 Q170 185 269 166 M68 211 Q170 230 272 211 M66 256 Q170 275 274 256" />
            </g>

            {/* Tapa y cuello estilizado */}
            <path d="M129 55 L129 40 Q170 28 211 40 L211 55 Q170 65 129 55" fill="#1E293B" />
            <ellipse cx="170" cy="40" rx="41" ry="8" fill="#334155" />

            {/* Reflejo vertical suave */}
            <path d="M88 95 L82 270" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="5" strokeLinecap="round" />

            {/* Píldora moderna indicadora de porcentaje */}
            <rect
                x="90"
                y="158"
                width="160"
                height="54"
                rx="20"
                fill="#0F172A"
                fillOpacity="0.82"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
            />
            <text
                x="170"
                y="198"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="38"
                fontWeight="700"
                letterSpacing="0.5"
            >
                {formatCleanNumber(porcentaje)} %
            </text>
        </svg>
    );

    if (compact) {
        return (
            <div className={`${styles.tinacoCompact} ${className}`.trim()}>
                {svgContent}
            </div>
        );
    }

    return (
        <div className={`${styles.tinacoCard} ${className}`.trim()}>
            <header className={styles.tinacoHeader}>
                <h4>{nombre}</h4>
                <span className={styles.tinacoBadge}>{estado}</span>
            </header>

            {svgContent}

            <div className={styles.tinacoLectura}>
                <strong>{litros.toLocaleString('es-MX')} L</strong>
                <p>de {capacidadLitros.toLocaleString('es-MX')} L</p>
            </div>
        </div>
    );
}

export const TinacoAnimado = TankFormat;
export default TankFormat;
