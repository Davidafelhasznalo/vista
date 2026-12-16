import { useState, useEffect, useMemo } from "react";
import { useNavigate } from 'react-router-dom';
import GetVehicles from "./GetVehicles";
import GetTrips from "./GetTrips";
import GetServices from './GetServices';
import GetUsers from './GetUsers';
import DeleteVehicle from "./DeleteVehicle";
import CalculateState from "./CalculateState";
import { useConfirm } from "./ConfirmModal";
import StatModal from "./StatModal";

// ismetlodo designok
let tdDesign = "border border-gray-300 pl-2";
let thDesign = "border border-gray-300 bg-gray-100";
let muveletCellaDesign = "border border-gray-300 px-1 py-1 w-px whitespace-nowrap";
let muveletSorDesign = "flex items-center justify-center gap-1";
let muveletGombAlapDesign = "whitespace-nowrap border px-2 py-1 text-sm font-medium transition duration-200";
let adatokGombDesign = `${muveletGombAlapDesign} bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300`;
let szerkesztesGombDesign = `${muveletGombAlapDesign} bg-blue-100 hover:bg-blue-200 text-blue-700 border-blue-300`;
let torlesGombDesign = `${muveletGombAlapDesign} bg-red-50 hover:bg-red-100 text-red-700 border-red-200`;
let konteneDesign = "mx-auto my-6 w-11/12 max-w-[1800px] rounded-lg bg-white/25 p-6 shadow-lg ring-1 ring-white/40 backdrop-blur-md";
let keresoDesign = "w-full max-w-md rounded-md border border-gray-300 px-3 py-1.5 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300";
let tablaDoboz = "overflow-hidden rounded-md bg-white shadow-sm";
let statuszBadgeAlapDesign = "inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ring-1 ring-inset";
let statuszBadgeAlapStilus = "bg-gray-50 text-gray-700 ring-gray-600/20";
let statuszBadgeStilus = {
    "Szabad": "bg-green-50 text-green-700 ring-green-600/20",
    "Használatban": "bg-yellow-50 text-yellow-800 ring-yellow-600/20",
    "Szervízben": "bg-red-50 text-red-700 ring-red-600/20",
};
let ujGombDesign = "rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition duration-200 hover:bg-blue-700";
let csontDesign = "animate-pulse rounded-md bg-gray-200";

const csontSorok = [1, 2, 3, 4, 5];
const statuszok = ["Szabad", "Használatban", "Szervízben"];

const tablazatSkeleton = () => csontSorok.map((sor) => (
    <tr key={sor}>
        {[1, 2, 3, 4, 5].map((oszlop) => (
            <td key={oszlop} className={tdDesign}>
                <div className={`${csontDesign} my-1.5 mr-2 h-5`} />
            </td>
        ))}
        <td className={muveletCellaDesign}>
            <div className={muveletSorDesign}>
                <div className={`${csontDesign} h-[30px] w-16`} />
                <div className={`${csontDesign} h-[30px] w-24`} />
                <div className={`${csontDesign} h-[30px] w-14`} />
            </div>
        </td>
    </tr>
));

const kartyaSkeleton = () => csontSorok.map((sor) => (
    <div key={sor} className="border border-gray-300 rounded-md p-4 mb-3 bg-white">
        <div className={`${csontDesign} h-6 w-28`} />
        <div className={`${csontDesign} mt-2 h-4 w-48`} />
        <div className={`${csontDesign} mt-2 h-4 w-24`} />
        <div className={`${csontDesign} mt-2 h-4 w-36`} />
        <div className={`${csontDesign} mt-3 h-[30px] w-full`} />
    </div>
));

const statuszBadge = (statusz, szoveg = statusz) => (
    <span className={`${statuszBadgeAlapDesign} ${statuszBadgeStilus[statusz] ?? statuszBadgeAlapStilus}`}>
        {szoveg}
    </span>
);

