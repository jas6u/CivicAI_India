import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
<<<<<<< HEAD
import { MapPin } from 'lucide-react';
=======
import { MapPin, Filter } from 'lucide-react';
>>>>>>> c3db13f (feat: initialize project with React, Vite, Tailwind CSS, and core civic issue management components)

// Fix marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const coloredIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const STATUS_ICONS = {
  Pending: coloredIcon('orange'),
  Verified: coloredIcon('blue'),
  Solved: coloredIcon('green'),
};

export default function MapPanel({ issues, locality, dark }) {
  const center = [locality.lat || 12.9716, locality.lng || 77.6412];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="p-4 flex justify-between items-center border-b border-slate-100 dark:border-slate-700">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <MapPin size={16} className="text-orange-500" /> Locality Map
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{locality.name} · {locality.ward}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-full border border-orange-200">● Pending</span>
          <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full border border-blue-200">● Verified</span>
          <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-200">● Solved</span>
        </div>
      </div>

      <div className="h-[280px]">
        <MapContainer center={center} zoom={15} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url={dark
              ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
              : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'}
          />
          {issues.filter(i => i.category !== 'Personal').map(issue => (
            <Marker key={issue.id} position={[issue.lat, issue.lng]} icon={STATUS_ICONS[issue.status] || STATUS_ICONS.Pending}>
              <Popup>
                <div className="font-sans text-sm min-w-[150px]">
                  <strong className="block text-slate-800">{issue.title}</strong>
                  <span className="text-xs text-slate-500">{issue.location}</span>
                  <br />
                  <span className={`text-xs font-bold ${issue.status === 'Solved' ? 'text-green-600' : issue.status === 'Verified' ? 'text-blue-600' : 'text-orange-600'}`}>
                    {issue.status}
                  </span>
                  <span className="text-xs text-slate-400 ml-2">→ {issue.authority}</span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Stats footer */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Pending', val: issues.filter(i => i.status === 'Pending').length, color: 'text-orange-600' },
          { label: 'Verified', val: issues.filter(i => i.status === 'Verified').length, color: 'text-blue-600' },
          { label: 'Solved', val: issues.filter(i => i.status === 'Solved').length, color: 'text-green-600' },
        ].map(({ label, val, color }) => (
          <div key={label}>
            <p className={`text-xl font-extrabold ${color}`}>{val}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
