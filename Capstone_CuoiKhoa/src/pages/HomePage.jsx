import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getLocationList } from "../services/locationService";
import HeaderBar from "../components/HeaderBar";
import SearchBar from "../components/SearchBar";
import LocationGrid from "../components/LocationGrid";
import FooterSection from "../components/FooterSection";
import RegisterModal from "../components/RegisterModal";
import LoginModal from "../components/LoginModal";
import "../styles/homePage.scss";

const heroVideoUrl =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4";

const heroPosterUrl =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80";

const categoryList = [
  {
    title: "Toàn bộ nhà",
    image:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Chỗ ở độc đáo",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Trang trại và thiên nhiên",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Cho phép mang theo thú cưng",
    image:
      "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80",
  },
];

const filterTags = [
  "Loại nơi ở",
  "Giá",
  "Đặt ngay",
  "Phòng và phòng ngủ",
  "Bộ lọc khác",
];

export default function HomePage() {
  const [locationList, setLocationList] = useState([]);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [authTick, setAuthTick] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    const locations = await getLocationList();
    setLocationList(locations);
  };

  const handleSearch = (searchForm) => {
    if (searchForm?.locationId) {
      navigate(`/rooms/${searchForm.locationId}`);
      return;
    }

    const keyword = (searchForm?.location || "").trim().toLowerCase();
    if (!keyword) {
      navigate("/rooms");
      return;
    }

    const matched = locationList.find(
      (loc) =>
        loc.tenViTri?.toLowerCase().includes(keyword) ||
        loc.tinhThanh?.toLowerCase().includes(keyword)
    );
    navigate(matched ? `/rooms/${matched.id}` : "/rooms");
  };

  const handleSelectLocation = (locationOrId) => {
    const id =
      typeof locationOrId === "object" ? locationOrId?.id : locationOrId;
    navigate(id ? `/rooms/${id}` : "/rooms");
  };

  const handleSwitchToRegister = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="HeroSection flex flex-col justify-between pt-20">
        <video
          className="HeroSection__video"
          poster={heroPosterUrl}
          autoPlay
          loop
          muted
          playsInline
        >
          <source src={heroVideoUrl} type="video/mp4" />
        </video>
        <div className="HeroSection__overlay" />

        <HeaderBar
          isTransparent
          authTick={authTick}
          onOpenLogin={() => setIsLoginOpen(true)}
          onOpenRegister={() => setIsRegisterOpen(true)}
        />

        <div className="Container80 pt-16 pb-32 relative z-10">
          <h1 className="BrandTitle text-5xl md:text-6xl font-bold mb-2">
            Cyberbnb
          </h1>
          <p className="text-white text-xl md:text-2xl font-medium">
            Belong anywhere
          </p>
        </div>

        <div className="HeroSection__accent" />
        <div className="HeroSection__wave" />
      </section>

      <div className="Container80 -mt-7 relative z-20">
        <SearchBar locationList={locationList} onSearch={handleSearch} />
      </div>

      <main className="Container80 pt-8 space-y-12">
        <div className="flex flex-wrap justify-center gap-2.5">
          {filterTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => navigate("/rooms")}
              className="px-4 py-1.5 rounded-full border border-slate-200 text-xs text-slate-700 hover:border-slate-400 transition"
            >
              {tag}
            </button>
          ))}
        </div>

        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Khám phá những điểm đến gần đây
          </h2>
          <LocationGrid
            locationList={locationList}
            onSelectLocation={handleSelectLocation}
          />
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-800 mb-5">Ở bất cứ đâu</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categoryList.map((category) => (
              <div
                key={category.title}
                onClick={() => navigate("/rooms")}
                className="cursor-pointer group rounded-xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition"
              >
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-52 object-cover group-hover:scale-105 transition duration-300"
                />
                <div className="p-3.5 bg-white">
                  <p className="text-sm font-semibold text-slate-800">
                    {category.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <FooterSection />

      {isLoginOpen && (
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToRegister={handleSwitchToRegister}
          onLoginSuccess={() => setAuthTick((prev) => prev + 1)}
        />
      )}

      {isRegisterOpen && (
        <RegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
        />
      )}
    </div>
  );
}