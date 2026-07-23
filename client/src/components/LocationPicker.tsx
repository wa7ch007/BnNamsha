import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Vite's default asset handling breaks Leaflet's marker icon URLs unless re-pointed like this.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Khamis Mushait city center, used as the map's default view.
const DEFAULT_CENTER: [number, number] = [18.3, 42.73];
// Rough bounding box around Khamis Mushait (left, top, right, bottom), used to bias
// place search toward the area — otherwise short neighborhood names collide with
// same-named places elsewhere and return irrelevant results.
const KHAMIS_MUSHAIT_VIEWBOX = '42.58,18.45,42.88,18.15';

interface SearchResult {
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
}

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function LocationPicker({ value, onChange }: Props) {
  const [marker, setMarker] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [reverseGeocoding, setReverseGeocoding] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function reverseGeocode(lat: number, lng: number) {
    setReverseGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ar`
      );
      const data = await res.json();
      if (data?.display_name) {
        onChange(data.display_name);
      }
    } catch {
      // Reverse geocoding is a convenience; the owner can still type the location manually.
    } finally {
      setReverseGeocoding(false);
    }
  }

  function handlePick(lat: number, lng: number) {
    setMarker([lat, lng]);
    setMapCenter([lat, lng]);
    reverseGeocode(lat, lng);
  }

  function handleSearchChange(query: string) {
    setSearchQuery(query);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (query.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            query
          )}&format=json&accept-language=ar&limit=5&viewbox=${KHAMIS_MUSHAIT_VIEWBOX}&bounded=1`
        );
        const data = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 500);
  }

  function selectResult(result: SearchResult) {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setMarker([lat, lng]);
    setMapCenter([lat, lng]);
    onChange(result.display_name);
    setSearchResults([]);
    setSearchQuery('');
  }

  return (
    <div className="space-y-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="مثال: حي المروج، خميس مشيط"
        className="w-full border border-black/15 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-yellow"
      />

      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="أو ابحث عن الحي لتحديده على الخريطة..."
          className="w-full border border-black/15 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-yellow"
        />
        {searching && <p className="text-xs text-brand-black/40 mt-1">جاري البحث...</p>}
        {searchResults.length > 0 && (
          <ul className="absolute z-[1000] w-full bg-white border border-black/10 rounded-xl mt-1 shadow-lg max-h-52 overflow-y-auto">
            {searchResults.map((result, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => selectResult(result)}
                  className="w-full text-start px-4 py-2 text-sm hover:bg-brand-cream transition"
                >
                  {result.display_name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-xl overflow-hidden border border-black/15 h-64">
        <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={handlePick} />
          <RecenterMap center={mapCenter} />
          {marker && <Marker position={marker} />}
        </MapContainer>
      </div>
      <p className="text-xs text-brand-black/50">
        اضغط على الخريطة لتحديد الموقع بدقة، أو ابحث عن اسم الحي، أو اكتب الموقع يدويًا في الحقل أعلاه.
        {reverseGeocoding ? ' جاري تحديد العنوان...' : ''}
      </p>
    </div>
  );
}