const Vehicles = () => {
    const [jarmuvek, setJarmuvek] = useState([]);
    const [fuvarok, setFuvarok] = useState([]);
    const [szervizek, setSzervizek] = useState([]);
    const [dolgozok, setDolgozok] = useState([]);
    const [kereso, setKereso] = useState('');
    const [rendezes, setRendezes] = useState({
        oszlop: "",
        irany: true,    // true = asc, false = desc
        tipus: "s"
    });
    const [confirmDialog, askConfirm] = useConfirm();
    const [open, setOpen] = useState(false);
    const [kivalasztottJarmu, setKivalasztottJarmu] = useState(null);
    const [betolt, setBetolt] = useState(true);
    const [hiba, setHiba] = useState("");
    const navigate = useNavigate();

    const szerkesztes = (jarmu_id) => {
        navigate(`modify/${jarmu_id}`);
    }

    const adatokMegjelenitese = (jarmu) => {
        setKivalasztottJarmu(jarmu);
        setOpen(true);
    };

    const torles = async (jarmu_id) => {
        const megerositve = await askConfirm({
            title: "Jármű törlése",
            message: `Biztosan törlöd ezt: "${jarmu_id}"? Ez a művelet nem vonható vissza.`,
            confirmText: "Törlés",
            danger: true,
        });

        if (megerositve) {
            await DeleteVehicle(jarmu_id);
            setJarmuvek(prevJarmuvek => prevJarmuvek.filter((jarmu) => jarmu.jarmu_id != jarmu_id));
        }
    }

    const muveletGombok = (jarmu) => (
        <div className={muveletSorDesign}>
            <button onClick={() => adatokMegjelenitese(jarmu)} className={adatokGombDesign}>Adatok</button>
            <button onClick={() => szerkesztes(jarmu.jarmu_id)} className={szerkesztesGombDesign}>Szerkesztés</button>
            <button onClick={() => torles(jarmu.jarmu_id)} className={torlesGombDesign}>Törlés</button>
        </div>
    );

    const jarmuvekListazasa = () => {
        return (szurtJarmuvek.map((jarmu) =>
            <tr key={jarmu.jarmu_id}>
                <td className={tdDesign}>{jarmu.rendszama}</td>
                <td className={tdDesign}>{jarmu.marka} {jarmu.tipus}</td>
                <td className={tdDesign}>{jarmu.futott_km} km</td>
                <td className={tdDesign}>{statuszBadge(jarmu.statusz)}</td>
                <td className={tdDesign}>
                    <img
                        src={`${jarmu.akt_hasznalo != "---" ? "/images/icons/user.png" : "/images/icons/carkey.png"}`}
                        style={{
                            width: "20px",
                            height: "20px",
                            display: "inline-block",
                            marginRight: "5px",
                        }}
                    />
                    {jarmu.akt_hasznalo}
                </td>
                <td className={muveletCellaDesign}>
                    {muveletGombok(jarmu)}
                </td>
            </tr>));
    }

    const jarmuKartya = (jarmu) => {
        return (
            <div key={jarmu.jarmu_id} className="border border-gray-300 rounded-md p-4 mb-3 bg-white">
                <div className="font-bold text-lg">{jarmu.rendszama}</div>
                <div>{jarmu.marka} {jarmu.tipus}</div>
                <div>{jarmu.futott_km} km</div>
                <div className="flex items-center gap-2">Státusz: {statuszBadge(jarmu.statusz)}</div>
                <div>Használó: {jarmu.akt_hasznalo}</div>
                <div className="mt-3">
                    {muveletGombok(jarmu)}
                </div>
            </div>
        )
    };

    const rendezesiFuggveny = (a, b) => {
        const { oszlop, irany, tipus } = rendezes;
        if (!oszlop) {
            return 0;
        }

        let eredmeny;
        if (tipus === "i") {
            eredmeny = Number(a[oszlop]) - Number(b[oszlop]);
        }
        else if (tipus === "e") {
            const statuszRangsor = {
                "Szabad": 1,
                "Használatban": 2,
                "Szervízben": 3
            };
            eredmeny = statuszRangsor[a[oszlop]] - statuszRangsor[b[oszlop]];
        }
        else {
            eredmeny = String(a[oszlop]).localeCompare(String(b[oszlop]), "hu");
        }
        return irany ? eredmeny : -eredmeny;
    };

    const jarmuvekRendezese = (tipus, oszlop) => {
        const ujIrany = (rendezes.oszlop === oszlop) ? !rendezes.irany : true;
        setRendezes({
            oszlop,
            irany: ujIrany,
            tipus
        });
    };

    const rendezesNyil = (oszlop) => rendezes.oszlop === oszlop ? (rendezes.irany ? "▲" : "▼") : "";

    useEffect(() => {
        const betoltes = async () => {
            try {
                setJarmuvek(await GetVehicles());
                setFuvarok(await GetTrips());
                setSzervizek(await GetServices());
                setDolgozok(await GetUsers());
            } catch {
                setHiba("Nem sikerült betölteni az adatokat.");
            } finally {
                setBetolt(false);
            }
        };
        betoltes();
    }, []);

    const osszesJarmuadat = useMemo(() => {
        return jarmuvek.map(jarmu => {
            const aktStatusz = CalculateState(jarmu, fuvarok, szervizek, dolgozok);
            return {
                ...jarmu,
                teljes_nev: `${jarmu.marka} ${jarmu.tipus}`,
                statusz: aktStatusz[0],
                akt_hasznalo: aktStatusz[1]
            };
        });
    }, [jarmuvek, fuvarok, szervizek, dolgozok]);

    const statuszSzerintHanyDB = useMemo(() => {
        return osszesJarmuadat.reduce((acc, jarmu) => {
            acc[jarmu.statusz] = (acc[jarmu.statusz] || 0) + 1;
            return acc;
        }, {});
    }, [osszesJarmuadat]);

    const szurtJarmuvek = osszesJarmuadat
        .filter(jarmu => {
            const keresett = kereso.trim().toLowerCase();
            const rendszam = (jarmu.rendszama ?? "").toLowerCase();
            const nev = (jarmu.teljes_nev ?? "").toLowerCase();
            return rendszam.includes(keresett) || nev.includes(keresett);
        })
        .sort((a, b) => rendezesiFuggveny(a, b));

    const tablazatGeneralo = () => {
        return (
            <div className={konteneDesign}>
                <div className="mb-4 flex flex-col items-center gap-3">
                    {hiba && <div className="text-red-700">{hiba}</div>}
                    <input
                        type="text"
                        placeholder="Keresés rendszámra vagy járműre..."
                        className={keresoDesign}
                        value={kereso}
                        onChange={(e) => setKereso(e.target.value)}
                    />
                    <div className="flex flex-wrap justify-center gap-2">
                        {betolt
                            ? statuszok.map((statusz) => <div key={statusz} className={`${csontDesign} h-6 w-28`} />)
                            : statuszok.map((statusz) => (
                                <span key={statusz}>
                                    {statuszBadge(statusz, `${statusz}: ${statuszSzerintHanyDB[statusz] || 0}`)}
                                </span>
                            ))}
                    </div>
                </div>
                <div className="mb-4 flex justify-end">
                    <button onClick={() => navigate("add")} className={ujGombDesign}>
                        + Új jármű
                    </button>
                </div>
                <div className="hidden md:block">
                    <div className={tablaDoboz}>
                        <table className="w-full table-auto">
                            <thead>
                                <tr>
                                    <th className={thDesign} onClick={() => jarmuvekRendezese('s', "rendszama")}>
                                        <button>Rendszám {rendezesNyil("rendszama")}</button>
                                    </th>
                                    <th className={thDesign} onClick={() => jarmuvekRendezese('s', "teljes_nev")}>
                                        <button>Jármű {rendezesNyil("teljes_nev")}</button>
                                    </th>
                                    <th className={thDesign} onClick={() => jarmuvekRendezese('i', "futott_km")}>
                                        <button>Futott {rendezesNyil("futott_km")}</button>
                                    </th>
                                    <th className={thDesign} onClick={() => jarmuvekRendezese('e', "statusz")}>
                                        <button>Státusz {rendezesNyil("statusz")}</button>
                                    </th>
                                    <th className={thDesign} onClick={() => jarmuvekRendezese('s', "akt_hasznalo")}>
                                        <button>Használó {rendezesNyil("akt_hasznalo")}</button>
                                    </th>
                                    <th className={thDesign}>Műveletek</th>
                                </tr>
                            </thead>
                            <tbody>
                                {betolt ? tablazatSkeleton() : jarmuvekListazasa()}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="block md:hidden">
                    <div className="mb-3 flex flex-col gap-1">
                        <button
                            onClick={() => jarmuvekRendezese('s', "rendszama")}
                            className={rendezes.oszlop === "rendszama" ? "text-red-700" : ""}
                        >
                            Rendszám {rendezesNyil("rendszama")}
                        </button>
                        <button
                            onClick={() => jarmuvekRendezese('s', "teljes_nev")}
                            className={rendezes.oszlop === "teljes_nev" ? "text-red-700" : ""}
                        >
                            Jármű rendezése {rendezesNyil("teljes_nev")}
                        </button>
                        <button
                            onClick={() => jarmuvekRendezese('i', "futott_km")}
                            className={rendezes.oszlop === "futott_km" ? "text-red-700" : ""}
                        >
                            Futott km rendezése {rendezesNyil("futott_km")}
                        </button>
                        <button
                            onClick={() => jarmuvekRendezese('e', "statusz")}
                            className={rendezes.oszlop === "statusz" ? "text-red-700" : ""}
                        >
                            Státusz rendezése {rendezesNyil("statusz")}
                        </button>
                        <button
                            onClick={() => jarmuvekRendezese('s', "akt_hasznalo")}
                            className={rendezes.oszlop === "akt_hasznalo" ? "text-red-700" : ""}
                        >
                            Használó rendezése {rendezesNyil("akt_hasznalo")}
                        </button>
                    </div>
                    {betolt ? kartyaSkeleton() : szurtJarmuvek.map(jarmuKartya)}
                </div>
            </div>
        );
    }

    return (
        <>
            {tablazatGeneralo()}
            {confirmDialog}
            <StatModal isOpen={open} onClose={() => setOpen(false)} jarmu={kivalasztottJarmu} />
        </>
    );
}

export default Vehicles;
