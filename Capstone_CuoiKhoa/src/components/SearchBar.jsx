import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBan, faMagnifyingGlass, faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";

const quickPresets = [
  { label: "Today", range: "08/12/2026 - 08/12/2026" },
  { label: "Yesterday", range: "07/12/2026 - 07/12/2026" },
  { label: "This Week", range: "06/12/2026 - 12/12/2026" },
  { label: "Last Week", range: "29/11/2026 - 05/12/2026" },
  { label: "This Month", range: "01/12/2026 - 31/12/2026" },
  { label: "Last Month", range: "01/11/2026 - 30/11/2026" },
];

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function MonthCalendar({ year, monthIndex, startDay, endDay, onPickDay }) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ key: `empty-${monthIndex}-${i}`, day: null });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ key: `${year}-${monthIndex}-${d}`, day: d });
  }

  return (
    <div>
      <p className="text-xs font-semibold text-slate-600 mb-2">
        {new Date(year, monthIndex).toLocaleString("en-US", { month: "short" })} {year}
      </p>
      <div className="grid grid-cols-7 text-center text-[11px] text-slate-400 mb-1">
        {weekDays.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
        {cells.map((cell) => {
          const inRange =
            cell.day && startDay && endDay && cell.day >= startDay && cell.day <= endDay;
          return (
            <button
              type="button"
              key={cell.key}
              disabled={!cell.day}
              onClick={() => cell.day && onPickDay(cell.day)}
              className={`py-1.5 rounded ${
                !cell.day
                  ? "invisible"
                  : inRange
                  ? "bg-slate-400 text-white font-semibold"
                  : "hover:bg-slate-100 text-slate-700"
              }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SearchBar({ locationList = [], onSearch }) {
  const [activePopup, setActivePopup] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState(1);
  const [dateRange, setDateRange] = useState("01/11/2026 - 30/11/2026");
  const [activePreset, setActivePreset] = useState("Last Month");
  const [guestCount, setGuestCount] = useState(1);
  const [hasGuestSelected, setHasGuestSelected] = useState(false);

  const togglePopup = (name) => {
    setActivePopup(activePopup === name ? null : name);
  };

  const handleSelectLocationItem = (item) => {
    if (!item) {
      setSelectedLocation("");
      setSelectedLocationId(1);
    } else {
      setSelectedLocation(item.tinhThanh);
      setSelectedLocationId(item.id);
    }
    setActivePopup(null);
  };

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.label);
    setDateRange(preset.range);
    setActivePopup(null);
  };

  const handlePickCalendarDay = (day) => {
    const padded = String(day).padStart(2, "0");
    setDateRange(`${padded}/11/2026 - 30/11/2026`);
  };

  const handleChangeGuest = (delta) => {
    const next = Math.max(1, guestCount + delta);
    setGuestCount(next);
    setHasGuestSelected(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setActivePopup(null);
    onSearch({
      location: selectedLocation,
      locationId: selectedLocationId,
      dateRange,
      guests: guestCount,
    });
  };

  return (
    <div className="relative">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-full shadow-lg border border-slate-200 px-7 py-2.5 flex items-center justify-between text-slate-700"
      >
        <div
          onClick={() => togglePopup("location")}
          className="flex-1 text-center cursor-pointer py-1"
        >
          <p className="text-xs font-bold text-slate-800">Địa điểm</p>
          <p className="text-xs text-slate-400 mt-0.5">
            {selectedLocation || "Bạn sắp đi đâu?"}
          </p>
        </div>

        <div className="h-8 w-px bg-slate-200" />

        <div
          onClick={() => togglePopup("date")}
          className="flex-1 text-center cursor-pointer py-1"
        >
          <p className="text-xs font-semibold text-slate-700">{dateRange}</p>
        </div>

        <div className="h-8 w-px bg-slate-200" />

        <div className="flex-1 flex items-center justify-end gap-4 py-1">
          <button
            type="button"
            onClick={() => togglePopup("guest")}
            className="text-xs font-medium text-slate-700"
          >
            {hasGuestSelected ? `${guestCount} khách` : "Thêm khách"}
          </button>
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-rose-400 hover:bg-rose-500 text-white flex items-center justify-center text-xs transition shrink-0"
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
        </div>
      </form>

      {activePopup === "location" && (
        <div className="absolute left-0 mt-2 w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-5 z-30">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Tìm kiếm địa điểm</h3>
          <div className="grid grid-cols-3 gap-4 text-center text-xs">
            <button
              type="button"
              onClick={() => handleSelectLocationItem(null)}
              className="flex flex-col items-center gap-1.5 group"
            >
              <div className="w-16 h-16 rounded-xl border border-slate-200 flex items-center justify-center text-slate-300 group-hover:border-slate-400">
                <FontAwesomeIcon icon={faBan} size="xl" />
              </div>
              <span className="text-slate-400 font-medium">None</span>
            </button>

            {locationList.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => handleSelectLocationItem(item)}
                className="flex flex-col items-center gap-1.5 group"
              >
                <img
                  src={item.hinhAnh}
                  alt={item.tinhThanh}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 group-hover:scale-105 transition"
                />
                <span className="text-slate-700 font-medium">{item.tinhThanh}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activePopup === "date" && (
        <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-full max-w-2xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-30">
          <div className="grid grid-cols-12">
            <div className="col-span-4 border-r border-slate-200 py-3 text-xs">
              {quickPresets.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full text-left px-4 py-2.5 ${
                    activePreset === preset.label
                      ? "text-rose-500 font-medium bg-rose-50/40"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="col-span-8 p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-slate-100 p-2 rounded-lg text-xs">
                <div className="bg-white border border-rose-400 rounded px-3 py-2 text-center font-medium text-slate-700">
                  Nov 1, 2026
                </div>
                <div className="bg-white border border-slate-200 rounded px-3 py-2 text-center text-slate-500">
                  Nov 30, 2026
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <MonthCalendar
                  year={2026}
                  monthIndex={10}
                  startDay={1}
                  endDay={30}
                  onPickDay={handlePickCalendarDay}
                />
                <MonthCalendar
                  year={2026}
                  monthIndex={11}
                  startDay={null}
                  endDay={null}
                  onPickDay={handlePickCalendarDay}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activePopup === "guest" && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-full shadow-lg border border-slate-200 px-5 py-2.5 flex items-center justify-between z-30">
          <span className="text-sm font-medium text-slate-700">Khách</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleChangeGuest(-1)}
              className="w-7 h-7 rounded-full bg-rose-200 hover:bg-rose-300 text-white flex items-center justify-center text-xs"
            >
              <FontAwesomeIcon icon={faMinus} />
            </button>
            <span className="text-sm font-semibold text-slate-800 w-4 text-center">
              {guestCount}
            </span>
            <button
              type="button"
              onClick={() => handleChangeGuest(1)}
              className="w-7 h-7 rounded-full bg-rose-400 hover:bg-rose-500 text-white flex items-center justify-center text-xs"
            >
              <FontAwesomeIcon icon={faPlus} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}