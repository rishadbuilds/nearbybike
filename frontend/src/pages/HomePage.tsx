import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Bike, Check, ChevronDown, CircleHelp, Compass, Heart, MapPin, Menu,
  Moon, Search, ShieldCheck, Sparkles, Star, Sun, Users, Wallet, X, Zap,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useListings } from "../features/listings/useListings";
import { listings as sampleListings, type Listing, type VehicleCategory } from "../features/listings/listings";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { signOut } from "../features/auth/authSlice";

const categories: Array<VehicleCategory | "All"> = ["All", "Bike", "Scooter", "Car"];
const categoryLabels: Record<VehicleCategory | "All", string> = {
  All: "All rides",
  Bike: "Bikes",
  Scooter: "Scooters",
  Car: "Cars",
};

const testimonials = [
  { quote: "Found a bike ten minutes from my place. The whole process felt ridiculously easy.", name: "Aarav N.", detail: "Renter in Bengaluru", avatar: "AN" },
  { quote: "My scooter earns while I’m at work. I love knowing it’s helping someone get around.", name: "Meera S.", detail: "Vehicle owner", avatar: "MS" },
  { quote: "No awkward calls, no long waits. Just picked my car and got on with the weekend.", name: "Kabir R.", detail: "Renter in Pune", avatar: "KR" },
];

