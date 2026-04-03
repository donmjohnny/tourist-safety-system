import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polygon, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; 
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase'; 

import toast, { Toaster } from 'react-hot-toast';

const Map = () => {
  const [mapType, setMapType] = useState('normal');
  const [travellers, setTravellers] = useState([]); 
  
  // NEW: State to hold the actual map instance so we can move the camera programmatically
  const [mapRef, setMapRef] = useState(null);
  
  const prevZones = useRef({}); 

  const centerPoint = [10.0103, 76.4532];
  
  const normalTiles = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const satelliteTiles = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

  const dangerZone = [[10.0118, 76.4517], [10.0118, 76.4547], [10.0088, 76.4547], [10.0088, 76.4517]];
  const warningZone = [[10.0111, 76.4524], [10.0111, 76.4540], [10.0095, 76.4540], [10.0095, 76.4524]];
  const safeZone = [[10.0106, 76.4529], [10.0106, 76.4535], [10.0100, 76.4535], [10.0100, 76.4529]];

  useEffect(() => {
    const usersRef = collection(db, "active_users");

    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const activeData = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        
        if (data.latitude && data.longitude) {
          const userId = doc.id;
          const newZone = data.currentZone || "green";
          const trekkerName = data.fullName || data.name || "Unknown Trekker";
          const trekkerPhone = data.phone || "No Number";

          const lastZone = prevZones.current[userId];
          
          if (lastZone && lastZone !== newZone) {
            if (newZone === 'red') {
              toast.error(`🚨 CRITICAL: ${trekkerName} entered DANGER ZONE! \n📞 ${trekkerPhone}`, {
                duration: 6000,
                style: { background: '#C85A54', color: '#fff', fontWeight: 'bold' }
              });
            } else if (newZone === 'yellow') {
              toast(`⚠️ WARNING: ${trekkerName} entered CAUTION ZONE!`, {
                duration: 5000,
                icon: '⚠️',
                style: { background: '#D9A648', color: '#fff', fontWeight: 'bold' }
              });
            } else if (newZone === 'green') {
              toast.success(`✅ ${trekkerName} returned to Safe Zone.`, {
                duration: 4000,
                style: { background: '#698C5A', color: '#fff', fontWeight: 'bold' }
              });
            }
          }

          prevZones.current[userId] = newZone;

          activeData.push({
            id: userId,
            name: trekkerName,
            phone: trekkerPhone,
            coords: [data.latitude, data.longitude],
            zone: newZone
          });
        }
      });
      
      setTravellers(activeData);
    }, (error) => {
      console.error("Error fetching live map data:", error);
    });

    return () => unsubscribe();
  }, []);

  const getStatusColor = (zone) => {
    if (zone === "red") return "#C85A54";      
    if (zone === "yellow") return "#D9A648";   
    return "#698C5A";                          
  };

  const getStatusText = (zone) => {
    if (zone === "red") return "RESTRICTED AREA";
    if (zone === "yellow") return "WARNING ZONE";
    return "SAFE ZONE";
  };

  // NEW: The cinematic fly-back function
  const handleRecenter = () => {
    if (mapRef) {
      mapRef.flyTo(centerPoint, 17, {
        duration: 1.5 // Takes 1.5 seconds to glide back
      });
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      
      <Toaster position="top-right" reverseOrder={false} />

      <style>
        {`
          path.leaflet-interactive {
            transition: all 1.5s ease-in-out !important;
          }
        `}
      </style>

      {/* Control Buttons Container */}
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 1000, display: 'flex', gap: '10px' }}>
        
        {/* NEW RECENTER BUTTON */}
        <button 
          onClick={handleRecenter}
          style={{
            padding: '10px 18px', border: 'none', borderRadius: '20px', fontWeight: '600', cursor: 'pointer',
            boxShadow: '0 5px 15px rgba(0,0,0,0.1)', transition: '0.3s',
            background: 'white', color: '#1B3A1B', display: 'flex', alignItems: 'center', gap: '5px'
          }}
        >
          📍 Recenter
        </button>

        <button 
          onClick={() => setMapType('normal')}
          style={{
            padding: '10px 18px', border: 'none', borderRadius: '20px', fontWeight: '600', cursor: 'pointer',
            boxShadow: '0 5px 15px rgba(0,0,0,0.1)', transition: '0.3s',
            background: mapType === 'normal' ? 'var(--dusty-olive, #698C5A)' : 'white',
            color: mapType === 'normal' ? 'white' : '#333'
          }}
        >
          Normal
        </button>
        <button 
          onClick={() => setMapType('satellite')}
          style={{
            padding: '10px 18px', border: 'none', borderRadius: '20px', fontWeight: '600', cursor: 'pointer',
            boxShadow: '0 5px 15px rgba(0,0,0,0.1)', transition: '0.3s',
            background: mapType === 'satellite' ? 'var(--dusty-olive, #698C5A)' : 'white',
            color: mapType === 'satellite' ? 'white' : '#333'
          }}
        >
          Satellite
        </button>
      </div>

      <MapContainer 
        center={centerPoint} 
        zoom={17} 
        zoomControl={false}
        ref={setMapRef} // <-- Connects the map instance to our state
        style={{ width: '100%', height: 'calc(100vh - 6rem)', borderRadius: '30px', zIndex: 1 }}
      >
        <TileLayer 
          url={mapType === 'normal' ? normalTiles : satelliteTiles} 
          maxZoom={19} 
        />

        <Polygon positions={dangerZone} pathOptions={{ color: '#C85A54', fillOpacity: 0.2, weight: 2 }} />
        <Polygon positions={warningZone} pathOptions={{ color: '#D9A648', fillOpacity: 0.3, weight: 2 }} />
        <Polygon positions={safeZone} pathOptions={{ color: '#698C5A', fillOpacity: 0.4, weight: 2 }} />

        {travellers.map((t) => (
          <CircleMarker 
            key={t.id} 
            center={t.coords} 
            pathOptions={{ 
              color: 'white', 
              fillColor: getStatusColor(t.zone), 
              fillOpacity: 1, 
              weight: 2 
            }} 
            radius={8}
          >
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '130px' }}>
                <b style={{ fontSize: '1.2rem', color: '#333' }}>{t.name}</b><br/>
                <div style={{ padding: '5px 0', borderBottom: '1px solid #eee', marginBottom: '5px' }}>
                  <span style={{ color: '#555', fontSize: '0.85rem', fontWeight: 'bold' }}>📞 {t.phone}</span><br/>
                </div>
                <span style={{ color: '#888', fontSize: '0.7rem' }}>ID: ET-2026-{t.id.substring(0, 4).toUpperCase()}</span><br/>
                
                <span style={{ 
                  display: 'inline-block', marginTop: '5px', padding: '4px 10px', 
                  borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold', color: 'white',
                  background: getStatusColor(t.zone)
                }}>
                  {getStatusText(t.zone)}
                </span>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};

export default Map;