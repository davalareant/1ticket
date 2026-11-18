import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Plane, Navigation, Compass, MapPin, RotateCcw } from 'lucide-react';

// Comprehensive coordinate database for domestic Indonesian airports (65 Airports across 38 Provinces)
const AIRPORT_COORDS = {
    CGK: { name: 'Bandara Internasional Soekarno-Hatta', city: 'Jakarta (Soekarno-Hatta)', lat: -6.1275, lon: 106.6537 },
    HLP: { name: 'Bandara Halim Perdanakusuma', city: 'Jakarta (Halim)', lat: -6.2667, lon: 106.8906 },
    DPS: { name: 'Bandara Internasional I Gusti Ngurah Rai', city: 'Denpasar (Bali)', lat: -8.7482, lon: 115.1672 },
    LOP: { name: 'Bandara Internasional Lombok Zainuddin Abdul Madjid', city: 'Lombok (Praya)', lat: -8.7589, lon: 116.2758 },
    LBJ: { name: 'Bandara Komodo Labuan Bajo', city: 'Labuan Bajo', lat: -8.4879, lon: 119.8887 },
    KOE: { name: 'Bandara Internasional El Tari', city: 'Kupang', lat: -10.1714, lon: 123.6714 },
    TMC: { name: 'Bandara Lede Kalumbang (Tambolaka)', city: 'Tambolaka (Sumba)', lat: -9.4089, lon: 119.2436 },
    WGP: { name: 'Bandara Umbu Mehang Kunda', city: 'Waingapu (Sumba Timur)', lat: -9.6672, lon: 120.3017 },
    MOF: { name: 'Bandara Frans Seda', city: 'Maumere (Flores)', lat: -8.6369, lon: 122.2378 },
    ENE: { name: 'Bandara H. Hasan Aroeboesman', city: 'Ende (Flores)', lat: -8.8492, lon: 121.6644 },
    SWQ: { name: 'Bandara Sultan Muhammad Kaharuddin', city: 'Sumbawa Besar', lat: -8.4878, lon: 117.4117 },
    BMU: { name: 'Bandara Sultan Muhammad Salahudin', city: 'Bima', lat: -8.5397, lon: 118.6908 },
    ARD: { name: 'Bandara Mali', city: 'Alor', lat: -8.2178, lon: 124.5756 },
    SUB: { name: 'Bandara Internasional Juanda', city: 'Surabaya', lat: -7.3798, lon: 112.7875 },
    YIA: { name: 'Bandara Internasional Yogyakarta (Kulon Progo)', city: 'Yogyakarta (YIA)', lat: -7.9072, lon: 110.0544 },
    JOG: { name: 'Bandara Adisutjipto', city: 'Yogyakarta (JOG)', lat: -7.7882, lon: 110.4318 },
    SRG: { name: 'Bandara Internasional Jenderal Ahmad Yani', city: 'Semarang', lat: -6.9744, lon: 110.3756 },
    SOC: { name: 'Bandara Internasional Adi Soemarmo', city: 'Solo (Surakarta)', lat: -7.5161, lon: 110.7569 },
    BDO: { name: 'Bandara Husein Sastranegara', city: 'Bandung', lat: -6.9006, lon: 107.5761 },
    KJT: { name: 'Bandara Internasional Kertajati', city: 'Majalengka (Kertajati)', lat: -6.6569, lon: 108.2325 },
    MLG: { name: 'Bandara Abdul Rachman Saleh', city: 'Malang', lat: -7.9269, lon: 112.7139 },
    BWX: { name: 'Bandara Internasional Banyuwangi', city: 'Banyuwangi (Kawah Ijen)', lat: -8.3117, lon: 114.3392 },
    KNO: { name: 'Bandara Internasional Kualanamu', city: 'Medan', lat: 3.6422, lon: 98.8853 },
    BTJ: { name: 'Bandara Internasional Sultan Iskandar Muda', city: 'Banda Aceh', lat: 5.5236, lon: 95.4194 },
    DTB: { name: 'Bandara Internasional Raja Sisingamangaraja XII (Silangit)', city: 'Silangit (Danau Toba)', lat: 2.0075, lon: 98.9919 },
    PDG: { name: 'Bandara Internasional Minangkabau', city: 'Padang', lat: -0.7869, lon: 100.2806 },
    PKU: { name: 'Bandara Internasional Sultan Syarif Kasim II', city: 'Pekanbaru', lat: 0.4608, lon: 101.4447 },
    BTH: { name: 'Bandara Internasional Hang Nadim', city: 'Batam', lat: 1.1211, lon: 104.1189 },
    TNJ: { name: 'Bandara Raja Haji Fisabilillah', city: 'Tanjung Pinang', lat: 0.9228, lon: 104.5317 },
    PLM: { name: 'Bandara Internasional Sultan Mahmud Badaruddin II', city: 'Palembang', lat: -2.8986, lon: 104.7003 },
    DJB: { name: 'Bandara Sultan Thaha', city: 'Jambi', lat: -1.6378, lon: 103.6442 },
    BKS: { name: 'Bandara Fatmawati Soekarno', city: 'Bengkulu', lat: -3.8647, lon: 102.3406 },
    TKG: { name: 'Bandara Radin Inten II', city: 'Bandar Lampung', lat: -5.2428, lon: 105.1786 },
    PGK: { name: 'Bandara Depati Amir', city: 'Pangkal Pinang (Bangka)', lat: -2.1625, lon: 106.1392 },
    TJQ: { name: 'Bandara Internasional H.A.S. Hanandjoeddin', city: 'Tanjung Pandan (Belitung)', lat: -2.7444, lon: 107.7558 },
    FLZ: { name: 'Bandara Dr. Ferdinand Lumban Tobing', city: 'Sibolga', lat: 1.5558, lon: 98.8897 },
    BPN: { name: 'Bandara Internasional Sultan Aji Muhammad Sulaiman Sepinggan', city: 'Balikpapan', lat: -1.2683, lon: 116.8944 },
    AAP: { name: 'Bandara Aji Pangeran Tumenggung Pranoto', city: 'Samarinda', lat: -0.3786, lon: 117.2536 },
    BDJ: { name: 'Bandara Internasional Syamsudin Noor', city: 'Banjarmasin', lat: -3.4419, lon: 114.7578 },
    PNK: { name: 'Bandara Internasional Supadio', city: 'Pontianak', lat: -0.1509, lon: 109.4039 },
    PKY: { name: 'Bandara Tjilik Riwut', city: 'Palangkaraya', lat: -2.2253, lon: 113.9442 },
    TRK: { name: 'Bandara Internasional Juwata', city: 'Tarakan', lat: 3.3267, lon: 117.5683 },
    BEJ: { name: 'Bandara Kalimarau', city: 'Berau (Kepulauan Derawan)', lat: 2.1558, lon: 117.4339 },
    KTG: { name: 'Bandara Rahadi Oesman', city: 'Ketapang', lat: -1.8156, lon: 109.9639 },
    UPG: { name: 'Bandara Internasional Sultan Hasanuddin', city: 'Makassar', lat: -5.0617, lon: 119.554 },
    MDC: { name: 'Bandara Internasional Sam Ratulangi', city: 'Manado', lat: 1.5492, lon: 124.9261 },
    PLW: { name: 'Bandara Mutiara SIS Al-Jufrie', city: 'Palu', lat: -0.9178, lon: 119.9078 },
    KDI: { name: 'Bandara Haluoleo', city: 'Kendari', lat: -4.0817, lon: 122.4178 },
    GTO: { name: 'Bandara Djalaluddin', city: 'Gorontalo', lat: 0.6372, lon: 122.8517 },
    MJU: { name: 'Bandara Tampa Padang', city: 'Mamuju', lat: -2.5036, lon: 119.0306 },
    WNI: { name: 'Bandara Matahora', city: 'Wakatobi', lat: -5.3189, lon: 123.5939 },
    LUW: { name: 'Bandara Syukuran Aminuddin Amir', city: 'Luwuk', lat: -1.0369, lon: 122.7758 },
    BUW: { name: 'Bandara Betoambari', city: 'Baubau (Buton)', lat: -5.4897, lon: 122.5694 },
    AMQ: { name: 'Bandara Internasional Pattimura', city: 'Ambon', lat: -3.7103, lon: 128.0894 },
    TTE: { name: 'Bandara Sultan Babullah', city: 'Ternate', lat: 0.8319, lon: 127.3808 },
    LUV: { name: 'Bandara Karel Sadsuitubun', city: 'Langgur (Kepulauan Kei)', lat: -5.6608, lon: 132.7483 },
    SQN: { name: 'Bandara Emalamo', city: 'Sanana', lat: -2.0469, lon: 125.9694 },
    DJJ: { name: 'Bandara Internasional Sentani', city: 'Jayapura', lat: -2.5728, lon: 140.5167 },
    TIM: { name: 'Bandara Mozes Kilangin', city: 'Timika', lat: -4.5286, lon: 136.8867 },
    SOQ: { name: 'Bandara Domine Eduard Osok', city: 'Sorong (Raja Ampat)', lat: -0.8911, lon: 131.2872 },
    MKW: { name: 'Bandara Rendani', city: 'Manokwari', lat: -0.8917, lon: 134.0489 },
    BIK: { name: 'Bandara Internasional Frans Kaisiepo', city: 'Biak', lat: -1.1903, lon: 136.1086 },
    MKQ: { name: 'Bandara Mopah', city: 'Merauke', lat: -8.5206, lon: 140.4186 },
    NBX: { name: 'Bandara Douw Aturure', city: 'Nabire', lat: -3.3689, lon: 135.4975 },
    WMX: { name: 'Bandara Wamena', city: 'Wamena', lat: -4.0975, lon: 138.9536 },
};

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