function Header({ dark, onTheme }: { dark: boolean; onTheme: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useAppSelector((state) => state.auth.user);
  const authStatus = useAppSelector((state) => state.auth.status);
  const dispatch = useAppDispatch();
  const navigation = (
    <>
      <a className="transition hover:text-forest" href="#home">Home</a>
      <a className="transition hover:text-forest" href="#explore">Explore Vehicles</a>
      <a className="transition hover:text-forest" href="#how-it-works">How It Works</a>
      <a className="transition hover:text-forest" href="#for-owners">List Your Bike</a>
    </>
  );
  const accountLinks = user ? (
    <>
      <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
      <a href="#my-bookings" onClick={() => setMenuOpen(false)}>My Bookings</a>
      <a href="#my-listings" onClick={() => setMenuOpen(false)}>My Listings</a>
      <a href="#messages" onClick={() => setMenuOpen(false)}>Messages</a>
      <a href="#notifications" onClick={() => setMenuOpen(false)}>Notifications</a>
      <button className="text-left font-semibold text-rose-700" onClick={() => { setMenuOpen(false); void dispatch(signOut()); }}>Log out</button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
      <Link to="/login?mode=register" onClick={() => setMenuOpen(false)}>Register</Link>
    </>
  );
  return (
    <header className="relative z-20 border-b border-black/[.045] bg-canvas">
      <div className="container-wide flex h-[76px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-[21px] font-extrabold tracking-[-.06em] text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-[13px] bg-forest text-leaf"><Bike size={21} strokeWidth={2.2} /></span>
          Nearby<span className="-ml-2 text-forest">Bike</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#5d6a61] lg:flex">{navigation}</nav>
        <div className="hidden items-center gap-3 md:flex">
          <button onClick={onTheme} className="grid h-10 w-10 place-items-center rounded-full text-[#627067] transition hover:bg-black/5" aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          {user ? (
            <div className="flex items-center gap-3">
              <a href="#my-bookings" className="hidden text-sm font-semibold text-ink hover:text-forest xl:inline">My Bookings</a>
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-soft px-3 py-2 text-sm font-semibold text-ink">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#e5efd9] text-xs font-extrabold text-forest">{user.name.slice(0, 1).toUpperCase()}</span>
                  {user.name.split(" ")[0]} <ChevronDown size={14} />
                </summary>
                <div className="absolute right-0 top-full z-30 mt-2 grid min-w-48 gap-1 rounded-2xl border border-soft bg-canvas p-2 text-sm shadow-soft">
                  <Link to="/profile" className="rounded-xl px-3 py-2 hover:bg-black/5">Profile</Link>
                  {["My Listings", "Messages", "Notifications"].map((item) => <a key={item} href={`#${item.toLowerCase().replaceAll(" ", "-")}`} className="rounded-xl px-3 py-2 hover:bg-black/5">{item}</a>)}
                  <button className="rounded-xl px-3 py-2 text-left font-semibold text-rose-700 hover:bg-rose-50" onClick={() => void dispatch(signOut())}>Log out</button>
                </div>
              </details>
            </div>
          ) : authStatus === "loading" ? null : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-semibold text-ink hover:text-forest">Login</Link>
              <Link to="/login?mode=register"><Button size="sm">Register <ArrowUpRight size={15} /></Button></Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 md:hidden">
          <button onClick={onTheme} className="grid h-10 w-10 place-items-center rounded-full text-[#627067]" aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button onClick={() => setMenuOpen((value) => !value)} className="grid h-10 w-10 place-items-center rounded-full" aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </div>
      {menuOpen && <div className="absolute left-0 right-0 top-full border-t border-soft bg-canvas px-6 py-5 shadow-soft md:hidden">
        <nav className="container-wide flex flex-col gap-4 text-sm font-semibold">
          {navigation}
          <div className="grid gap-4 border-t border-soft pt-4">{accountLinks}</div>
        </nav>
      </div>}
    </header>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="surface lift overflow-hidden rounded-[22px] border border-[#e8ece5] bg-white">
      <div className="relative h-[205px] overflow-hidden bg-[#e7ebe3]">
        <img className="h-full w-full object-cover transition duration-500 hover:scale-[1.04]" src={`https://images.unsplash.com/${listing.image}?auto=format&fit=crop&w=900&q=82`} alt={listing.name} />
        {listing.badge && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-forest shadow-sm">{listing.badge}</span>}
        <button className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink backdrop-blur transition hover:text-rose-500" aria-label={`Save ${listing.name}`}><Heart size={17} /></button>
        <span className="absolute bottom-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">{listing.category}</span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[16px] font-bold leading-snug">{listing.name}</h3>
          <span className="flex shrink-0 items-center gap-1 text-xs font-bold"><Star size={14} className="fill-[#edb84c] text-[#edb84c]" />{listing.rating.toFixed(1)} <span className="font-normal text-[#88938a]">({listing.reviews})</span></span>
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#77847a]"><MapPin size={13} />{listing.location}</p>
        <div className="mt-5 flex items-center justify-between border-t border-[#edf0eb] pt-4">
          <p><span className="font-display text-lg font-extrabold">₹{listing.price.toLocaleString("en-IN")}</span><span className="ml-1 text-xs text-[#829087]">/ day</span></p>
          <button className="flex items-center gap-1 text-xs font-bold text-forest hover:gap-2">View details <ArrowRight size={14} /></button>
        </div>
      </div>
    </article>
  );
}

function HomePage() {
  const [dark, setDark] = useState(() => window.localStorage.getItem("nearbybike-theme") === "dark");
  const [category, setCategory] = useState<VehicleCategory | "All">("All");
  const [locationInput, setLocationInput] = useState("");
  const [location, setLocation] = useState("");
  const [categoryInput, setCategoryInput] = useState<VehicleCategory | "All">("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const { data: results, isLoading, isError, refetch } = useListings(category, location);
  const featured = useMemo(() => results?.slice(0, 3) ?? [], [results]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    window.localStorage.setItem("nearbybike-theme", dark ? "dark" : "light");
  }, [dark]);
  const toggleTheme = () => setDark((value) => !value);
  const runSearch = () => {
    setCategory(categoryInput);
    setLocation(locationInput);
    setSearchOpen(false);
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      <Header dark={dark} onTheme={toggleTheme} />
      <main>
        <section id="home" className="container-wide relative mt-5 overflow-hidden rounded-[28px] bg-[#19392a] text-white sm:mt-7 sm:rounded-[34px]">
          <div className="hero-image absolute inset-0 bg-cover bg-center" />
          <div className="relative grid min-h-[575px] items-center px-6 py-12 sm:px-12 lg:min-h-[590px] lg:px-[72px]">
            <div className="max-w-[620px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[11px] font-bold tracking-[.13em] text-white/90 backdrop-blur"><Sparkles size={14} className="text-leaf" /> THE CITY, ON YOUR TERMS</span>
              <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.08] tracking-[-.045em] sm:text-[58px] lg:text-[68px]">Find Your Perfect Ride,<br /><span className="text-leaf">Right Around You.</span></h1>
              <p className="mt-5 max-w-[410px] text-base leading-7 text-white/75 sm:text-lg">Good rides, great days. Discover bikes, scooters and cars shared by people right around you.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#explore"><Button variant="light" size="lg">Explore rides <ArrowDown size={16} /></Button></a>
                <span className="flex items-center gap-2 px-2 text-xs text-white/75"><span className="flex -space-x-2">{["photo-1534528741775-53994a69daeb", "photo-1500648767791-00dcc994a43e", "photo-1531123897727-8f129e1688ce"].map((image) => <img key={image} className="h-7 w-7 rounded-full border-2 border-[#41604b] object-cover" src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=64&q=70`} alt="" />)}</span> Join 12k+ happy riders</span>
              </div>
            </div>
            <div className="absolute bottom-6 right-7 hidden items-center gap-3 text-right text-xs text-white/65 lg:flex"><span>Made for your<br />kind of getting there</span><span className="grid h-10 w-10 place-items-center rounded-full border border-white/25"><Compass size={18} /></span></div>
          </div>
        </section>

        <section className="container-wide relative z-10 -mt-7 sm:-mt-9">
          <div className="surface rounded-[20px] border border-[#e9ede6] bg-white p-3 shadow-soft sm:rounded-[24px] sm:p-4">
            <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto] md:items-center">
              <label className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-[#f7f9f5]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eef4e9] text-forest"><MapPin size={19} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-[.12em] text-[#89958b]">Where</span><Field className="border-0 !bg-transparent !px-0 !py-1 !shadow-none !ring-0" value={locationInput} onChange={(event) => setLocationInput(event.target.value)} placeholder="City, neighborhood or pin" aria-label="Location" /></span>
              </label>
              <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-[#f7f9f5]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eef4e9] text-forest"><Bike size={19} /></span>
                <label className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-[.12em] text-[#89958b]">Ride type</span><select value={categoryInput} onChange={(event) => setCategoryInput(event.target.value as VehicleCategory | "All")} className="w-full cursor-pointer bg-transparent py-1 text-sm font-semibold text-ink outline-none"><option value="All">Any ride</option><option value="Bike">Bikes</option><option value="Scooter">Scooters</option><option value="Car">Cars</option></select></label>
              </div>
              <Button onClick={runSearch} size="lg" className="h-[54px] rounded-2xl px-7"><Search size={18} /> <span className="md:hidden lg:inline">Find a ride</span></Button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 px-3 pb-1 pt-2 text-xs text-[#829087]">
              <span className="mr-1 font-semibold">Popular:</span>
              {["Bengaluru", "Pune", "Mumbai"].map((city) => <button key={city} onClick={() => { setLocationInput(city); setLocation(city); }} className="rounded-full border border-[#e8ede6] px-3 py-1.5 transition hover:border-forest hover:text-forest">{city}</button>)}
              <button onClick={() => setSearchOpen((value) => !value)} className="ml-auto flex items-center gap-1 font-semibold text-forest md:hidden">{searchOpen ? "Hide filters" : "More options"}<ChevronDown size={14} /></button>
            </div>
            {searchOpen && <div className="px-3 pb-2 text-xs text-[#829087]">Choose a ride type and location above, then find your nearby match.</div>}
          </div>
        </section>

        <section id="explore" className="container-wide scroll-mt-8 py-20 sm:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div><span className="eyebrow text-[10px] font-extrabold text-forest">A good place to start</span><h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[40px]">Popular nearby vehicles</h2><p className="mt-2 text-sm text-[#7d8980]">Handpicked rides for wherever the day takes you.</p></div>
            <a href="#explore" className="flex items-center gap-2 text-sm font-bold text-forest hover:gap-3">See all rides <ArrowRight size={16} /></a>
          </div>
          <div className="no-scrollbar mt-8 flex gap-2 overflow-auto pb-2">
            {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${category === item ? "bg-forest text-white" : "border border-[#e1e7de] bg-white text-[#657168] hover:border-forest hover:text-forest"}`}>{categoryLabels[item]}</button>)}
          </div>
          {isLoading ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="animate-pulse overflow-hidden rounded-[22px] border border-[#e8ece5] bg-white"><div className="h-[205px] bg-[#e8ece5]" /><div className="space-y-3 p-5"><div className="h-4 w-2/3 rounded bg-[#e8ece5]" /><div className="h-3 w-1/2 rounded bg-[#eef1ec]" /><div className="h-6 w-full rounded bg-[#eef1ec]" /></div></div>)}</div>
            : isError ? <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center"><CircleHelp className="mx-auto text-red-500" /><p className="mt-3 font-bold text-red-900">We couldn’t load rides just now.</p><Button className="mt-4" onClick={() => void refetch()}>Try again</Button></div>
            : featured.length ? <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
            : <div className="mt-5 rounded-2xl border border-dashed border-[#dce4d9] bg-white/60 px-6 py-12 text-center"><MapPin className="mx-auto text-forest" /><h3 className="mt-3 font-display text-xl font-bold">No rides found just yet</h3><p className="mt-2 text-sm text-[#7d8980]">Try a nearby city or choose another ride type.</p><Button variant="outline" className="mt-5" onClick={() => { setLocation(""); setLocationInput(""); setCategory("All"); setCategoryInput("All"); }}>Clear filters</Button></div>}
        </section>

        <section id="how-it-works" className="section-soft bg-[#edf2e9] py-20 sm:py-24">
          <div className="container-wide">
            <div className="mx-auto max-w-xl text-center"><span className="eyebrow text-[10px] font-extrabold text-forest">No complicated detours</span><h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[40px]">Your next ride in 3 easy steps</h2><p className="mt-3 text-sm leading-6 text-[#77847a]">Less planning. More going. It really is that simple.</p></div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {[{ n: "01", icon: Search, title: "Find your fit", text: "Explore nearby bikes, scooters and cars. Filter by what matters to you." }, { n: "02", icon: Check, title: "Book in a few taps", text: "Choose your dates, send a request and get ready to roll." }, { n: "03", icon: Zap, title: "Go your own way", text: "Meet your host, pick up your ride and make the day yours." }].map(({ n, icon: Icon, title, text }) => <article key={n} className="surface rounded-[22px] border border-[#e1e8dd] bg-white p-7"><div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eef4e9] text-forest"><Icon size={21} /></span><span className="font-display text-sm font-bold text-[#a8b7a4]">{n}</span></div><h3 className="mt-6 font-display text-xl font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#77847a]">{text}</p></article>)}
            </div>
          </div>
        </section>

        <section id="featured-listings" className="container-wide py-20 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><span className="eyebrow text-[10px] font-extrabold text-forest">A little extra special</span><h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[40px]">Featured listings</h2><p className="mt-2 text-sm text-[#7d8980]">Rider favorites and new finds from around the city.</p></div>
            <a href="#explore" className="flex items-center gap-2 text-sm font-bold text-forest hover:gap-3">Browse nearby vehicles <ArrowRight size={16} /></a>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {sampleListings.filter((listing) => listing.badge).slice(0, 2).map((listing) => <ListingCard key={`featured-${listing.id}`} listing={listing} />)}
          </div>
        </section>

        <section id="for-owners" className="container-wide grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div className="relative min-h-[360px] overflow-hidden rounded-[28px] bg-[#dfe8dc] sm:min-h-[440px]">
            <img className="absolute inset-0 h-full w-full object-cover" src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85" alt="Motorbike ready for a weekend ride" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#112c1e]/65 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-soft backdrop-blur">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#eef4e9] text-forest"><Wallet size={19} /></span>
              <span><span className="block text-xs text-[#738077]">Your ride can earn</span><strong className="font-display text-lg">₹18,500 <small className="font-sans text-xs font-medium text-[#738077]">/ month*</small></strong></span>
            </div>
          </div>
          <div className="lg:pl-7">
            <span className="eyebrow text-[10px] font-extrabold text-forest">For the people with the keys</span>
            <h2 className="mt-3 max-w-lg font-display text-3xl font-extrabold leading-tight tracking-[-.04em] sm:text-[42px]">Your vehicle has places to be. <span className="text-forest">And money to make.</span></h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#77847a]">Share your ride on your schedule. We make it simple to meet responsible renters and earn from the time your vehicle is parked.</p>
            <div className="mt-7 space-y-4">{["Choose when your ride is available", "Set your price and meet great renters", "Get paid securely, right on time"].map((item) => <div key={item} className="flex items-center gap-3 text-sm font-semibold"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#e5efd9] text-forest"><Check size={14} /></span>{item}</div>)}</div>
            <Link to="/login?mode=register"><Button size="lg" className="mt-8">List your ride <ArrowRight size={17} /></Button></Link>
            <p className="mt-3 text-[11px] text-[#98a198]">*Illustrative earning potential. Actual earnings vary.</p>
          </div>
        </section>

        <section className="container-wide pb-20 sm:pb-24">
          <div className="grid gap-8 rounded-[28px] border border-[#e5e9e3] bg-white p-7 sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
            <div>
              <span className="eyebrow text-[10px] font-extrabold text-forest">For the ones going places</span>
              <h2 className="mt-3 max-w-md font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[38px]">A better way to get there.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-[#77847a]">Skip the one-size-fits-all ride. Choose a nearby vehicle that fits your plans, your pace and your budget.</p>
              <a href="#explore"><Button size="lg" className="mt-6">Explore vehicles <ArrowRight size={17} /></Button></a>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: MapPin, title: "Close to home", text: "Find a ride in your neighborhood, not across town." },
                { icon: Check, title: "Your kind of trip", text: "Pick the vehicle that works for the day ahead." },
                { icon: ShieldCheck, title: "People-powered", text: "Rent from local owners and keep your community moving." },
              ].map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl bg-[#f4f7f1] p-5"><Icon size={21} className="text-forest" /><h3 className="mt-4 font-display font-extrabold">{title}</h3><p className="mt-2 text-xs leading-5 text-[#77847a]">{text}</p></article>)}
            </div>
          </div>
        </section>

        <section className="section-soft bg-[#edf2e9] py-16">
          <div className="container-wide grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center">
            <div><span className="eyebrow text-[10px] font-extrabold text-forest">Good rides feel good</span><h2 className="mt-3 max-w-sm font-display text-3xl font-extrabold tracking-[-.04em]">More freedom.<br />Less worry.</h2><p className="mt-3 max-w-sm text-sm leading-6 text-[#77847a]">A little peace of mind comes standard. We’re here to make sharing feel safe for everyone.</p></div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[{ icon: ShieldCheck, title: "Verified people", text: "Identity checks for a more trusted community." }, { icon: Wallet, title: "Secure payments", text: "Payments handled safely from start to finish." }, { icon: Users, title: "Here to help", text: "A real support team when you need a hand." }].map(({ icon: Icon, title, text }) => <article key={title} className="surface rounded-2xl border border-[#e1e8dd] bg-white p-5"><Icon className="text-forest" size={22} /><h3 className="mt-4 font-display font-extrabold">{title}</h3><p className="mt-2 text-xs leading-5 text-[#77847a]">{text}</p></article>)}
            </div>
          </div>
        </section>

        <section id="stories" className="container-wide py-20 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><span className="eyebrow text-[10px] font-extrabold text-forest">A few words from the road</span><h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[40px]">Good things travel</h2></div><div className="flex gap-1 text-[#edb84c]"><Star className="fill-current" size={17} /><Star className="fill-current" size={17} /><Star className="fill-current" size={17} /><Star className="fill-current" size={17} /><Star className="fill-current" size={17} /><span className="ml-2 text-sm font-bold text-ink">4.9 / 5</span></div></div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">{testimonials.map(({ quote, name, detail, avatar }) => <article key={name} className="surface rounded-[22px] border border-[#e8ece5] bg-white p-6"><div className="flex gap-1 text-[#edb84c]">{[1, 2, 3, 4, 5].map((n) => <Star className="fill-current" size={13} key={n} />)}</div><p className="mt-5 min-h-[72px] text-sm leading-6 text-[#526057]">“{quote}”</p><div className="mt-5 flex items-center gap-3 border-t border-[#edf0eb] pt-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#e5efd9] text-xs font-extrabold text-forest">{avatar}</span><span><strong className="block text-sm">{name}</strong><small className="text-xs text-[#849087]">{detail}</small></span></div></article>)}</div>
        </section>

        <section className="container-wide pb-16">
          <div className="relative overflow-hidden rounded-[28px] bg-forest px-7 py-12 text-white sm:px-12 sm:py-14">
            <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border-[44px] border-white/[.06]" />
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center"><div><span className="eyebrow text-[10px] font-bold text-leaf">The next good day starts here</span><h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-.04em] sm:text-[38px]">Where will you go?</h2><p className="mt-2 text-sm text-white/70">Find the ride that gets you there.</p></div><a href="#explore"><Button variant="light" size="lg">Find your ride <ArrowRight size={17} /></Button></a></div>
          </div>
        </section>
      </main>
      <footer className="border-t border-soft bg-[#f0f3ed] py-12 dark:bg-[#151f19]">
        <div className="container-wide">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
            <div><Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[-.06em]"><span className="grid h-9 w-9 place-items-center rounded-[13px] bg-forest text-leaf"><Bike size={21} /></span>Nearby<span className="-ml-2 text-forest">Bike</span></Link><p className="mt-4 max-w-xs text-sm leading-6 text-[#7b887e]">Good rides, good people, and a little more freedom. Find your way around.</p><div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#7b887e]"><MapPin size={14} />Made for India, made for getting there.</div></div>
            {[{ title: "Explore", links: ["Bikes", "Scooters", "Cars", "Cities"] }, { title: "Community", links: ["How it works", "List your ride", "Safety", "Help center"] }, { title: "NearbyBike", links: ["About us", "Our stories", "Contact", "Terms & privacy"] }].map((column) => <div key={column.title}><h3 className="text-sm font-extrabold">{column.title}</h3><ul className="mt-4 space-y-3 text-sm text-[#7b887e]">{column.links.map((item) => <li key={item}><a href={item === "How it works" ? "#how-it-works" : "#explore"} className="hover:text-forest">{item}</a></li>)}</ul></div>)}
          </div>
          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#dfe5dc] pt-5 text-xs text-[#87938a] sm:flex-row"><span>© {new Date().getFullYear()} NearbyBike. All good rides reserved.</span><span>Find Nearby. Rent Easily.</span></div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;
