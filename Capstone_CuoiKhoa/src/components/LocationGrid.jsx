export default function LocationGrid({ locationList = [], onSelectLocation }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
      {locationList.map((location) => (
        <div
          key={location.id}
          onClick={() => onSelectLocation?.(location.id)}
          className="flex items-center gap-3.5 p-2.5 rounded-xl border border-slate-100 hover:shadow-md cursor-pointer transition bg-white"
        >
          <img
            src={location.hinhAnh}
            alt={location.tenViTri}
            className="w-16 h-16 rounded-lg object-cover shrink-0 bg-slate-100"
          />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-800 truncate">
              {location.tinhThanh}
            </h3>
            <p className="text-xs text-slate-500 truncate">
              {location.tenViTri}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}