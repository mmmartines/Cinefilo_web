import { useState } from 'react';
import { Search, MapPin, List, Map as MapIcon, Loader2, Navigation, AlertCircle } from 'lucide-react';

export function CinemasMap() {
  const [cinemas, setCinemas] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchCity, setSearchCity] = useState('');
  const [locationStatus, setLocationStatus] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('map');
  const [mapUnavailable, setMapUnavailable] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [mapRegion, setMapRegion] = useState({
    latitude: -14.235,
    longitude: -51.925
  });

  const fetchCinemasByLocation = async (lat: number, lon: number, cityConstraint?: string) => {
    setLoading(true);
    setErrorMsg('');
    setMapUnavailable(false);
    setLocationStatus(cityConstraint ? `Buscando cinemas em ${cityConstraint}...` : 'Buscando cinemas num raio de 15 km...');
    setMapRegion({ latitude: lat, longitude: lon });
    
    try {
      const query = `[out:json][timeout:25];(nwr["amenity"="cinema"](around:15000,${lat},${lon}););out center tags;`;
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: new URLSearchParams({ data: query }),
      });
      if (!response.ok) throw new Error(`Serviço OpenStreetMap respondeu ${response.status}.`);
      const data = await response.json();
      const mappedCinemas = (data.elements || []).map((place: any) => ({
        id: `${place.type}/${place.id}`,
        lat: place.lat ?? place.center?.lat,
        lon: place.lon ?? place.center?.lon,
        tags: {
          name: place.tags?.name || 'Cinema sem nome no OpenStreetMap',
          'addr:street': [place.tags?.['addr:street'], place.tags?.['addr:housenumber']].filter(Boolean).join(', '),
        },
      })).filter((place: any) => Number.isFinite(place.lat) && Number.isFinite(place.lon));
      setCinemas(mappedCinemas);
      if (mappedCinemas.length === 0 && cityConstraint) {
        setErrorMsg(`Nenhum cinema encontrado restrito à cidade de ${cityConstraint}.`);
      }
    } catch (e) {
      setMapUnavailable(true);
      setErrorMsg(e instanceof Error ? `${e.message} Tente novamente em instantes.` : 'Não foi possível consultar cinemas no OpenStreetMap.');
    } finally {
      setLoading(false);
      setLocationStatus('');
    }
  };

  const fetchCinemasByCity = async (city: string) => {
    if (!city.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setMapUnavailable(false);
    setLocationStatus(`Buscando cinemas em ${city}...`);
    try {
      const geocodeResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(city)}`);
      if (!geocodeResponse.ok) throw new Error(`Busca de cidade respondeu ${geocodeResponse.status}.`);
      const locations = await geocodeResponse.json();
      if (!locations.length) {
        setCinemas([]);
        setErrorMsg(`Não encontrei a cidade ${city}. Confira o nome e tente novamente.`);
        return;
      }
      const { lat, lon, display_name } = locations[0];
      await fetchCinemasByLocation(Number(lat), Number(lon), display_name || city);
    } catch (e) {
      setMapUnavailable(true);
      setErrorMsg(e instanceof Error ? e.message : 'Não foi possível buscar essa cidade no OpenStreetMap.');
    } finally {
      setLoading(false);
      setLocationStatus('');
    }
  };

  const handleUseGPS = () => {
    setLoading(true);
    setErrorMsg('');
    setLocationStatus('Obtendo localização do navegador...');
    
    if (!navigator.geolocation) {
      setErrorMsg('Geolocalização não é suportada neste navegador.');
      setLoading(false);
      setLocationStatus('');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetchCinemasByLocation(latitude, longitude);
      },
      () => {
        setErrorMsg('Não foi possível obter a sua localização. Verifique se você permitiu o acesso ao GPS.');
        setLoading(false);
        setLocationStatus('');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const openMaps = (lat: number, lon: number) => {
    window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`, '_blank', 'noopener,noreferrer');
  };

  const leafletHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { padding: 0; margin: 0; background: #18181b; }
        html, body, #map { height: 100%; width: 100%; }
        .leaflet-container { background: #18181b; font-family: sans-serif; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map', { zoomControl: false }).setView([${mapRegion.latitude}, ${mapRegion.longitude}], 13);
        
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        }).addTo(map);

        var cinemas = JSON.parse(decodeURIComponent(${JSON.stringify(encodeURIComponent(JSON.stringify(cinemas)))}));
        
        cinemas.forEach(function(c) {
          if (c.lat && c.lon) {
            var marker = L.marker([c.lat, c.lon]).addTo(map);
            var popup = document.createElement('div');
            var title = document.createElement('strong');
            title.textContent = c.tags?.name || 'Cinema';
            popup.appendChild(title);
            if (c.tags?.['addr:street']) {
              var address = document.createElement('div');
              address.textContent = c.tags['addr:street'];
              popup.appendChild(address);
            }
            marker.bindPopup(popup);
          }
        });
      </script>
    </body>
    </html>
  `;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, minHeight: '600px', paddingBottom: '40px' }}>
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--color-bg-element)', borderRadius: '12px', padding: '0 16px', height: '48px', border: '1px solid var(--color-border)' }}>
          <input
            type="text"
            placeholder="Buscar por nome da Cidade..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCinemasByCity(searchCity)}
            style={{ flex: 1, background: 'transparent', border: 'none', color: '#FAFAFA', fontSize: '16px', outline: 'none' }}
          />
        </div>
        <button 
          onClick={() => fetchCinemasByCity(searchCity)}
          disabled={loading}
          style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--color-bg-element)', border: '1px solid var(--color-border)', color: '#FAFAFA', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Search size={20} />
        </button>
        <button 
          onClick={handleUseGPS}
          disabled={loading}
          style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--color-primary)', border: 'none', color: '#FAFAFA', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <MapPin size={20} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button 
          onClick={() => setViewMode('map')} 
          style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '12px', borderRadius: '12px', background: viewMode === 'map' ? 'var(--color-primary)' : 'var(--color-bg-element)', border: '1px solid ' + (viewMode === 'map' ? 'var(--color-primary)' : 'var(--color-border)'), color: viewMode === 'map' ? '#fff' : 'var(--color-text-muted)', fontWeight: 'bold', cursor: 'pointer' }}
        >
          <MapIcon size={18} /> Mapa
        </button>
        <button 
          onClick={() => setViewMode('list')} 
          style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '12px', borderRadius: '12px', background: viewMode === 'list' ? 'var(--color-primary)' : 'var(--color-bg-element)', border: '1px solid ' + (viewMode === 'list' ? 'var(--color-primary)' : 'var(--color-border)'), color: viewMode === 'list' ? '#fff' : 'var(--color-text-muted)', fontWeight: 'bold', cursor: 'pointer' }}
        >
          <List size={18} /> Lista
        </button>
      </div>

      {errorMsg && (
        <div style={{ padding: '12px 16px', background: 'rgba(229, 9, 20, 0.1)', border: '1px solid var(--color-primary)', borderRadius: '12px', color: '#ffb4b4', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={20} /> {errorMsg}
        </div>
      )}

      <div style={{ flex: 1, minHeight: '500px', display: 'flex', flexDirection: 'column', background: 'var(--color-bg-element)', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
        {loading ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
            <Loader2 size={40} color="#E50914" style={{ animation: 'spin 1s linear infinite' }} />
            <span style={{ color: 'var(--color-text-muted)' }}>{locationStatus}</span>
          </div>
        ) : viewMode === 'map' ? (
          mapUnavailable ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '32px' }}>
              <MapIcon size={48} color="#E50914" style={{ marginBottom: '16px' }} />
              <h3 style={{ color: '#FAFAFA', fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>Mapa Indisponível no Momento</h3>
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center' }}>O serviço público do OpenStreetMap está temporariamente indisponível. Tente novamente mais tarde ou use a lista.</p>
            </div>
          ) : (
            <iframe 
              srcDoc={leafletHTML}
              style={{ width: '100%', height: '100%', border: 'none', flex: 1 }}
              title="Cinemas Map"
            />
          )
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cinemas.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '40px' }}>
                Busque por GPS ou digite uma cidade para encontrar cinemas próximos.
              </p>
            ) : (
              cinemas.map((cinema) => (
                <div key={cinema.id} style={{ background: 'var(--color-bg-base)', borderRadius: '12px', padding: '16px', borderLeft: '4px solid var(--color-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ color: '#FAFAFA', fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>{cinema.tags?.name || 'Cinema Desconhecido'}</h3>
                    {cinema.tags?.['addr:street'] && (
                      <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>{cinema.tags['addr:street']}</p>
                    )}
                  </div>
                  <button 
                    onClick={() => openMaps(cinema.lat, cinema.lon)}
                    style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                  >
                    <Navigation size={16} /> Abrir no mapa
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-text-muted)', textAlign: 'center' }}>
        Dados © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>. A busca usa serviços comunitários do OSM e pode ter limites de disponibilidade.
      </p>
    </div>
  );
}
