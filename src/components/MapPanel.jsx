import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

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

export default function MapPanel({ issues, locality, dark, ui = {} }) {
  const center = [locality.lat || 12.9716, locality.lng || 77.6412];

  return (
    <div className="bg-white dark:bg-slate-800/95 rounded-3xl border border-slate-100/80 dark:border-slate-700 shadow-[0_14px_50px_-24px_rgba(15,23,42,0.35)] overflow-hidden backdrop-blur-sm">
      <div className="relative overflow-hidden border-b border-slate-100 dark:border-slate-700">
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a237e]/6 via-transparent to-emerald-500/6 pointer-events-none" />
        <div className="relative p-4 flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
          <div>
            <h3 className="font-extrabold text-slate-800 dark:text-white flex items-center gap-2 text-[15px]">
              <span className="w-8 h-8 rounded-xl bg-[#1a237e]/10 dark:bg-[#1a237e]/20 flex items-center justify-center">
                <MapPin size={16} className="text-orange-500" />
              </span>
              {ui.localityMap || 'Locality Map'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{locality.name} · {locality.ward}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-orange-700 bg-orange-50 dark:bg-orange-500/10 dark:text-orange-300 px-2.5 py-1 rounded-full border border-orange-200/80 dark:border-orange-500/20">● {ui.pending || 'Pending'}</span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-blue-700 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-300 px-2.5 py-1 rounded-full border border-blue-200/80 dark:border-blue-500/20">● {ui.verified || 'Verified'}</span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-700 bg-green-50 dark:bg-green-500/10 dark:text-green-300 px-2.5 py-1 rounded-full border border-green-200/80 dark:border-green-500/20">● {ui.solved || 'Solved'}</span>
          </div>
        </div>
      </div>

      <div className="p-3 bg-slate-50/60 dark:bg-slate-900/30">
        <div className="rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 shadow-inner bg-slate-100 dark:bg-slate-900">
          <div className="h-[260px]">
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
                    {issue.status === 'Pending' ? (ui.pending || 'Pending') : issue.status === 'Verified' ? (ui.verified || 'Verified') : (ui.solved || 'Solved')}
                  </span>
                  <span className="text-xs text-slate-400 ml-2">→ {issue.authority}</span>
                </div>
              </Popup>
            </Marker>
          ))}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Stats footer */}
      <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-700 grid grid-cols-3 gap-2 text-center bg-white dark:bg-slate-800">
        {[
          { label: ui.pending || 'Pending', val: issues.filter(i => i.status === 'Pending').length, color: 'text-orange-600' },
          { label: ui.verified || 'Verified', val: issues.filter(i => i.status === 'Verified').length, color: 'text-blue-600' },
          { label: ui.solved || 'Solved', val: issues.filter(i => i.status === 'Solved').length, color: 'text-green-600' },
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
