import { useEffect, useMemo, useRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AppIcon } from '../theme/app_icon';
import styles from './map-format.module.css';

type MapStyle = 'auto' | 'light' | 'dark' | 'satellite';

const STYLE_LABELS: Record<MapStyle, string> = {
  auto: 'Auto',
  light: 'Claro',
  dark: 'Oscuro',
  satellite: 'Satélite',
};

export interface MapFormatProps {
  latitude?: number;
  longitude?: number;
  name?: string;
  zoom?: number;
}

const createDepositIcon = (name: string) => L.divIcon({
  className: styles.markerContainer,
  html: `<div class="${styles.markerWrapper}"><div class="${styles.markerBadge}">${name}</div><div class="${styles.markerPin}">${renderToString(<AppIcon.deposit />)}</div></div>`,
  iconSize: [120, 56], iconAnchor: [60, 56],
});

// Caché en memoria de rutas OSRM por depósito (vigencia de 5 minutos).
const ROUTE_CACHE_TTL_MS = 5 * 60 * 1000;
const routeCache = new Map<string, { userPos: [number, number]; points: [number, number][]; expiresAt: number }>();

const getCachedRoute = (key: string) => {
  const entry = routeCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { routeCache.delete(key); return null; }
  return entry;
};

// Mapa interactivo con modo claro/oscuro/satélite, ruta OSRM y navegación externa
export function MapFormat({ latitude = 19.42847, longitude = -99.12766, name = 'Depósito', zoom = 15 }: MapFormatProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const position: [number, number] = [latitude, longitude];
  const cacheKey = `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  const cached = getCachedRoute(cacheKey);
  const [userPos, setUserPos] = useState<[number, number] | null>(cached?.userPos ?? null);
  const [routePoints, setRoutePoints] = useState<[number, number][]>(cached?.points ?? []);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [mapStyle, setMapStyle] = useState<MapStyle>('auto');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(() => document.documentElement.dataset.theme === 'dark');
  const [map, setMap] = useState<L.Map | null>(null);

  const toggleFullscreen = () => !document.fullscreenElement ? cardRef.current?.requestFullscreen() : document.exitFullscreen();

  // Escucha cambios de tema global para modo Auto del mapa
  useEffect(() => {
    const syncTheme = () => setIsDarkTheme(document.documentElement.dataset.theme === 'dark');
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  // Obtiene ubicación GPS y traza la ruta real con OSRM hacia el depósito (con caché de 5 min)
  useEffect(() => {
    const existing = getCachedRoute(cacheKey);
    if (existing) {
      setUserPos(existing.userPos);
      setRoutePoints(existing.points);
      return;
    }
    if (localStorage.getItem('pref_location') === 'false' || !navigator.geolocation) return;
    const ctrl = new AbortController();
    let active = true;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (!active) return;
        const origin: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserPos(origin);
        setLoadingRoute(true);
        const timer = setTimeout(() => ctrl.abort(), 8000);
        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${origin[1]},${origin[0]};${longitude},${latitude}?overview=full&geometries=geojson`;
          const res = await fetch(url, { signal: ctrl.signal });
          if (!res.ok) return;
          const data = await res.json();
          const coords = data?.routes?.[0]?.geometry?.coordinates as [number, number][] | undefined;
          if (active && coords && coords.length >= 2) {
            const pts = coords.map(([lng, lat]) => [lat, lng] as [number, number]);
            routeCache.set(cacheKey, { userPos: origin, points: pts, expiresAt: Date.now() + ROUTE_CACHE_TTL_MS });
            setRoutePoints(pts);
          }
        } catch {
          // Sin red o timeout: se omite ruta sin mostrar datos simulados
        } finally {
          clearTimeout(timer);
          if (active) setLoadingRoute(false);
        }
      },
      () => {},
      { enableHighAccuracy: true, timeout: 10000 },
    );

    return () => { active = false; ctrl.abort(); };
  }, [cacheKey, latitude, longitude]);

  // Encuadra suavemente el mapa cuando hay ruta disponible
  useEffect(() => {
    if (map && routePoints.length >= 2) {
      map.flyToBounds(routePoints, { padding: [48, 48], duration: 0.7 });
    }
  }, [map, routePoints]);

  useEffect(() => {
    const onFs = () => window.dispatchEvent(new Event('resize'));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const isDarkTile = mapStyle === 'dark' || (mapStyle === 'auto' && isDarkTheme);
  const tileUrl = mapStyle === 'satellite'
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const depositIcon = useMemo(() => createDepositIcon(name), [name]);

  const openExternalNavigation = () => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div ref={cardRef} className={`${styles.mapCard} ${isDarkTile ? styles.darkTiles : ''}`}>
      <div className={styles.viewportWrap}>
        {loadingRoute && (
          <div className={`${styles.glassPill} ${styles.loaderPill}`} aria-label="Calculando ruta">
            <span className={styles.spinner} />
          </div>
        )}

        <div className={styles.topRightControls}>
          <div className={styles.styleMenuWrap}>
            <button type="button" className={`${styles.glassPill} ${styles.styleTrigger}`} onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-label="Cambiar estilo de mapa">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
              <span>{STYLE_LABELS[mapStyle]}</span>
            </button>
            {menuOpen && (
              <div className={styles.styleMenu} role="menu">
                {(Object.keys(STYLE_LABELS) as MapStyle[]).map((s) => (
                  <button key={s} type="button" role="menuitem" onClick={() => { setMapStyle(s); setMenuOpen(false); }} className={`${styles.styleOption} ${mapStyle === s ? styles.styleOptionActive : ''}`}>
                    {STYLE_LABELS[s]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={toggleFullscreen} className={`${styles.glassPill} ${styles.iconBtn}`} aria-label="Pantalla completa">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
          </button>
        </div>

        <button type="button" onClick={openExternalNavigation} className={`${styles.glassPill} ${styles.directionsBtn}`} aria-label="Cómo llegar en Google Maps" title="Cómo llegar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 2l9 9-9 9-9-9 9-9z" /><path d="M9 13v-2a1 1 0 0 1 1-1h5" /><path d="M13 8l2 2-2 2" /></svg>
        </button>

        <MapContainer ref={setMap} key={`${latitude}-${longitude}`} center={position} zoom={zoom} minZoom={3} maxZoom={19} scrollWheelZoom={false} className={styles.mapViewport}>
          <TileLayer key={mapStyle} url={tileUrl} />
          {routePoints.length >= 2 && (
            <>
              <Polyline positions={routePoints} pathOptions={{ color: '#ffffff', weight: 7, opacity: 0.75 }} />
              <Polyline positions={routePoints} pathOptions={{ color: '#1D6FD6', weight: 4.5, opacity: 0.95 }} />
            </>
          )}
          <Marker position={position} icon={depositIcon} />
          {userPos && <CircleMarker center={userPos} radius={7} pathOptions={{ color: '#ffffff', fillColor: '#1D6FD6', fillOpacity: 1, weight: 2.5 }} />}
        </MapContainer>
      </div>
    </div>
  );
}

export default MapFormat;