function estimateDuration(distanceKm) {
    const totalMinutes = Math.round((distanceKm / 750) * 60 + 30);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    if (hours === 0) return `${mins} mnt`;
    return `${hours}j ${mins}m`;
}

function calculateBearing(lat1, lon1, lat2, lon2) {
    const y = Math.sin(((lon2 - lon1) * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
    const x =
        Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
        Math.sin((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.cos(((lon2 - lon1) * Math.PI) / 180);
    const b = (Math.atan2(y, x) * 180) / Math.PI;
    return (b + 360) % 360;
}

export default function RouteMap({
    originIata = 'CGK',
    destinationIata = 'DPS',
    originAirport,
    destAirport,
    className = '',
}) {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const boundsRef = useRef(null);

    // Resolve Origin Coordinates
    const originLat = parseFloat(originAirport?.latitude) || AIRPORT_COORDS[originIata]?.lat || -6.1275;
    const originLon = parseFloat(originAirport?.longitude) || AIRPORT_COORDS[originIata]?.lon || 106.6537;
    const originCity = originAirport?.city || AIRPORT_COORDS[originIata]?.city || originIata;
    const originName = originAirport?.name || AIRPORT_COORDS[originIata]?.name || `Bandara ${originIata}`;

    // Resolve Destination Coordinates
    const destLat = parseFloat(destAirport?.latitude) || AIRPORT_COORDS[destinationIata]?.lat || -8.7482;
    const destLon = parseFloat(destAirport?.longitude) || AIRPORT_COORDS[destinationIata]?.lon || 115.1672;
    const destCity = destAirport?.city || AIRPORT_COORDS[destinationIata]?.city || destinationIata;
    const destName = destAirport?.name || AIRPORT_COORDS[destinationIata]?.name || `Bandara ${destinationIata}`;

    // Calculated metrics
    const distanceKm = calculateDistanceKm(originLat, originLon, destLat, destLon);
    const flightTime = estimateDuration(distanceKm);
    const bearing = calculateBearing(originLat, originLon, destLat, destLon);

    const handleRecenter = () => {
        if (mapInstanceRef.current && boundsRef.current) {
            mapInstanceRef.current.fitBounds(boundsRef.current, { padding: [35, 35], maxZoom: 8 });
        }
    };

    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Clean previous instance
        if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
        }

        const centerLat = (originLat + destLat) / 2;
        const centerLon = (originLon + destLon) / 2;

        const map = L.map(mapContainerRef.current, {
            center: [centerLat, centerLon],
            zoom: 5,
            zoomControl: false,
            attributionControl: false,
            scrollWheelZoom: false,
            doubleClickZoom: true,
            touchZoom: true,
        });

        // Add sleek zoom control
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // OpenStreetMap Tile Layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            subdomains: ['a', 'b', 'c'],
        }).addTo(map);

        // Calculate smooth Bezier Curve points
        const pointsCount = 40;
        const curvedPoints = [];
        const distance = Math.hypot(destLat - originLat, destLon - originLon);
        const arcOffset = Math.max(0.6, distance * 0.12);
        const controlLat = (originLat + destLat) / 2 + arcOffset;
        const controlLon = (originLon + destLon) / 2;

        for (let i = 0; i <= pointsCount; i++) {
            const t = i / pointsCount;
            const lat = (1 - t) * (1 - t) * originLat + 2 * (1 - t) * t * controlLat + t * t * destLat;
            const lon = (1 - t) * (1 - t) * originLon + 2 * (1 - t) * t * controlLon + t * t * destLon;
            curvedPoints.push([lat, lon]);
        }

        // Polyline glow rute penerbangan
        L.polyline(curvedPoints, {
            color: '#1A66AE',
            weight: 6,
            opacity: 0.22,
            lineCap: 'round',
        }).addTo(map);

        // Polyline garis putus-putus rute
        L.polyline(curvedPoints, {
            color: '#1A66AE',
            weight: 2.8,
            dashArray: '7, 6',
            opacity: 0.95,
            lineCap: 'round',
        }).addTo(map);

        // Pin kustom bandara
        const createAirportIcon = (iata, isDestination = false) => {
            const bgColor = isDestination ? '#D97706' : '#1A66AE';
            const shadowColor = isDestination ? 'rgba(217, 119, 6, 0.4)' : 'rgba(26, 102, 174, 0.4)';

            return L.divIcon({
                className: 'custom-airport-pin',
                html: `
                    <div style="position: relative; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); cursor: pointer;">
                        <div style="
                            position: relative;
                            padding: 3px 8px;
                            border-radius: 8px;
                            background: ${bgColor};
                            color: #FFFFFF;
                            font-family: ui-monospace, monospace;
                            font-weight: 800;
                            font-size: 11px;
                            box-shadow: 0 4px 12px ${shadowColor};
                            border: 2px solid #FFFFFF;
                            letter-spacing: 0.5px;
                            white-space: nowrap;
                        ">
                            ${iata}
                        </div>
                        <div style="
                            width: 6px;
                            height: 6px;
                            background: ${bgColor};
                            border-radius: 9999px;
                            margin-top: 2px;
                            border: 1.5px solid #FFFFFF;
                            box-shadow: 0 2px 4px rgba(0,0,0,0.25);
                        "></div>
                    </div>
                `,
                iconSize: [0, 0],
            });
        };

        // Add Origin Marker
        L.marker([originLat, originLon], { icon: createAirportIcon(originIata, false) })
            .bindPopup(`<div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
                <b style="color: #1A66AE; font-size: 13px;">${originCity} (${originIata})</b><br/>
                <span style="color: #64748B;">${originName}</span>
            </div>`)
            .addTo(map);

        // Add Destination Marker
        L.marker([destLat, destLon], { icon: createAirportIcon(destinationIata, true) })
            .bindPopup(`<div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
                <b style="color: #D97706; font-size: 13px;">${destCity} (${destinationIata})</b><br/>
                <span style="color: #64748B;">${destName}</span>
            </div>`)
            .addTo(map);

        // Marker pesawat di tengah kurva rute
        const midPoint = curvedPoints[Math.floor(pointsCount / 2)];
        const planeIcon = L.divIcon({
            className: 'route-plane-marker',
            html: `
                <div style="
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 28px;
                    height: 28px;
                    background: #FFFFFF;
                    border: 1.5px solid #1A66AE;
                    border-radius: 9999px;
                    box-shadow: 0 4px 10px rgba(26, 102, 174, 0.25);
                    transform: translate(-50%, -50%) rotate(${bearing - 45}deg);
                ">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="#1A66AE" stroke="#1A66AE" stroke-width="1.5">
                        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.3c.4-.2.6-.6.5-1.1z"/>
                    </svg>
                </div>
            `,
            iconSize: [0, 0],
        });
        L.marker(midPoint, { icon: planeIcon }).addTo(map);

        // Bounds with safe padding
        const bounds = L.latLngBounds([
            [originLat, originLon],
            [destLat, destLon],
            [controlLat, controlLon],
        ]);
        boundsRef.current = bounds;
        map.fitBounds(bounds, { padding: [35, 35], maxZoom: 8 });

        mapInstanceRef.current = map;

        // Invalidate size to ensure crisp rendering after layout
        const timer = setTimeout(() => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.invalidateSize();
            }
        }, 200);

        return () => {
            clearTimeout(timer);
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [originIata, destinationIata, originLat, originLon, destLat, destLon]);

    return (
        <div className={`w-full bg-white rounded-2xl p-3.5 sm:p-4 border border-cloud-200 shadow-xs overflow-hidden ${className}`}>
            {/* Header info bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-0.5">
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 bg-sky-50 border border-sky-200/80 rounded-lg text-xs font-bold text-sky-900 font-mono">
                        {originCity} ({originIata})
                    </span>
                    <span className="text-cloud-400 font-mono text-xs">➔</span>
                    <span className="inline-flex items-center px-2.5 py-1 bg-amber-50 border border-amber-200/80 rounded-lg text-xs font-bold text-amber-900 font-mono">
                        {destCity} ({destinationIata})
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-cloud-600 bg-cloud-50 px-2.5 py-1 rounded-lg border border-cloud-200">
                        <Navigation className="w-3.5 h-3.5 text-sky-600" />
                        <span>{distanceKm.toLocaleString('id-ID')} km</span>
                        <span className="text-cloud-300">/</span>
                        <span>± {flightTime}</span>
                    </div>

                    <button
                        type="button"
                        onClick={handleRecenter}
                        title="Pusatkan Peta Rute"
                        className="w-7 h-7 rounded-lg bg-cloud-50 hover:bg-cloud-100 border border-cloud-200 text-cloud-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Real Interactive Leaflet Map */}
            <div
                ref={mapContainerRef}
                data-lenis-prevent
                className="w-full h-48 sm:h-56 rounded-xl border border-cloud-200 shadow-inner z-10"
                style={{ background: '#f8fafc' }}
            />
        </div>
    );
}
